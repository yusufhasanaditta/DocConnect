import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dhakaDate, freeSlots, plusDays } from '../src/lib/careSlots.ts';
import type { Chamber } from '../src/lib/clinicTypes.ts';
import { base, consult, demo, newFile, RX, today } from './testKit.ts';

/** The owner's acceptance list, one test each, across every role it touches. */
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 2, 0, 0, 0]);
const nextFreeDay = (ch: Chamber, taken: string[]) => { for (let i = 1; i < 14; i++) { const date = plusDays(today, i); const time = freeSlots(ch, date, new Set(taken), Date.now())[0]; if (time) return { date, time }; } throw new Error('no slot'); };

test('3: each prescription carries the chamber it was written in', async () => {
  const [doctor, admin] = [await demo('doctor'), await demo('hospital')];
  await admin.ok({ type: 'room.assign', chamberId: 'farhana-greenlife', room: 'Room 202' });
  const { rx } = await consult('Place One');
  assert.deepEqual([rx.place?.name, rx.place?.room, rx.orgId], ['Nodi General Hospital', 'Room 202', 'greenlife']);
  const own = (await doctor.view()).visits.find((v) => v.chamberId === 'farhana-main' && v.status === 'booked')!;
  await doctor.ok({ type: 'queue.next', date: own.date, chamberId: own.chamberId, visitId: own.id });
  const second = (await doctor.ok({ ...RX, tests: [], visitId: own.id })).rxs.find((r) => r.visitId === own.id)!;
  assert.equal(second.place?.chamberId, 'farhana-main');
  // Moving room later does not touch the paper already written.
  await admin.ok({ type: 'room.assign', chamberId: 'farhana-greenlife', room: 'Room 101' });
  assert.equal((await doctor.view()).rxs.find((r) => r.id === rx.id)!.place?.room, 'Room 202');
});

test('4: a pinned medicine keeps its own defaults, for that doctor only', async () => {
  const doctor = await demo('doctor');
  const pin = { drugId: 'para500', dose: [1, 1, 1], days: 3, food: 'after', note: 'If fever', eat: '', avoid: '', why: 'Fever', group: 'Fever' };
  await doctor.ok({ type: 'pin.set', pin });
  const again = await doctor.ok({ type: 'pin.set', pin: { ...pin, days: 5 } });
  assert.deepEqual(again.pins.filter((x) => x.drugId === 'para500').map((x) => [x.days, x.group, x.med.brand]), [[5, 'Fever', 'Napa']]);
  assert.equal((await (await demo('patient')).view()).pins.length, 0);
  const left = (await doctor.ok({ type: 'pin.drop', drugId: 'para500' })).pins;
  assert.equal(left.length, again.pins.length - 1);
  assert.ok(!left.some((x) => x.drugId === 'para500'));
});

test('5: prescription to counter, stock, invoice and the patient\'s costs', async () => {
  const { rx, file } = await consult('Counter Patient');
  const [patient, shop] = [await demo('patient'), await demo('staff', 'jamal')];
  await patient.ok({ type: 'file.link', code: file.code });
  await shop.ok({ type: 'rx.open', code: rx.code });
  await shop.ok({ type: 'rx.missing', rxId: rx.id, drugIds: ['para500'] });
  assert.deepEqual((await patient.view()).rxs.find((r) => r.id === rx.id)!.shop!.missing, ['para500']);
  const left = async () => (await shop.view()).stock.filter((x) => x.drugId === 'para500').reduce((t, x) => t + x.qty, 0);
  const before = await left();
  await shop.refused({ type: 'sale.make', rxId: rx.id, lines: [{ drugId: 'azi500', qty: 3, for: 'para500' }], by: 'cash', trx: '', name: '' }, 400);
  const sold = await shop.ok({ type: 'sale.make', rxId: rx.id, lines: [{ drugId: 'para500', qty: 10 }], by: 'cash', trx: '', name: '', paid: 0 });
  const bill = sold.bills.at(-1)!;
  assert.equal(await left(), before - 10);
  assert.ok(bill.lines[0].cost! > 0 && bill.paid === 0);
  await shop.ok({ type: 'bill.pay', id: bill.id, amount: bill.total, by: 'bkash', trx: 'ABC1234567' });
  const mine = await patient.view();
  assert.equal(mine.rxs.find((r) => r.id === rx.id)!.dispensed, true);
  assert.deepEqual(mine.bills.filter((b) => b.id === bill.id).map((b) => [b.paid, b.pays!.length]), [[bill.total, 1]]);
  await shop.ok({ type: 'sale.return', billId: bill.id, line: 0, qty: 4, why: 'Not opened', keep: true });
  assert.equal(await left(), before - 6);
  await shop.refused({ type: 'sale.return', billId: bill.id, line: 0, qty: 7, why: 'Again', keep: true }, 400);
});

