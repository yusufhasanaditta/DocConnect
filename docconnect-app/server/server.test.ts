import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { careDoctor } from '../src/data/careData.ts';
import { dhakaDate, plusDays, slotsOn } from '../src/lib/careSlots.ts';
import type { CareView, Role, Visit } from '../src/lib/careTypes.ts';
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

/** One browser: keeps its cookie and speaks for one side. */
const client = (side: Role) => {
  let cookie = '';
  const send = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(`${base}/api/${path}`, { method, headers: { 'x-side': side, cookie }, body: body === undefined ? undefined : JSON.stringify(body) });
    cookie = res.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    return { status: res.status, body: await res.json() };
  };
  return { post: (path: string, body: unknown = {}) => send('POST', path, body), view: async () => (await send('GET', 'view')).body as CareView, get: () => send('GET', 'view') };
};
const demo = async (side: Role) => { const c = client(side); assert.equal((await c.post('demo')).status, 200); return c; };

const farhana = careDoctor('farhana')!;
/** Tomorrow onward and past the sample queue, so the clock cannot matter. */
const openSlot = (n: number, day = 0) => {
  const date = Array.from({ length: 13 }, (_, i) => plusDays(dhakaDate(Date.now()), i + 1)).filter((d) => slotsOn(farhana, d).length)[day];
  return { type: 'visit.book', doctorId: 'farhana', mode: 'chamber', date, time: slotsOn(farhana, date)[6 + n] };
};

test('nothing is visible without signing in', async () => {
  const c = client('patient');
  assert.deepEqual((await c.get()).body, { error: 'signed_out' });
  assert.equal((await c.post('act', openSlot(0))).status, 401);
});

test('sign up, wrong password, sign in', async () => {
  const phone = '01712345678';
  const password = crypto.randomUUID();
  assert.equal((await client('patient').post('signup', { phone, password, name: 'Test Person' })).status, 200);
  assert.equal((await client('patient').post('signup', { phone, password, name: 'Someone Else' })).status, 409);
  assert.equal((await client('patient').post('login', { phone, password: 'not the password' })).status, 401);
  const c = client('patient');
  assert.equal((await c.post('login', { phone, password })).status, 200);
  assert.equal((await c.view()).me.name, 'Test Person');
  await c.post('logout');
  assert.deepEqual((await c.get()).body, { error: 'signed_out' });
});

