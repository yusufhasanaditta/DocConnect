/** The live set-up, against a stand-in for the shared database that speaks the
 *  same protocol. Two servers work on it at once, as they would on Vercel. */
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { createRemote, httpUrl } from './hrana.ts';
import { createReadOnly, createShared } from './live.ts';
import { openShared } from './remoteDb.ts';

interface Wire { type: string; value?: string; base64?: string }
interface Cond { type: string; step?: number; cond?: Cond }
const toSql = (w: Wire): SQLInputValue => (w.type === 'null' ? null : w.type === 'blob' ? Buffer.from(w.base64!, 'base64') : w.type === 'integer' ? Number(w.value) : w.value!);
const toWire = (v: unknown): Wire => (v === null ? { type: 'null' } : typeof v === 'number' ? { type: 'integer', value: String(v) } : typeof v === 'string' ? { type: 'text', value: v } : { type: 'blob', base64: Buffer.from(v as Uint8Array).toString('base64').replace(/=+$/, '') });

const store = new DatabaseSync(':memory:');
/** Turned on to break the line: before the work, or after it was done. */
let trouble: '' | 'before' | 'after' = '';
let calls = 0;
const fake: RequestListener = async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const c of req as AsyncIterable<Buffer>) chunks.push(c);
  calls++;
  if (req.headers.authorization !== 'Bearer secret') return res.writeHead(401).end();
  const { steps } = (JSON.parse(Buffer.concat(chunks).toString()) as { requests: { batch: { steps: { stmt: { sql: string; args: Wire[] }; condition?: Cond }[] } }[] }).requests[0].batch;
  const isWrite = steps.some((s) => /^(INSERT|UPDATE) .*(dc_changes|dc_head)/.test(s.stmt.sql) && !s.stmt.sql.includes('OR IGNORE'));
  if (trouble === 'before' && isWrite) { trouble = ''; return req.socket.destroy(); }
  const results: unknown[] = [];
  const errors: unknown[] = [];
  const holds = (c?: Cond): boolean => (!c ? true : c.type === 'not' ? !holds(c.cond) : Boolean(results[c.step!]));
  for (const { stmt, condition } of steps) {
    if (!holds(condition)) { results.push(null); errors.push(null); continue; }
    try {
      const q = store.prepare(stmt.sql);
      q.setReturnArrays(true);
      const rows = q.all(...stmt.args.map(toSql)) as unknown as unknown[][];
      const { n } = store.prepare('SELECT changes() AS n').get() as { n: number };
      results.push({ cols: [], rows: rows.map((r) => r.map(toWire)), affected_row_count: n }); errors.push(null);
    } catch (e) { results.push(null); errors.push({ message: (e as Error).message }); }
  }
  if (trouble === 'after' && isWrite) { trouble = ''; return req.socket.destroy(); }
  res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ baton: null, base_url: null, results: [{ type: 'ok', response: { type: 'batch', result: { step_results: results, step_errors: errors } } }, { type: 'ok', response: { type: 'close' } }] }));
};

const root = mkdtempSync(join(tmpdir(), 'dc-live-'));
writeFileSync(join(root, 'index.html'), '<!doctype html><html><head><title>App</title></head><body><div id="root"></div></body></html>');
const open: Server[] = [];
const listen = async (work: RequestListener) => { const s = createServer(work); open.push(s); await new Promise<void>((done) => { s.listen(0, '127.0.0.1', done); }); return `http://127.0.0.1:${(s.address() as AddressInfo).port}`; };
const texts: string[] = [];
const sms = { id: 'test', name: 'Test', perDay: 100, perMonth: 1000, send: async (_to: string, text: string) => { texts.push(text); } };
const options = { demo: true, dist: root, secureCookies: false, siteUrl: 'https://docconnect.example', smsPause: 1 };
let dbUrl = '';
let [a, b] = ['', ''];
const remote = () => createRemote(dbUrl, 'secret');
before(async () => {
  dbUrl = await listen(fake);
  a = await listen(createShared(remote(), options));
  // Both start on an empty database in the same moment.
  b = await listen(createShared(remote(), options));
  const both = await Promise.all([a, b].map((x) => fetch(`${x}/places`)));
  assert.deepEqual(both.map((r) => r.status), [200, 200]);
});
after(() => { for (const s of open) { s.closeAllConnections(); s.close(); } store.close(); rmSync(root, { recursive: true, force: true }); setImmediate(() => process.exit()); });

const send = async (base: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
  const res = await fetch(`${base}/api/${path}`, { method: body === undefined ? 'GET' : 'POST', headers, body: body === undefined ? undefined : body instanceof Uint8Array ? (body as BodyInit) : JSON.stringify(body) });
  const bytes = Buffer.from(await res.arrayBuffer());
  return { status: res.status, cookie: res.headers.get('set-cookie')?.split(';')[0] ?? '', bytes, body: res.headers.get('content-type')?.includes('json') ? JSON.parse(bytes.toString()) : undefined };
};
const enter = async (base: string, side: string, as?: string) => ({ 'x-side': side, cookie: (await send(base, 'demo', { as }, { 'x-side': side })).cookie });
const note = (name: string) => ({ type: 'file.save', file: { name, phone: '01700000077', birthYear: 1990, sex: 'female', blood: 'B+' } });
const count = (sql: string) => Number(Object.values(store.prepare(sql).get()!)[0]);

test('two servers that start together agree on one database', async () => {
  assert.equal(count('SELECT COUNT(DISTINCT seq) FROM dc_snapshots'), 1);
  const lists = await Promise.all([a, b].map(async (x) => (await send(x, 'public/places')).body.places.length as number));
  assert.equal(lists[0], lists[1]);
  assert.ok(lists[0] > 3000);
});