test('6: an ICU bed waits for the money, then the patient sees it', async () => {
  const [desk, patient, admin, owner] = [await demo('staff', 'rina'), await demo('patient'), await demo('staff', 'farzana'), await demo('staff', 'aditya')];
  const file = (await desk.ok(newFile('Bed Patient'))).files.find((f) => f.name === 'Bed Patient')!;
  await patient.ok({ type: 'file.link', code: file.code });
  await desk.refused({ type: 'bed.hold', wardId: 'seed-d1', bed: 9, fileId: file.id, doctorId: 'farhana', days: 1, reason: '' }, 409);
  const hold = (await desk.ok({ type: 'bed.hold', wardId: 'seed-d1', bed: 7, fileId: file.id, doctorId: 'farhana', days: 2, reason: 'Breathless' })).holds.find((h) => h.fileId === file.id)!;
  await desk.refused({ type: 'stay.admit', holdId: hold.id }, 402);
  await desk.refused({ type: 'stay.admit', holdId: hold.id, override: 'Dying' }, 402);
  await desk.ok({ type: 'bill.pay', id: hold.billId, amount: 10000 });
  await desk.refused({ type: 'stay.admit', holdId: hold.id }, 402);
  await desk.ok({ type: 'bill.pay', id: hold.billId, amount: 14000 });
  await desk.ok({ type: 'stay.admit', holdId: hold.id });
  const seen = (await patient.view()).stays[0];
  assert.deepEqual([seen.bed, seen.place, seen.doctorId, seen.at > 0], [7, 'Nodi General Hospital, ICU', 'farhana', true]);
  await desk.ok({ type: 'stay.move', id: seen.id, wardId: 'seed-d2', bed: 11 });
  assert.equal((await patient.view()).stays[0].place, 'Nodi General Hospital, Medicine ward');
  await desk.refused({ type: 'stay.contact', id: seen.id, name: 'Karim', phone: '12' }, 400);
  const kept = (await desk.ok({ type: 'stay.contact', id: seen.id, name: 'Karim', phone: '01700000099' })).stays.find((x) => x.id === seen.id)!;
  assert.deepEqual([kept.withName, kept.withPhone], ['Karim', '01700000099']);
  await desk.ok({ type: 'stay.leave', id: seen.id });
  const after = await desk.view();
  assert.ok(after.bedMarks.some((m) => m.wardId === 'seed-d2' && m.bed === 11 && m.state === 'cleaning'));
  assert.equal((await patient.view()).pastStays[0].leftAt! > 0, true);
  // The way round is the owner's to open, and it always asks why.
  await admin.refused({ type: 'org.save', patch: { overrideBeds: true } }, 403);
  await owner.ok({ type: 'org.save', patch: { overrideBeds: true } });
  const urgent = (await desk.ok({ type: 'bed.hold', wardId: 'seed-d1', bed: 8, fileId: file.id, doctorId: '', days: 1, reason: '' })).holds.find((h) => h.fileId === file.id)!;
  await desk.refused({ type: 'stay.admit', holdId: urgent.id }, 402);
  assert.equal((await desk.ok({ type: 'stay.admit', holdId: urgent.id, override: 'Life in danger' })).stays.find((x) => x.fileId === file.id)!.override, 'Life in danger');
  assert.ok((await owner.view()).audit.some((x) => x.about.includes('Life in danger')));
  await owner.ok({ type: 'org.save', patch: { overrideBeds: false } });
});