test('two people racing for one slot: one gets it', async () => {
  const [a, b] = [await demo('patient'), await demo('patient')];
  const results = await Promise.all([a.post('act', openSlot(1)), b.post('act', openSlot(1))]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
});

test('a visit is private to its patient and doctor', async () => {
  const [a, b, doctor] = [await demo('patient'), await demo('patient'), await demo('doctor')];
  const booked = (await a.post('act', openSlot(2))).body as CareView;
  const visit = booked.visits[0];
  assert.equal((await b.view()).visits.length, 0);
  assert.ok((await b.view()).taken.includes(`farhana|${visit.date}|${visit.time}`));
  assert.equal((await b.post('act', { type: 'visit.cancel', id: visit.id })).status, 403);
  assert.ok((await doctor.view()).visits.some((v) => v.id === visit.id));
});

test('the queue moves on and only a seen patient can review', async () => {
  const [patient, doctor] = [await demo('patient'), await demo('doctor')];
  const visit = ((await patient.post('act', openSlot(3))).body as CareView).visits[0];
  const review = { type: 'review.add', visitId: visit.id, stars: 5, text: 'Good' };
  assert.equal((await patient.post('act', review)).status, 403);
  for (let i = 0; i < 20 && (await patient.view()).visits[0].status !== 'done'; i++) await doctor.post('act', { type: 'queue.next', date: visit.date });
  assert.equal((await patient.view()).visits[0].status, 'done');
  assert.equal((await patient.post('act', review)).status, 200);
  assert.equal((await patient.post('act', review)).status, 403);
});

test('a guest keeps their visit after signing up', async () => {
  const guest = await demo('patient');
  await guest.post('act', openSlot(4));
  await guest.post('signup', { phone: '01812345678', password: crypto.randomUUID(), name: 'Former Guest' });
  const view = await guest.view();
  assert.equal(view.visits.length, 1);
  assert.equal(view.visits[0].patientName, 'Former Guest');
});

test('referral notes refuse identifiers and stay hidden from the patient', async () => {
  const [doctor, patient] = [await demo('doctor'), await demo('patient')];
  const send = (note: string) => doctor.post('act', { type: 'referral.send', toId: 'tania', urgency: 'ROUTINE', note });
  assert.equal((await send('Call 01712345678 please')).body.error, 'identifies_patient');
  const sent = (await send('Adult with palpitations, normal ECG.')).body as CareView;
  assert.equal((await patient.post('act', { type: 'referral.claim', code: 'DC-WRONG1' })).body.error, 'bad_code');
  const claimed = (await patient.post('act', { type: 'referral.claim', code: sent.referrals[0].code })).body as CareView;
  assert.equal(claimed.referrals.length, 1);
  assert.equal(claimed.referrals[0].note, '');
});

test('each side can only do its own work', async () => {
  const [patient, doctor, hospital] = [await demo('patient'), await demo('doctor'), await demo('hospital')];
  const beds = { icuFree: 1, icuTotal: 10, wardFree: 1, wardTotal: 10, ambulances: 1, emergency: 'open' };
  assert.equal((await patient.post('act', { type: 'beds.set', beds })).status, 403);
  assert.equal((await hospital.post('act', { type: 'beds.set', beds: { ...beds, icuFree: 11 } })).status, 400);
  assert.equal((await hospital.post('act', { type: 'beds.set', beds })).status, 200);
  // Nodi has wards, so its free beds are counted, whatever is typed.
  assert.deepEqual([(await patient.view()).beds.greenlife.icuTotal, (await patient.view()).beds.greenlife.icuFree], [12, 10]);
  assert.equal((await patient.post('act', { type: 'queue.next', date: '2026-01-01' })).status, 403);
  assert.equal((await doctor.post('act', { type: 'message.send', patientId: 'stranger', text: 'hi' })).status, 403);
  await doctor.post('act', { type: 'alert.raise', hospitalId: 'greenlife', place: 'Ward 4' });
  assert.equal((await hospital.view()).alerts[0].status, 'open');
  assert.equal((await patient.view()).alerts.length, 0);
});

test('bad input is refused, not stored', async () => {
  const patient = await demo('patient');
  for (const bad of [{ type: 'nope' }, { ...openSlot(4), time: '03:00' }, { ...openSlot(4), date: '2020-01-01' }, { type: 'donor.set', group: 'Z', area: 'nowhere', phone: '1', lastGave: '', on: true }]) {
    assert.equal((await patient.post('act', bad)).status, 400, JSON.stringify(bad).slice(0, 60));
  }
  const crossSite = await fetch(`${base}/api/act?side=patient`, { method: 'POST', body: '{}' });
  assert.equal(crossSite.status, 404);
  const escape = await fetch(`${base}/..%2f..%2fpackage.json`);
  assert.ok(!(await escape.text()).includes('"dependencies"'));
});

test('a malformed address gets an answer and does not stop the server', async () => {
  const { createConnection } = await import('node:net');
  const { port } = new URL(base);
  const reply = await new Promise<string>((done, fail) => {
    const socket = createConnection(Number(port), '127.0.0.1', () => socket.write('GET // HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n'));
    socket.once('data', (d) => done(d.toString()));
    socket.once('error', fail);
    socket.setTimeout(3000, () => fail(new Error('no answer')));
  });
  assert.match(reply, /^HTTP\/1\.1 400/);
});

test('a finished visit keeps its serial and a cancelled one gives it back', async () => {
  const [p, other, d] = await Promise.all([demo('patient'), demo('patient'), demo('doctor')]);
  const slot = openSlot(1, 1);
  const seen = (await p.post('act', slot)).body.visits.at(-1);
  while ((await p.view()).visits.find((v) => v.id === seen.id)?.status !== 'done') assert.equal((await d.post('act', { type: 'queue.next', date: slot.date })).status, 200);
  assert.equal((await other.post('act', slot)).status, 409);
  const freed = openSlot(2, 1);
  const gone = (await p.post('act', freed)).body.visits.at(-1);
  await p.post('act', { type: 'visit.cancel', id: gone.id });
  assert.equal((await other.post('act', freed)).status, 200);
});

test('people ahead are counted from the serial inside now', async () => {
  const { trackVisit } = await import('../src/lib/careStatus.ts');
  const { date, time } = openSlot(-2);
  const visit = { doctorId: 'farhana', chamberId: 'farhana-main', date, time, serial: 5, status: 'booked', mode: 'chamber' } as Visit;
  const at = (serving: number, queue: number[]) => trackVisit(visit, farhana, { status: 'chamber', session: date, serving, waiting: 0, delay: 0, video: false }, queue, farhana, Date.now()).ahead;
  assert.deepEqual([at(1, [1, 2, 3, 4, 5]), at(2, [2, 3, 4, 5]), at(4, [4, 5]), at(2, [2, 4, 5])], [4, 3, 1, 2]);
});

test('right passwords never lock a shared address, wrong ones still do', async () => {
  const phone = '01712345679';
  const password = crypto.randomUUID();
  assert.equal((await client('patient').post('signup', { phone, password, name: 'Test Person' })).status, 200);
  for (let i = 0; i < 14; i++) assert.equal((await client('patient').post('login', { phone, password })).status, 200);
  const wrong = [];
  for (let i = 0; i < 11; i++) wrong.push((await client('patient').post('login', { phone, password: 'not the password' })).status);
  assert.equal(wrong[0], 401);
  assert.equal(wrong.at(-1), 429);
});

test('an action with parts missing is refused, and its name cannot reach built-in things', async () => {
  const staff = await demo('staff');
  for (const body of [{ type: 'org.save' }, { type: 'sale.make' }, { type: 'constructor' }, { type: '__proto__' }, { type: 'toString' }, {}]) {
    const { status } = await staff.post('act', body);
    assert.ok(status >= 400 && status < 500, `${JSON.stringify(body)} ${status}`);
  }
});
