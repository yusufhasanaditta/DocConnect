import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { dhakaDate, plusDays } from '../src/lib/careSlots.ts';
import type { CareView, Role } from '../src/lib/careTypes.ts';
import { dosesOn } from '../src/lib/medicine.ts';
import { createApp } from './app.ts';
import { openDb } from './db.ts';

const db = openDb(':memory:', true);
const server = createApp(db, { demo: true, dist: 'dist', secureCookies: false });
let base = '';
before(async () => {
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => { server.closeAllConnections(); server.close(); db.close(); });

const client = (side: Role) => {
  let cookie = '';
  const send = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(`${base}/api/${path}`, { method, headers: { 'x-side': side, cookie }, body: body === undefined ? undefined : JSON.stringify(body) });
    cookie = res.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    return { status: res.status, body: await res.json() };
  };
  const act = (body: unknown) => send('POST', 'act', body);
  return {
    act, post: (path: string, body: unknown = {}) => send('POST', path, body),
    view: async () => (await send('GET', 'view')).body as CareView,
    /** Must work, and answers with the new view. */
    ok: async (body: unknown) => { const r = await act(body); assert.equal(r.status, 200, `${(body as { type: string }).type}: ${JSON.stringify(r.body).slice(0, 80)}`); return r.body as CareView; },
    refused: async (body: unknown, status: number) => { const r = await act(body); assert.equal(r.status, status, `${(body as { type: string }).type}: ${JSON.stringify(r.body).slice(0, 80)}`); },
  };
};
const demo = async (side: Role, as?: string) => { const c = client(side); assert.equal((await c.post('demo', { as: as && `seed-s-${as}` })).status, 200); return c; };
const today = dhakaDate(Date.now());
const newFile = (name: string) => ({ type: 'file.save', file: { name, phone: '01700000077', birthYear: 1990, sex: 'female', blood: 'B+' } });
const RX = { type: 'rx.save', vitals: { bp: '120/80' }, complaints: 'Fever', findings: '', diagnosis: 'Secret diagnosis', items: [{ drugId: 'para500', dose: [1, 0, 1], days: 5, food: 'after', note: '' }], tests: ['cbc'], advice: 'Rest', followUp: 7 };

/** Desk registers someone, the doctor sees them and writes a prescription. */
const consult = async (name: string) => {
  const [desk, doctor] = [await demo('staff', 'rina'), await demo('doctor')];
  const file = (await desk.ok(newFile(name))).files.find((f) => f.name === name)!;
  const visit = (await desk.ok({ type: 'desk.book', fileId: file.id, chamberId: 'farhana-greenlife' })).visits.at(-1)!;
  await doctor.ok({ type: 'queue.next', date: today, chamberId: 'farhana-greenlife', visitId: visit.id });
  const rx = (await doctor.ok({ ...RX, visitId: visit.id })).rxs.find((r) => r.visitId === visit.id)!;
  return { desk, doctor, file, visit, rx };
};

test('desk to doctor to patient to lab to pharmacy', async () => {
  const { doctor, file, visit, rx } = await consult('Flow Patient');
  assert.equal(visit.patientName, 'Flow Patient');
  assert.ok((await doctor.view()).visits.some((v) => v.id === visit.id && v.status === 'serving'));

  const patient = await demo('patient');
  await patient.refused({ type: 'file.link', code: 'PT-WRONG111' }, 400);
  const linked = await patient.ok({ type: 'file.link', code: file.code });
  assert.deepEqual([linked.visits.length, linked.rxs.length, linked.labs.length], [1, 1, 1]);
  const doses = dosesOn(linked.rxs, plusDays(today, 1), linked.times, linked.doses, Date.now());
  assert.deepEqual(doses.map((d) => d.time), ['08:00', '21:00']);
  assert.equal((await patient.ok({ type: 'dose.mark', key: doses[0].key, status: 'taken' })).doses.length, 1);
  await patient.refused({ type: 'file.link', code: file.code }, 400);

  const [lab, signer] = [await demo('staff', 'mitu'), await demo('staff', 'anwar')];
  const job = (await lab.view()).labs.find((l) => l.rxId === rx.id)!;
  await lab.refused({ type: 'lab.step', id: job.id, status: 'ready' }, 403);
  await lab.ok({ type: 'lab.step', id: job.id, status: 'collected' });
  await lab.ok({ type: 'lab.step', id: job.id, status: 'entered', values: ['13', '9', '250', '10'] });
  assert.deepEqual((await patient.view()).labs[0].values, []);
  await signer.ok({ type: 'lab.step', id: job.id, status: 'ready' });
  assert.equal((await patient.view()).labs[0].values[0], '13');
  assert.equal((await doctor.view()).labs.find((l) => l.id === job.id)!.values.length, 4);

  const pharmacist = await demo('staff', 'jamal');
  assert.ok(!(await pharmacist.view()).rxs.some((r) => r.id === rx.id));
  const opened = (await pharmacist.ok({ type: 'rx.open', code: rx.code })).rxs.find((r) => r.id === rx.id)!;
  assert.deepEqual([opened.items.length, opened.diagnosis, opened.complaints], [1, '', '']);
  const before = (await pharmacist.view()).stock.find((x) => x.drugId === 'para500')!.qty;
  const sale = { type: 'sale.make', lines: [{ drugId: 'para500', qty: 10 }], by: 'cash', trx: '', rxId: rx.id, name: '' };
  assert.equal((await pharmacist.ok(sale)).stock.find((x) => x.drugId === 'para500')!.qty, before - 10);
  await pharmacist.refused(sale, 409);
  await doctor.refused({ ...RX, visitId: visit.id }, 409);
});