test('a sign-in and a change made on one server are known on the other at once', async () => {
  const desk = await enter(a, 'staff', 'seed-s-rina');
  assert.equal((await send(a, 'act', note('Nadia Shared'), desk)).status, 200);
  const seen = await send(b, 'view', undefined, desk);
  assert.equal(seen.status, 200);
  assert.ok((seen.body.files as { name: string }[]).some((f) => f.name === 'Nadia Shared'));
});

test('changes made on both at the same moment are all kept', async () => {
  const desk = await enter(a, 'staff', 'seed-s-rina');
  const names = Array.from({ length: 8 }, (_, i) => `Person Number${String.fromCharCode(65 + i)}`);
  const done = await Promise.all(names.map((n, i) => send(i % 2 ? a : b, 'act', note(n), desk)));
  assert.deepEqual(done.map((r) => r.status), names.map(() => 200));
  for (const x of [a, b]) {
    const files = ((await send(x, 'view', undefined, desk)).body.files as { name: string }[]).map((f) => f.name);
    for (const n of names) assert.equal(files.filter((f) => f === n).length, 1, n);
  }
});

test('a line that breaks before saving changes nothing, and after saving is noticed', async () => {
  const desk = await enter(a, 'staff', 'seed-s-rina');
  trouble = 'before';
  const lost = await send(a, 'act', note('Never Saved'), desk);
  assert.equal(lost.status, 503);
  assert.deepEqual(lost.body, { error: 'busy' });
  trouble = 'after';
  assert.equal((await send(a, 'act', note('Saved Anyway'), desk)).status, 200);
  for (const x of [a, b]) {
    const files = ((await send(x, 'view', undefined, desk)).body.files as { name: string }[]).map((f) => f.name);
    assert.ok(!files.includes('Never Saved'));
    assert.equal(files.filter((f) => f === 'Saved Anyway').length, 1);
  }
});

test('an uploaded picture opens on the other server and stays out of the shared copies', async () => {
  const me = await enter(a, 'patient');
  const picture = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(50_000, 7)]);
  const made = await send(a, 'file?name=scan.png', picture, me);
  assert.equal(made.status, 200);
  const got = await send(b, `file?id=${made.body.id}`, undefined, me);
  assert.deepEqual(got.bytes, picture);
  // Somebody who may not see it is still refused.
  assert.equal((await send(b, `file?id=${made.body.id}`, undefined, await enter(b, 'doctor'))).status, 404);
  assert.equal(count('SELECT COUNT(*) FROM dc_files'), 1);
});

test('a text message leaves once, and only after the work is saved', async () => {
  const c = await listen(createShared(remote(), { ...options, sms }));
  const desk = await enter(c, 'staff', 'seed-s-farzana');
  trouble = 'before';
  const body = { name: 'Rafi Message', phone: '01711223344', birthYear: 1991, sex: 'male', blood: 'O+' };
  assert.equal((await send(c, 'patient', body, desk)).status, 503);
  assert.equal(texts.length, 0);
  const made = await send(c, 'patient', body, desk);
  assert.equal(made.status, 200, JSON.stringify(made.body).slice(0, 100));
  assert.equal(texts.length, 1);
  const rows = (await send(a, 'view', undefined, desk)).body.sms as { id: string; status: string }[];
  assert.equal(rows.find((x) => x.id === made.body.smsId)?.status, 'sent');
});

test('old entries are folded into a new copy, and a server that fell behind recovers', async () => {
  const limits = { entries: 3, bytes: 1e9, kept: 1 };
  const [slow, busy] = [await openShared(remote(), true, limits), await openShared(remote(), true, limits)];
  for (let i = 0; i < 7; i++) { busy.record(); busy.db.putLookup(`k${i}`, i); assert.ok(await busy.commit()); }
  assert.ok(count('SELECT COUNT(DISTINCT seq) FROM dc_changes') <= 5);
  assert.equal(count('SELECT COUNT(DISTINCT seq) FROM dc_snapshots'), 1);
  await assert.rejects(slow.pull());
  const fresh = await openShared(remote(), true, limits);
  assert.equal(fresh.db.getLookup('k6')?.json, '6');
  // Saving from an old copy is refused, not mixed in.
  slow.record(); slow.db.putLookup('late', 1);
  assert.equal(await slow.commit(), false);
  for (const x of [slow, busy, fresh]) x.close();
  assert.equal((await fetch(`${a}/places`)).status, 200);
  assert.equal((await send(a, 'view', undefined, await enter(a, 'staff', 'seed-s-rina'))).status, 200);
});

test('public pages do not ask the database again for every visitor', async () => {
  await fetch(`${b}/places`);
  const from = calls;
  for (let i = 0; i < 5; i++) assert.equal((await fetch(`${b}/places`)).status, 200);
  assert.ok(calls - from <= 1);
});

test('without a database the public pages work and nothing else does', async () => {
  const c = await listen(createReadOnly(options));
  assert.equal((await fetch(`${c}/places/dhaka`)).status, 200);
  assert.ok((await send(c, 'public/places')).body.places.length > 3000);
  for (const [path, body] of [['view', undefined], ['demo', {}], ['public/hit', {}], ['public/claim', {}], ['site', {}]] as const) {
    const r = await send(c, path, body);
    assert.equal(r.status, 404, path);
    assert.equal(r.body, undefined);
  }
});

test('the address of the database must be safe, and the secret never shows', async () => {
  assert.equal(httpUrl('libsql://x-y.turso.io/'), 'https://x-y.turso.io');
  assert.throws(() => httpUrl('http://x.turso.io'));
  await assert.rejects(createRemote(dbUrl, 'wrong').run([{ sql: 'SELECT 1' }]), (e: Error) => /401/.test(e.message) && !e.message.includes('wrong'));
});
