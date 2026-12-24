import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Vitals } from '../src/lib/clinicTypes.ts';
import { createSms } from './sms.ts';
import { openDb } from './db.ts';
import { client, consult, db, demo, firstSignIn } from './testKit.ts';
import { accountOf } from '../src/lib/linkRules.ts';

const wait = (ms = 30) => new Promise((r) => setTimeout(r, ms));
const signUp = async (name: string, phone: string) => {
  const c = client('patient');
  const password = crypto.randomUUID();
  // Straight into the database: signing up over and over trips the rate limit.
  const user = (await db.addUser(phone, password, name, 'patient'))!;
  const s = db.getState();
  db.save({ ...s, accounts: [...s.accounts, accountOf(user, phone, Date.now())] });
  assert.equal((await c.post('login', { phone, password })).status, 200);
  return { c, password, uid: (await c.view()).accounts[0].uid };
};

test('reception makes an account, the message is kept without its password, and the patient must choose their own', async () => {
  const desk = await demo('staff', 'rina');
  const form = { name: 'Karim Mia', phone: '01733000001', birthYear: 1979, sex: 'male', blood: 'A+' };
  const made = (await desk.post('patient', form)).body;
  await wait();
  const row = (await desk.view()).sms.find((x) => x.id === made.smsId)!;
  assert.deepEqual([row.status, row.to], ['simulated', form.phone]);
  assert.ok(!row.text.includes(made.password), 'a password was kept in the record');
  assert.ok((await desk.post('sms/show', { id: row.id })).body.text.includes(made.password));
  assert.equal((await (await demo('staff', 'salma')).post('sms/show', { id: row.id })).status, 404);

  const me = client('patient');
  assert.equal((await me.post('login', { phone: made.username, password: made.password })).status, 200);
  const locked = await me.view();
  assert.deepEqual([locked.mustChange, locked.files.length], [true, 0]);
  await me.refused({ type: 'vitals.log', vitals: { pulse: 80 } }, 403);
  assert.equal((await me.post('password', { password: made.password })).status, 400);
  const own = crypto.randomUUID();
  assert.equal((await me.post('password', { password: own })).status, 200);
  assert.equal((await me.view()).files[0].name, form.name);
  assert.equal((await client('patient').post('login', { phone: form.phone, password: made.password })).status, 401);

  const found = (await desk.post('phone', { phone: form.phone })).body;
  assert.deepEqual([found.files.length, found.hasAccount, found.account], [1, true, undefined]);
});

test('a forgotten password: one code, few guesses, a pause, and no hint of who has an account', async () => {
  const phone = '01733000002';
  const { c } = await signUp('Forgetful Person', phone);
  const guest = client('patient');
  const real = await guest.post('forgot', { phone });
  const none = await guest.post('forgot', { phone: '01733999999' });
  assert.deepEqual(real.body, none.body);
  await wait();
  const boss = await demo('super');
  const codes = async () => (await boss.view()).sms.filter((x) => x.to === phone && x.kind === 'otp');
  assert.equal((await codes()).length, 1);
  await guest.post('forgot', { phone });
  assert.equal((await codes()).length, 1, 'a second code came before the pause was over');
  const text: string = (await boss.post('sms/show', { id: (await codes())[0].id })).body.text;
  const code = text.match(/\d{6}/)![0];
  const password = crypto.randomUUID();
  const wrong = code === '000000' ? '111111' : '000000';
  assert.equal((await guest.post('forgot/new', { phone, code: wrong, password })).status, 400);
  assert.equal((await guest.post('forgot/new', { phone, code, password })).status, 200);
  assert.equal((await guest.view()).me.name, 'Forgetful Person');
  assert.equal((await c.get('view')).status, 401, 'the old session is still open');
  assert.equal((await client('patient').post('forgot/new', { phone, code, password })).status, 400, 'a code worked twice');

  const id = db.findUser(phone)!.id;
  db.putOtp(id, '123456', 0);
  for (let i = 0; i < 5; i++) assert.equal(db.takeOtp(id, '654321', 5, 60_000), false);
  assert.equal(db.takeOtp(id, '123456', 5, 60_000), false, 'a code outlived its guesses');
  db.putOtp(id, '123456', 0);
  await wait(5);
  assert.equal(db.takeOtp(id, '123456', 5, 1), false, 'an old code worked');
});

test('reception resets a password only for a patient whose card and number match', async () => {
  const [desk, nurse] = [await demo('staff', 'rina'), await demo('staff', 'salma')];
  const made = (await desk.post('patient', { name: 'Reset Me', phone: '01733000003', birthYear: 1990, sex: 'female', blood: '' })).body;
  assert.equal((await nurse.post('patient/reset', { fileId: made.fileId, check: 'national ID' })).status, 403);
  assert.equal((await desk.post('patient/reset', { fileId: made.fileId, check: '' })).status, 400);
  const reset = await desk.post('patient/reset', { fileId: made.fileId, check: 'national ID' });
  assert.equal(reset.status, 200);
  assert.equal((await client('patient').post('login', { phone: '01733000003', password: made.password })).status, 401);
  await firstSignIn('patient', '01733000003', reset.body.password);
  assert.ok((await (await demo('staff', 'aditya')).view()).audit.some((x) => x.what === 'password.reset' && x.about.includes('national ID')));
});

