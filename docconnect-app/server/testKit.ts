/** A fresh server for one test file, and people who sign in to it. */
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before } from 'node:test';
import { dhakaDate } from '../src/lib/careSlots.ts';
import type { CareView, Role } from '../src/lib/careTypes.ts';
import { createApp } from './app.ts';
import { openDb } from './db.ts';

export const db = openDb(':memory:', true);
const server = createApp(db, { demo: true, dist: 'dist', secureCookies: false });
export let base = '';
before(async () => {
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => { server.closeAllConnections(); server.close(); db.close(); });

export const client = (side: Role) => {
  let cookie = '';
  const send = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(`${base}/api/${path}`, { method, headers: { 'x-side': side, cookie }, body: body === undefined ? undefined : JSON.stringify(body) });
    cookie = res.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    return { status: res.status, body: await res.json() };
  };
  const act = (body: unknown) => send('POST', 'act', body);
  return {
    act, post: (path: string, body: unknown = {}) => send('POST', path, body),
    get: (path: string) => fetch(`${base}/api/${path}`, { headers: { 'x-side': side, cookie } }),
    file: (name: string, bytes: Uint8Array) => fetch(`${base}/api/file?name=${name}`, { method: 'POST', headers: { 'x-side': side, cookie }, body: bytes as BodyInit }),
    view: async () => (await send('GET', 'view')).body as CareView,
    /** Must work, and answers with the new view. */
    ok: async (body: unknown) => { const r = await act(body); assert.equal(r.status, 200, `${(body as { type: string }).type}: ${JSON.stringify(r.body).slice(0, 80)}`); return r.body as CareView; },
    refused: async (body: unknown, status: number) => { const r = await act(body); assert.equal(r.status, status, `${(body as { type: string }).type}: ${JSON.stringify(r.body).slice(0, 80)}`); },
  };
};
export const demo = async (side: Role, as?: string) => { const c = client(side); assert.equal((await c.post('demo', { as: as && `seed-s-${as}` })).status, 200); return c; };
/** Signs in with a first password and chooses an own one, as everybody must. */
export const firstSignIn = async (side: Role, name: string, given: string) => {
  const c = client(side);
  assert.equal((await c.post('login', side === 'staff' ? { user: name, password: given } : { phone: name, password: given })).status, 200);
  assert.equal((await c.post('password', { password: `own-${crypto.randomUUID()}` })).status, 200);
  return c;
};
export const today = dhakaDate(Date.now());
export const newFile = (name: string) => ({ type: 'file.save', file: { name, phone: '01700000077', birthYear: 1990, sex: 'female', blood: 'B+' } });
export const RX = { type: 'rx.save', vitals: { bp: '120/80' }, complaints: 'Fever', findings: '', diagnosis: 'Secret diagnosis', items: [{ drugId: 'para500', dose: [1, 0, 1], days: 5, food: 'after', note: '' }], tests: ['cbc'], advice: 'Rest', followUp: 7 };

/** Desk registers someone, the doctor sees them and writes a prescription. */
export const consult = async (name: string) => {
  const [desk, doctor] = [await demo('staff', 'rina'), await demo('doctor')];
  const file = (await desk.ok(newFile(name))).files.find((f) => f.name === name)!;
  const visit = (await desk.ok({ type: 'desk.book', fileId: file.id, chamberId: 'farhana-greenlife' })).visits.at(-1)!;
  await doctor.ok({ type: 'queue.next', date: today, chamberId: 'farhana-greenlife', visitId: visit.id });
  const rx = (await doctor.ok({ ...RX, visitId: visit.id })).rxs.find((r) => r.visitId === visit.id)!;
  return { desk, doctor, file, visit, rx };
};