test('8: a picture and values from the lab, signed, then seen by the patient', async () => {
  const { rx, file } = await consult('Lab Patient');
  const [patient, lab, signer] = [await demo('patient'), await demo('staff', 'mitu'), await demo('staff', 'anwar')];
  await patient.ok({ type: 'file.link', code: file.code });
  const job = (await lab.view()).labs.find((l) => l.rxId === rx.id)!;
  await lab.ok({ type: 'lab.step', id: job.id, status: 'collected' });
  await lab.refused({ type: 'lab.step', id: job.id, status: 'ordered' }, 400);
  await lab.ok({ type: 'lab.step', id: job.id, status: 'ordered', note: 'Clotted' });
  await lab.ok({ type: 'lab.step', id: job.id, status: 'collected' });
  const { id: fileId } = await (await lab.file('film.png', PNG)).json() as { id: string };
  await lab.ok({ type: 'lab.step', id: job.id, status: 'entered', values: ['6.1', '9', '40', '10'], fileId });
  assert.deepEqual([(await patient.view()).labs[0].fileId, (await patient.get(`file?id=${fileId}`)).status], ['', 404]);
  await signer.ok({ type: 'lab.mark', id: job.id, marks: [{ x: 0.4, y: 0.6, text: 'Look here' }] });
  await signer.ok({ type: 'lab.step', id: job.id, status: 'ready', note: 'Low platelets' });
  const seen = (await patient.view()).labs.find((l) => l.id === job.id)!;
  assert.deepEqual([seen.values[0], seen.marks![0].text, seen.signedBy, (await patient.get(`file?id=${fileId}`)).status], ['6.1', 'Look here', 'Dr. Anwar Hossain', 200]);
  await lab.refused({ type: 'lab.amend', id: job.id, values: ['7', '9', '40', '10'], note: '', why: 'Typing' }, 403);
  const fixed = (await signer.ok({ type: 'lab.amend', id: job.id, values: ['7', '9', '40', '10'], note: '', why: 'Typing mistake' })).labs.find((l) => l.id === job.id)!;
  assert.deepEqual([fixed.values[0], fixed.was![0].values[0], fixed.was![0].why], ['7', '6.1', 'Typing mistake']);
  assert.deepEqual(fixed.log!.map((x) => x.what), ['ordered', 'collected', 'rejected', 'collected', 'entered', 'ready', 'corrected']);
});

test('9: a referral with the patient on it, answered on the other side', async () => {
  const { file, visit, rx } = await consult('Referred Person');
  const a = await demo('doctor');
  const sent = (await a.ok({ type: 'referral.send', toId: 'tania', urgency: 'URGENT', note: 'Referred Person has chest pain', visitId: visit.id, open: ['medicines'] })).referrals[0];
  assert.deepEqual([sent.about!.name, sent.about!.blood, sent.about!.phone], ['Referred Person', 'B+', file.phone]);
  await a.refused({ type: 'referral.send', toId: 'tania', urgency: 'URGENT', note: 'Call 01712345678' }, 400);
  await a.ok({ type: 'referral.say', id: sent.id, text: 'Please see her this week' });
  // The other doctor is a second account on the same rules.
  const { applyAction, viewFor } = await import('../src/lib/careEngine.ts');
  const { db } = await import('./testKit.ts');
  const b = { id: 'tania', role: 'doctor' as const, name: 'Dr. Tania' };
  const clock = { now: Date.now(), id: () => crypto.randomUUID() };
  const before = viewFor(db.getState(), b).referrals.find((r) => r.id === sent.id)!;
  assert.deepEqual([before.about!.name, before.records!.rxs.map((r) => r.id), before.records!.labs.length, before.says!.length], ['Referred Person', [rx.id], 0, 1]);
  db.save(applyAction(db.getState(), { type: 'referral.answer', id: sent.id, step: 'accepted' }, b, clock));
  const ch = db.getState().chambers.find((c) => c.doctorId === 'tania' && c.open)!;
  const slot = nextFreeDay(ch, viewFor(db.getState(), b).taken);
  db.save(applyAction(db.getState(), { type: 'referral.book', id: sent.id, chamberId: ch.id, ...slot }, b, clock));
  assert.deepEqual((await a.view()).referrals.find((r) => r.id === sent.id)!.steps.map((x) => x.step), ['sent', 'accepted', 'booked']);
  assert.equal((await a.view()).referrals.find((r) => r.id === sent.id)!.records, undefined);
});

