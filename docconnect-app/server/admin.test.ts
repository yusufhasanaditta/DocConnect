import assert from 'node:assert/strict';
import { test } from 'node:test';
import { plusDays } from '../src/lib/careSlots.ts';
import type { Role } from '../src/lib/careTypes.ts';
import { client, consult, demo, today } from './testKit.ts';

test('the admin sees the business side and nothing medical', async () => {
  await consult('Business Side');
  const { platform } = await (await demo('super')).view();
  assert.ok(platform.sample && platform.visits.length && platform.bills.length && platform.patients.length && platform.staff.length);
  const sent = JSON.stringify(platform);
  for (const hidden of ['Secret diagnosis', 'diagnosis', 'vitals', 'complaints', '01700000077', 'reason', 'pickup']) assert.ok(!sent.includes(hidden), hidden);
  assert.match(platform.patients.find((p) => p.name === 'Business Side')!.phone, /^017\*+077$/);
});

test('nobody else gets the admin view or its actions', async () => {
  for (const side of ['patient', 'doctor', 'hospital', 'staff'] as Role[]) {
    const c = await demo(side);
    const { platform, tenants } = await c.view();
    assert.equal(platform.visits.length + platform.patients.length + platform.audit.length + platform.staff.length + tenants.length, 0, side);
    await c.refused({ type: 'admin.mark', kind: 'doctor', target: 'tania', value: 'suspended' }, 403);
    await c.refused({ type: 'admin.org', orgId: 'greenlife', name: 'Mine', regNo: '', area: 'mirpur', plan: 'hospital', modules: [] }, 403);
    await c.refused({ type: 'admin.cancel', visitId: 'x', why: 'y' }, 403);
    await c.refused({ type: 'admin.opened', patientId: 'x' }, 403);
    assert.equal((await c.post('admin/org', { name: 'Mine', kind: 'clinic', area: 'mirpur', owner: 'Me', phone: '01799999999' })).status, 403);
  }
  assert.notEqual((await client('super').act({ type: 'admin.mark', kind: 'doctor', target: 'tania', value: 'suspended' })).status, 200);
});

test('a patient account does not open the admin door', async () => {
  const account = { phone: '01755500011', password: 'a long password' };
  assert.equal((await client('patient').post('signup', { ...account, name: 'Not Admin' })).status, 200);
  for (const side of ['super', 'doctor', 'hospital'] as Role[]) assert.equal((await client(side).post('login', account)).status, 401, side);
  assert.equal((await client('patient').post('login', account)).status, 200);
});

test('a suspended doctor cannot be booked until restored', async () => {
  const [admin, patient] = [await demo('super'), await demo('patient')];
  const book = async () => {
    const statuses: number[] = [];
    for (let day = 1; day < 9; day++) for (const time of ['17:00', '18:00', '19:00']) {
      const r = await patient.act({ type: 'visit.book', doctorId: 'habib', date: plusDays(today, day), time, mode: 'chamber' });
      statuses.push(r.status);
      if (r.status === 200) return true;
    }
    return !statuses.every((x) => x === 404);
  };
  const after = await admin.ok({ type: 'admin.mark', kind: 'doctor', target: 'habib', value: 'suspended' });
  assert.ok(after.platform.audit[0].about.includes('habib: suspended'));
  assert.equal(await book(), false);
  assert.equal((await patient.view()).presence.habib.status, 'leave');
  assert.ok(!(await patient.view()).chambers.some((c) => c.doctorId === 'habib'));
  await admin.ok({ type: 'admin.mark', kind: 'doctor', target: 'habib', value: 'active' });
  assert.equal(await book(), true);
});

test('details, a cancelled visit and an opened profile are all written down', async () => {
  const admin = await demo('super');
  const { platform } = await admin.view();
  const org = (await admin.ok({ type: 'admin.org', orgId: 'greenlife', name: 'Nodi General Hospital', regNo: 'HSM-54321', area: 'dhanmondi', plan: 'hospital', modules: ['lab', 'pharmacy', 'wards', 'ambulance'] })).tenants.find((o) => o.id === 'greenlife')!;
  assert.equal(org.regNo, 'HSM-54321');
  const visit = platform.visits.find((v) => v.status === 'booked')!;
  const v = await admin.ok({ type: 'admin.cancel', visitId: visit.id, why: 'Doctor is ill' });
  assert.equal(v.platform.visits.find((x) => x.id === visit.id)!.status, 'cancelled');
  await admin.refused({ type: 'admin.cancel', visitId: visit.id, why: 'Again' }, 400);
  const log = (await admin.ok({ type: 'admin.opened', patientId: 'demo-patient' })).platform.audit.slice(0, 3).map((x) => x.what);
  assert.deepEqual(log, ['admin.opened', 'admin.cancel', 'admin.org']);
});

test('an added hospital gets an owner who must choose a password', async () => {
  const admin = await demo('super');
  const made = await admin.post('admin/org', { name: 'Padma Test Hospital', kind: 'hospital', area: 'mirpur', regNo: 'HSM-12345', owner: 'Test Owner', phone: '01711112222', modules: ['lab'] });
  assert.equal(made.status, 200);
  const owner = client('staff');
  const signed = await owner.post('login', { user: made.body.username, password: made.body.password });
  assert.equal(signed.status, 200);
  assert.equal(signed.body.view.mustChange, true);
});

test('closing sign-ups stops new clinics and patients', async () => {
  const admin = await demo('super');
  for (const target of ['newClinics', 'newPatients']) await admin.ok({ type: 'admin.mark', kind: 'setting', target, value: 'off' });
  const password = `t-${crypto.randomUUID()}`;
  assert.equal((await client('patient').post('signup', { phone: '01722223333', password, name: 'New Person' })).body.error, 'signup_closed');
  assert.equal((await client('staff').post('org', { phone: '01722224444', password, owner: 'New Owner', name: 'New Clinic', kind: 'clinic', area: 'mirpur', regNo: '' })).body.error, 'signup_closed');
  await admin.ok({ type: 'admin.mark', kind: 'setting', target: 'newPatients', value: 'on' });
  assert.equal((await client('patient').post('signup', { phone: '01722223333', password, name: 'New Person' })).status, 200);
});