test('staff see and do only their own job', async () => {
  const { visit, file } = await consult('Role Patient');
  const [lab, driver, money, pharmacist, desk] = [await demo('staff', 'mitu'), await demo('staff', 'kabir'), await demo('staff', 'biplob'), await demo('staff', 'jamal'), await demo('staff', 'rina')];
  const [l, d, m, p, r] = await Promise.all([lab, driver, money, pharmacist, desk].map((c) => c.view()));
  assert.deepEqual([l.files, l.bills, l.stock, l.stays, l.audit].map((x) => x.length), [0, 0, 0, 0, 0]);
  assert.deepEqual([d.files, d.visits, d.labs, d.bills, d.rxs].map((x) => x.length), [0, 0, 0, 0, 0]);
  assert.ok(m.bills.length && !m.rxs.length && !m.stock.length);
  assert.ok(p.stock.length && !p.files.length && p.bills.every((b) => b.kind === 'pharmacy'));
  assert.ok(r.files.length && !r.rxs.length && r.labs.every((x) => !x.values.length));
  await lab.refused({ type: 'desk.book', fileId: file.id, chamberId: 'farhana-greenlife' }, 403);
  await driver.refused({ type: 'trip.assign', id: 'seed-t1', vehicleId: 'seed-v-1' }, 403);
  await desk.refused({ ...RX, visitId: visit.id }, 403);
  await desk.refused({ type: 'staff.add', name: 'Someone', job: 'admin' }, 403);
  await desk.refused({ type: 'tenant.set', orgId: 'greenlife', state: 'suspended' }, 403);
});

test('one clinic cannot reach into another', async () => {
  const [desk, other] = [await demo('staff', 'rina'), await demo('staff', 'shila')];
  const file = (await desk.view()).files[0];
  const theirs = await other.view();
  assert.ok(theirs.files.length && theirs.files.every((f) => f.orgId === 'farhana-clinic'));
  assert.ok(theirs.visits.every((v) => v.orgId === 'farhana-clinic'));
  await other.refused({ type: 'desk.book', fileId: file.id, chamberId: 'farhana-main' }, 404);
  await other.refused({ type: 'desk.book', fileId: theirs.files[0].id, chamberId: 'farhana-greenlife' }, 404);
  await other.refused({ type: 'queue.next', date: today, chamberId: 'tania-greenlife' }, 403);
  await other.refused({ type: 'file.save', file: { ...file } }, 404);
});