test('10: a hospital asks a doctor, gives a room, and patients see which', async () => {
  const [admin, doctor, patient] = [await demo('hospital'), await demo('doctor'), await demo('patient')];
  await admin.ok({ type: 'org.drop', doctorId: 'farhana' });
  assert.equal((await admin.view()).orgs.find((o) => o.id === 'greenlife')!.past![0].how, 'removed');
  await admin.ok({ type: 'org.invite', doctorId: 'farhana' });
  await admin.refused({ type: 'room.assign', chamberId: 'farhana-greenlife', room: 'No such room' }, 400);
  await doctor.ok({ type: 'org.answer', orgId: 'greenlife', yes: true });
  const ch = (await admin.view()).chambers.filter((c) => c.orgId === 'greenlife' && c.doctorId === 'farhana').at(-1)!;
  const sit = { type: 'room.assign', chamberId: ch.id, room: 'Room 101', days: [5], start: '06:00', end: '08:00' };
  await admin.ok(sit);
  assert.deepEqual((await patient.view()).chambers.filter((c) => c.id === ch.id).map((c) => [c.room, c.start]), [['Room 101', '06:00']]);
  const other = (await admin.view()).chambers.find((c) => c.orgId === 'greenlife' && c.doctorId === 'adnan')!;
  await admin.refused({ ...sit, chamberId: other.id, start: '07:00', end: '09:00' }, 409);
  await admin.ok({ ...sit, chamberId: other.id, room: 'Room 102', start: '07:00', end: '09:00' });
});

test('12: a part that was not bought leaves no trace, and comes back whole', async () => {
  const [owner, shop, driver, desk, patient] = [await demo('staff', 'aditya'), await demo('staff', 'jamal'), await demo('staff', 'kabir'), await demo('staff', 'rina'), await demo('patient')];
  const stock = (await shop.view()).stock.length;
  assert.ok(stock);
  await owner.ok({ type: 'org.save', patch: { modules: ['lab', 'wards'] } });
  const [o, s, d, r, p] = await Promise.all([owner, shop, driver, desk, patient].map((c) => c.view()));
  assert.ok(!o.post!.areas.includes('pharmacy') && !o.post!.areas.includes('ambulance') && o.post!.areas.includes('lab'));
  assert.deepEqual([o.stock.length, o.vehicles.length, s.stock.length, s.post!.areas.length, d.trips.length, r.post!.areas.includes('ambulance')], [0, 0, 0, 0, 0, false]);
  assert.ok(p.orgs.find((x) => x.id === 'greenlife')!.modules.every((m) => m !== 'pharmacy' && m !== 'ambulance'));
  await shop.refused({ type: 'sale.make', lines: [{ drugId: 'para500', qty: 1 }], by: 'cash', trx: '', name: '' }, 403);
  await owner.refused({ type: 'vehicle.save', vehicle: { plate: 'X', kind: 'ac', driverId: '', on: true } }, 403);
  await owner.refused({ type: 'staff.add', name: 'New Driver', job: 'driver', username: 'newdriver' }, 402);
  await owner.ok({ type: 'staff.set', id: 'seed-s-rina', areas: ['desk', 'money'], active: true });
  await owner.ok({ type: 'org.save', patch: { modules: ['lab', 'wards', 'pharmacy', 'ambulance'] } });
  assert.equal((await shop.view()).stock.length, stock);
  assert.ok((await desk.view()).post!.areas.includes('ambulance'));
});