test('an account that exists is asked, never copied', async () => {
  const { c, uid } = await signUp('Already Here', '01733000004');
  const desk = await demo('staff', 'rina');
  const found = (await desk.post('phone', { phone: uid })).body;
  assert.equal(found.account.uid, uid);
  assert.ok(!JSON.stringify(found).includes('Already Here') && !JSON.stringify(found).includes('01733000004'));
  await desk.ok({ type: 'link.ask', uid });
  await desk.refused({ type: 'link.ask', uid }, 409);
  const link = (await c.view()).links[0];
  assert.equal((await c.view()).files.length, 0);
  await c.ok({ type: 'link.answer', id: link.id, yes: true });
  assert.equal((await c.view()).files.length, 1);
});

test('relatives join only when both agree, share only what they chose, and can part', async () => {
  const [a, b, other] = [await signUp('Mother Begum', '01733000005'), await signUp('Son Hossain', '01733000006'), await signUp('Someone Else', '01733000007')];
  const hits = (await a.c.post('people', { q: 'Son Hos' })).body.found;
  assert.equal(hits[0].uid, b.uid);
  assert.ok(!JSON.stringify(hits).includes('01733000006'));
  await b.c.ok({ type: 'vitals.log', vitals: { bp: '130/85', sugar: 6.1 } });
  await a.c.ok({ type: 'family.ask', uid: b.uid, relation: 'child', share: ['card'] });
  assert.equal((await a.c.view()).relatives.length, 0);
  const id = (await b.c.view()).links[0].id;
  await a.c.refused({ type: 'link.answer', id, yes: true }, 403);
  await other.c.refused({ type: 'link.answer', id, yes: true }, 403);
  await b.c.ok({ type: 'link.answer', id, yes: true, share: ['reports'] });
  const seen = (await a.c.view()).relatives[0];
  assert.deepEqual([seen.name, seen.vitals.length, seen.rxs.length], ['Son Hossain', 1, 0]);
  assert.equal((await b.c.view()).relatives[0].relation, 'parent');
  await b.c.ok({ type: 'family.share', id, share: [] });
  assert.equal((await a.c.view()).relatives[0].vitals.length, 0);
  await b.c.ok({ type: 'link.end', id });
  assert.deepEqual([(await a.c.view()).relatives.length, (await b.c.view()).relatives.length], [0, 0]);
});

test('a permission taken away is refused by the server, and only the owner makes admins', async () => {
  const [owner, admin] = [await demo('staff', 'aditya'), await demo('staff', 'farzana')];
  const rina = (await owner.view()).staff.find((x) => x.id === 'seed-s-rina')!;
  await admin.refused({ type: 'staff.add', name: 'Third Admin', job: 'admin', username: 'third' }, 403);
  await admin.refused({ type: 'org.plan', plan: 'solo' }, 403);
  await admin.refused({ type: 'staff.set', id: 'seed-s-aditya', areas: [], active: false }, 403);
  await owner.ok({ type: 'staff.set', id: rina.id, areas: rina.areas, active: true, limits: { desk: [] } });
  const desk = await demo('staff', 'rina');
  await desk.refused({ type: 'file.save', file: { name: 'Not Allowed', phone: '01733000008', birthYear: 1990, sex: 'male', blood: '' } }, 403);
  await owner.ok({ type: 'staff.set', id: rina.id, areas: rina.areas, active: true, limits: {} });
  await desk.ok({ type: 'file.save', file: { name: 'Now Allowed', phone: '01733000008', birthYear: 1990, sex: 'male', blood: '' } });
});

test('one reading, one date and time, for the doctor and the patient', async () => {
  const { doctor, visit } = await consult('Vital Person');
  const log = (await doctor.view()).vitalLogs.find((x) => x.visitId === visit.id)!;
  assert.deepEqual([log.vitals.bp, Boolean(log.by), Boolean(log.place), log.at > 0], ['120/80', true, true, true]);
  const bad: Vitals[] = [{ pulse: 900 }, { spo2: 140 }];
  const { c } = await signUp('Home Reader', '01733000009');
  for (const vitals of bad) await c.refused({ type: 'vitals.log', vitals }, 400);
});

test('a service that fails is tried again, then says so, and its limit holds', async () => {
  const own = openDb(':memory:', false);
  let calls = 0;
  const provider = { id: 'test', name: 'Test', perDay: 1, perMonth: 5, send: async () => { if (++calls < 3) throw new Error('answered 500'); } };
  const sms = createSms(own, { provider, lang: 'en', notify: () => { /* nobody listens here */ }, pause: 1 });
  const row = (id: string) => own.getState().sms.find((x) => x.id === id)!;
  const send = () => sms.send({ orgId: '', to: '01733000010', kind: 'test', text: 'Hello hunter22', secret: 'hunter22', by: 'Test' });
  const first = send();
  await sms.idle();
  assert.deepEqual([row(first).status, row(first).tries, row(first).text], ['sent', 3, 'Hello ••••••']);
  const second = send();
  await sms.idle();
  assert.deepEqual([row(second).status, row(second).error], ['failed', 'limit']);
  own.close();
});