test('a doctor sees only their own patients, and history only when shared', async () => {
  const doctor = await demo('doctor');
  const view = await doctor.view();
  assert.ok(!view.visits.some((v) => v.doctorId === 'tania' && v.orgId === 'greenlife'));
  assert.ok(!view.rxs.some((r) => r.doctorId === 'tania'));

  const patient = await demo('patient');
  const me = { relation: 'self', name: 'Allergy Person', birthYear: 1985, sex: 'male', blood: 'O+', allergies: ['penicillin'], conditions: '', contactName: '', contactPhone: '', share: false };
  await patient.ok({ type: 'person.save', person: me });
  const date = Array.from({ length: 13 }, (_, i) => plusDays(today, i + 1)).find((d) => (new Date(d).getUTCDay() !== 5))!;
  const chamber = (await patient.view()).chambers.find((c) => c.id === 'farhana-main')!;
  const { slotsOn } = await import('../src/lib/careSlots.ts');
  const day = Array.from({ length: 13 }, (_, i) => plusDays(date, i)).find((d) => slotsOn(chamber, d).length)!;
  await patient.ok({ type: 'visit.book', doctorId: 'farhana', chamberId: chamber.id, date: day, time: slotsOn(chamber, day)[9], mode: 'chamber' });
  assert.ok(!(await doctor.view()).persons.length);
  await patient.ok({ type: 'person.save', person: { ...me, share: true } });
  assert.deepEqual((await doctor.view()).persons.map((x) => x.allergies), [['penicillin']]);
});

test('booking a chamber uses its own hours, fee and limit', async () => {
  const [a, b, doctor] = [await demo('patient'), await demo('patient'), await demo('doctor')];
  const chamber = (await doctor.view()).chambers.find((c) => c.id === 'farhana-greenlife')!;
  const { slotsOn } = await import('../src/lib/careSlots.ts');
  const date = Array.from({ length: 13 }, (_, i) => plusDays(today, i + 1)).find((d) => slotsOn(chamber, d).length)!;
  const book = (n: number) => ({ type: 'visit.book', doctorId: 'farhana', chamberId: chamber.id, date, time: slotsOn(chamber, date)[n], mode: 'chamber' });
  await a.refused({ ...book(0), chamberId: 'tania-main' }, 404);
  await doctor.ok({ type: 'chamber.save', chamber: { ...chamber, limit: 1 } });
  const visit = (await a.ok(book(0))).visits[0];
  assert.deepEqual([visit.fee, visit.orgId], [chamber.fee, 'greenlife']);
  await b.refused(book(1), 409);
  await doctor.ok({ type: 'chamber.save', chamber: { ...chamber, limit: 0 } });
  await doctor.ok({ type: 'chamber.leave', id: chamber.id, date });
  await b.refused(book(2), 400);
  await doctor.ok({ type: 'chamber.leave', id: chamber.id, date });
});

test('a clinic signs up, adds staff and waits for a check', async () => {
  const owner = client('staff');
  const password = crypto.randomUUID();
  const signup = { name: 'Shapla Clinic', kind: 'clinic', area: 'uttara', owner: 'Clinic Owner', phone: '01700000055', password };
  assert.equal((await owner.post('org', { ...signup, area: 'nowhere' })).status, 400);
  assert.equal((await owner.post('org', signup)).status, 200);
  const view = await owner.view();
  assert.deepEqual([view.post?.job, view.orgs.find((o) => o.id === view.post?.orgId)?.state], ['admin', 'checking']);
  assert.deepEqual([view.files.length, view.bills.length, view.staff.length], [0, 0, 1]);
  const added = await owner.post('staff', { name: 'New Receptionist', job: 'reception', phone: '01700000056' });
  assert.equal(added.status, 200);
  const staff = client('staff');
  assert.equal((await staff.post('login', { phone: '01700000056', password: added.body.password })).status, 200);
  assert.equal((await staff.view()).post?.job, 'reception');
  assert.equal((await staff.post('staff', { name: 'Not Allowed', job: 'admin', phone: '01700000057' })).status, 403);

  const patient = await demo('patient');
  const seen = async () => (await patient.view()).orgs.some((o) => o.name === 'Shapla Clinic');
  assert.equal(await seen(), false);
  const boss = await demo('super');
  const row = (await boss.view()).tenants.find((t) => t.name === 'Shapla Clinic')!;
  await boss.ok({ type: 'tenant.set', orgId: row.id, state: 'active' });
  assert.equal(await seen(), true);
  await boss.ok({ type: 'tenant.set', orgId: row.id, state: 'suspended' });
  await staff.refused(newFile('Blocked'), 403);
  const all = await boss.view();
  assert.deepEqual([all.files.length, all.visits.length, all.rxs.length, all.bills.length], [0, 0, 0, 0]);

  // Someone who leaves loses access at once, with their session still open.
  await boss.ok({ type: 'tenant.set', orgId: row.id, state: 'active' });
  const id = (await owner.view()).staff.find((x) => x.job === 'reception')!.id;
  await owner.ok({ type: 'staff.set', id, areas: ['desk'], active: false });
  assert.equal((await staff.view()).post, undefined);
  await staff.refused(newFile('Gone'), 403);
});