test('14: an application moves on one side and the doctor reads it on the other', async () => {
  const [doctor, admin, other] = [await demo('doctor'), await demo('staff', 'farzana'), await demo('staff', 'shila')];
  const form = { note: 'I can start in March', files: [], phone: '01712345678', years: 6, notice: 'One month' };
  const sent = (await doctor.ok({ type: 'job.apply', jobId: 'seed-h1', ...form })).applies.find((x) => x.jobId === 'seed-h1')!;
  await doctor.refused({ type: 'job.apply', jobId: 'seed-h1', ...form }, 409);
  assert.equal((await other.view()).applies.length, 0);
  assert.equal((await doctor.view()).applies.every((x) => x.doctorId === sent.doctorId), true);
  await admin.refused({ type: 'job.stage', id: sent.id, stage: 'Hired', note: '' }, 400);
  await admin.ok({ type: 'job.stage', id: sent.id, stage: 'Shortlisted', note: 'Good experience' });
  await admin.ok({ type: 'job.stage', id: sent.id, stage: 'Interview', note: '', interview: { date: plusDays(today, 3), time: '11:00', place: 'Board room', note: '' } });
  await admin.ok({ type: 'job.say', id: sent.id, text: 'Please bring your BMDC card' });
  const seen = (await doctor.view()).applies.find((x) => x.id === sent.id)!;
  assert.deepEqual([seen.stage, seen.log.map((x) => x.stage), seen.interview!.place, seen.says.at(-1)!.text], ['Interview', ['Applied', 'Shortlisted', 'Interview'], 'Board room', 'Please bring your BMDC card']);
  await doctor.ok({ type: 'job.withdraw', id: sent.id });
});

test('a job: a draft stays inside, a closed one takes nobody, one with applicants is kept', async () => {
  const [doctor, admin, desk] = [await demo('doctor'), await demo('staff', 'farzana'), await demo('staff', 'rina')];
  const { id: _, orgId: _o, place: _p, at: _a, tally: _t, ...old } = (await admin.view()).jobs.find((j) => j.id === 'seed-h1')!;
  const job = { ...old, title: 'Night registrar', state: 'Draft' as const };
  await desk.refused({ type: 'job.save', job }, 403);
  const made = (await admin.ok({ type: 'job.save', job })).jobs.find((j) => j.title === 'Night registrar')!;
  const form = { jobId: made.id, note: 'Hello', files: [], phone: '01712345678', years: 6, notice: 'One month' };
  assert.equal((await doctor.view()).jobs.some((j) => j.id === made.id), false);
  assert.notEqual((await doctor.act({ type: 'job.apply', ...form })).status, 200);
  await admin.ok({ type: 'job.save', job: { ...job, id: made.id, state: 'Active' } });
  await doctor.ok({ type: 'job.apply', ...form });
  assert.notEqual((await admin.act({ type: 'job.drop', id: made.id })).status, 200);
  await admin.ok({ type: 'job.save', job: { ...job, id: made.id, state: 'Closed' } });
  assert.equal((await doctor.view()).applies.some((x) => x.jobId === made.id), true);
});

test('the line: urgent first, kept aside, sent back, and moved to another day', async () => {
  const [desk, patient] = [await demo('staff', 'rina'), await demo('patient')];
  const add = async (name: string, more = {}) => { const file = (await desk.ok(newFile(name))).files.find((f) => f.name === name)!; return { file, visit: (await desk.ok({ type: 'desk.book', fileId: file.id, chamberId: 'adnan-greenlife', ...more })).visits.find((v) => v.patientName === name)! }; };
  const waiting = async () => (await desk.view()).visits.filter((v) => v.chamberId === 'adnan-greenlife' && v.date === today && v.status === 'booked').map((v) => v.id);
  const one = await add('Line One'); const two = await add('Line Two', { urgent: true });
  for (const id of await waiting()) if (id !== one.visit.id && id !== two.visit.id) await desk.ok({ type: 'queue.set', visitId: id, to: 'hold' });
  await desk.ok({ type: 'queue.next', date: today, chamberId: 'adnan-greenlife' });
  const now = (await desk.view()).visits.find((v) => v.id === two.visit.id)!;
  assert.deepEqual([now.status, now.calledAt! > 0], ['serving', true]);
  await desk.ok({ type: 'queue.set', visitId: one.visit.id, to: 'hold' });
  await patient.ok({ type: 'file.link', code: one.file.code });
  const ch = (await patient.view()).chambers.find((c) => c.id === 'adnan-greenlife')!;
  const slot = nextFreeDay(ch, (await patient.view()).taken);
  const moved = (await patient.ok({ type: 'visit.move', id: one.visit.id, ...slot })).visits.find((v) => v.id === one.visit.id)!;
  assert.deepEqual([moved.date, moved.time, moved.hold], [slot.date, slot.time, false]);
});

test('tokens at a counter, with the wait shown to whoever holds one', async () => {
  const [lab, desk, patient] = [await demo('staff', 'mitu'), await demo('staff', 'rina'), await demo('patient')];
  const file = (await desk.ok(newFile('Token Person'))).files.find((f) => f.name === 'Token Person')!;
  await patient.ok({ type: 'file.link', code: file.code });
  const token = (await desk.ok({ type: 'token.take', desk: 'lab', name: '', fileId: file.id })).tokens.at(-1)!;
  const ahead = (await patient.view()).tokens.find((x) => x.id === token.id)!.ahead!;
  assert.ok(ahead >= 1);
  await lab.ok({ type: 'token.call', desk: 'lab', counter: 'Counter 1' });
  assert.equal((await patient.view()).tokens.find((x) => x.id === token.id)!.ahead, ahead - 1);
  await lab.refused({ type: 'token.call', desk: 'pharmacy', counter: 'Counter 1' }, 403);
  await lab.ok({ type: 'token.set', id: token.id, to: 'back', desk: 'reception' });
  assert.equal((await patient.view()).tokens.find((x) => x.id === token.id)!.desk, 'reception');
});

test('payroll, a closed drawer, and a price that keeps its past', async () => {
  const [money, owner, desk] = [await demo('staff', 'biplob'), await demo('staff', 'aditya'), await demo('staff', 'rina')];
  const worker = (await money.view()).workers.find((w) => w.role === 'Cleaner')!;
  const month = today.slice(0, 7);
  const view = await money.ok({ type: 'expense.add', kind: 'salary', label: '', amount: 5000, date: today, workerId: worker.id, month });
  assert.deepEqual(view.expenses.filter((e) => e.workerId === worker.id).map((e) => [e.month, e.amount]), [[month, 5000]]);
  await desk.refused({ type: 'worker.save', worker: { ...worker, salary: 1 } }, 403);
  await desk.refused({ type: 'closing.make', desk: 'desk', counted: 1, note: '' }, 400);
  await desk.ok({ type: 'closing.make', desk: 'desk', counted: 1, note: 'Counted again tomorrow' });
  const org = (await owner.view()).orgs.find((o) => o.id === 'greenlife')!;
  const changed = await owner.ok({ type: 'org.save', patch: { services: org.services.map((x) => (x.id === 'ecg' ? { ...x, price: 450 } : x)) } });
  assert.deepEqual([changed.priceLog[0].what, changed.priceLog[0].was, changed.priceLog[0].now], ['ECG', 400, 450]);
});