test('plans limit a clinic and stock refuses what it does not have', async () => {
  const [doctor, pharmacist] = [await demo('doctor'), await demo('staff', 'jamal')];
  await doctor.refused({ type: 'org.save', patch: { modules: ['lab'] } }, 402);
  await doctor.refused({ type: 'org.invite', doctorId: 'tania' }, 402);
  await doctor.ok({ type: 'org.plan', plan: 'clinic' });
  await doctor.ok({ type: 'org.save', patch: { modules: ['lab'] } });
  await doctor.refused({ type: 'org.plan', plan: 'solo' }, 402);
  const sale = (drugId: string, qty: number) => ({ type: 'sale.make', lines: [{ drugId, qty }], by: 'cash', trx: '', name: '' });
  await pharmacist.refused(sale('cefix200', 1), 409);
  await pharmacist.refused(sale('para500', 9999), 409);
  await pharmacist.refused({ ...sale('para500', 1), by: 'bkash' }, 400);
});

test('beds, ambulance and medicine delivery', async () => {
  const [admin, driver, patient] = [await demo('hospital'), await demo('staff', 'kabir'), await demo('patient')];
  const before = (await admin.view()).beds.greenlife.icuFree;
  const file = (await admin.view()).files[2];
  await admin.ok({ type: 'stay.admit', wardId: 'seed-d1', bed: 5, fileId: file.id, reason: 'Observation' });
  await admin.refused({ type: 'stay.admit', wardId: 'seed-d1', bed: 5, fileId: (await admin.view()).files[3].id, reason: '' }, 409);
  assert.equal((await patient.view()).beds.greenlife.icuFree, before - 1);

  const trip = (await patient.ok({ type: 'trip.ask', orgId: 'greenlife', kind: 'ac', pickup: 'Road 2', lat: 23.74, lng: 90.37, phone: '01700000066' })).trips[0];
  await admin.ok({ type: 'trip.assign', id: trip.id, vehicleId: 'seed-v-1' });
  await admin.refused({ type: 'trip.assign', id: 'seed-t1', vehicleId: 'seed-v-1' }, 409);
  for (const status of ['arrived', 'riding', 'done']) await driver.ok({ type: 'trip.step', id: trip.id, status });
  assert.equal((await patient.view()).trips[0].status, 'done');
  assert.ok((await patient.view()).bills.some((b) => b.kind === 'ambulance' && b.total === trip.fare));

  await patient.post('demo', { sample: true });
  const rx = (await patient.view()).rxs[0];
  const order = (await patient.ok({ type: 'order.place', rxId: rx.id, orgId: 'greenlife', address: 'House 1', phone: '01700000066' })).orders[0];
  await patient.refused({ type: 'order.place', rxId: rx.id, orgId: 'greenlife', address: 'House 1', phone: '01700000066' }, 409);
  for (const status of ['packed', 'out', 'delivered']) await admin.ok({ type: 'order.step', id: order.id, status });
  assert.equal((await patient.view()).orders[0].status, 'delivered');
  assert.ok((await patient.view()).rxs[0].dispensed);
});

test('a donor stays private until they say yes', async () => {
  const [donor, asker] = [await demo('patient'), await demo('patient')];
  await donor.ok({ type: 'donor.set', group: 'AB-', area: 'badda', phone: '01700000088', lastGave: '', on: true });
  const listed = (await asker.view()).donors.find((d) => d.area === 'badda')!;
  assert.deepEqual([listed.phone, listed.userId], ['', '']);
  const ask = (await asker.ok({ type: 'blood.ask', donorId: listed.id, place: 'Nodi General Hospital' })).bloodAsks[0];
  assert.equal(ask.phone, '');
  await asker.refused({ type: 'blood.answer', id: ask.id, yes: true }, 403);
  await donor.ok({ type: 'blood.answer', id: ask.id, yes: true });
  assert.equal((await asker.view()).bloodAsks[0].phone, '01700000088');
});

test('a real server starts with no invented people', () => {
  const real = openDb(':memory:', false).getState();
  assert.deepEqual([real.staff.length, real.files.length, real.rxs.length, real.visits.length, real.bills.length], [0, 0, 0, 0, 0]);
  assert.ok(real.chambers.length > 20);
});