test('a lab sets its own tests and prices', async () => {
  const [signer, doctor, desk] = [await demo('staff', 'anwar'), await demo('doctor'), await demo('staff', 'rina')];
  const field = { name: 'Vitamin D', unit: 'ng/mL', low: 30, high: 100 };
  const made = (await signer.ok({ type: 'test.save', test: { name: ['Vitamin D', 'ভিটামিন ডি'], sample: ['Blood', 'রক্ত'], price: 2500, hours: 24, fields: [field], category: 'blood', prep: '', on: true } })).labMenu.find((x) => x.name[0] === 'Vitamin D')!;
  assert.ok((await doctor.view()).labMenu.some((x) => x.id === made.id));
  const file = (await desk.view()).files[0];
  const job = (await desk.ok({ type: 'lab.order', fileId: file.id, tests: [made.id] })).labs.find((l) => l.testId === made.id)!;
  await signer.ok({ type: 'test.save', test: { ...made, price: 2600, on: false } });
  assert.equal((await signer.view()).labs.find((l) => l.id === job.id)!.test!.price, 2500);
  await desk.refused({ type: 'lab.order', fileId: file.id, tests: [made.id] }, 400);
});

test('a shared link shows what was ticked and nothing else, until it is ended', async () => {
  const patient = await demo('patient');
  await patient.post('demo', { sample: true });
  const share = (await patient.ok({ type: 'share.make', items: ['medicines'], hours: 24 })).shares[0];
  const read = async () => { const r = await fetch(`${base}/api/shared?token=${share.token}`); return { status: r.status, body: await r.json() as { rxs: unknown[]; labs: unknown[]; card?: unknown } }; };
  const seen = await read();
  assert.ok(seen.body.rxs.length && !seen.body.labs.length && !seen.body.card);
  assert.ok(!JSON.stringify(seen.body).includes('patientId":"g'));
  await patient.ok({ type: 'share.end', id: share.id });
  assert.equal((await read()).status, 400);
});

test('an alarm reaches the outbox of the people a doctor named', async () => {
  const [doctor, admin] = [await demo('doctor'), await demo('super')];
  await doctor.refused({ type: 'safety.sos', test: true, note: '' }, 404);
  await doctor.ok({ type: 'safety.set', contacts: [{ name: 'Brother', phone: '01700000081' }], text: 'Please come' });
  const raised = (await doctor.ok({ type: 'safety.sos', test: true, note: '', lat: 23.75, lng: 90.37 })).sos[0];
  assert.ok(raised.text.startsWith('TEST') && raised.text.includes('maps.google.com'));
  assert.ok((await admin.view()).sms.some((m) => m.to === '01700000081' && m.kind === 'sos' && m.status === 'simulated' || m.status === 'queued'));
  assert.ok((await doctor.ok({ type: 'safety.over', id: raised.id })).sos[0].over! > 0);
});

test('a doctor\'s own chamber: fee, sections, templates and drafts', async () => {
  const doctor = await demo('doctor');
  await doctor.ok({ type: 'form.set', sections: [{ id: 'diagnosis', title: 'Diagnosis', on: true }, { id: 'x1', title: 'Family history', on: true }] });
  const kit = { name: 'Fever', complaints: 'Fever', findings: '', diagnosis: 'Viral fever', items: RX.items, tests: ['cbc'], advice: 'Rest', followUp: 5 };
  assert.equal((await doctor.ok({ type: 'kit.save', kit })).rxKits.find((x) => x.name === 'Fever')!.items[0].med!.id, 'para500');
  const visit = (await doctor.view()).visits.find((v) => v.doctorId === 'farhana')!;
  assert.equal((await doctor.ok({ type: 'draft.save', visitId: visit.id, data: '{"a":1}' })).drafts[0].id, visit.id);
  await doctor.refused({ type: 'fee.take', visitId: visit.id, lines: [{ label: 'Fee', amount: 500 }], discount: 0, by: 'cash', trx: '' }, 403);
  assert.equal(dhakaDate(Date.now()), today);
});
