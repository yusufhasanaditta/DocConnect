import { randomBytes, randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { JOBS } from '../src/data/plans.ts';
import { addSampleHistory, demoPerson, demoTick } from '../src/lib/careDemo.ts';
import { CareError, adoptGuest, applyAction, viewFor } from '../src/lib/careEngine.ts';
import { UPLOAD_MAX, UPLOAD_TYPES, addPatient, addUpload, findByPhone, staffByName } from '../src/lib/accounts.ts';
import { newOrg } from '../src/lib/clinicEngine.ts';
import type { OrgKind } from '../src/lib/clinicTypes.ts';
import type { Actor, CareErrorCode, Role } from '../src/lib/careTypes.ts';
import type { Db } from './db.ts';
import { genericInfo, medicineList } from './medicines.ts';
import { serveStatic } from './static.ts';

const ROLES: Role[] = ['patient', 'doctor', 'hospital', 'staff', 'super'];
const MAX_BODY = 32 * 1024;
const PHONE = /^01[3-9]\d{8}$/;
const TICK_MS = 5_000;

const STATUS: Partial<Record<CareErrorCode, number>> = {
  signed_out: 401, wrong_login: 401, forbidden: 403, not_found: 404, slot_taken: 409, already_booked: 409, phone_used: 409, day_full: 409, out_of_stock: 409, dispensed: 409, busy_vehicle: 409, name_used: 409, too_big: 413, plan_limit: 402, suspended: 403, too_many: 429,
};

const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(self), camera=(self), microphone=(self)',
  'Content-Security-Policy': [
    "default-src 'self'", "script-src 'self' 'wasm-unsafe-eval'", "worker-src 'self' blob:", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob: https://images.unsplash.com https://tile.openstreetmap.org",
    "media-src 'self' blob:", "connect-src 'self' blob: data:", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'",
  ].join('; '),
};

export interface Options { demo: boolean; dist: string; secureCookies: boolean }

const readBody = async (req: IncomingMessage, max: number): Promise<Buffer> => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > max) throw new CareError(max === MAX_BODY ? 'invalid' : 'too_big');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};
const readJson = async (req: IncomingMessage): Promise<Record<string, unknown>> => {
  const bytes = await readBody(req, MAX_BODY);
  try {
    const body: unknown = JSON.parse(bytes.toString('utf8'));
    if (typeof body === 'object' && body !== null && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch { /* falls through to the same answer */ }
  throw new CareError('invalid');
};

/** The first bytes say what a file is; its name and type are only claims. */
const sniff = (b: Buffer) =>
  b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'image/jpeg' : b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? 'image/png'
    : b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' ? 'image/webp' : b.subarray(0, 5).toString('latin1') === '%PDF-' ? 'application/pdf' : '';

/** Guessing one of these would open somebody's record. */
const CODE_ACTIONS = ['referral.claim', 'rx.open', 'file.link'];
/** One phone can be both a patient and a member of staff. */
const loginKey = (side: Role, name: string) => (side === 'staff' ? `staff:${name}` : name);
const USERNAME = /^[a-z][a-z0-9._-]{0,29}@[a-z0-9.-]{3,40}$/;
const KINDS: OrgKind[] = ['clinic', 'hospital', 'pharmacy', 'ambulance'];

/** At most `max` tries per key in a window. Slows password and code guessing. */
const limiter = (max: number, windowMs: number) => {
  const hits = new Map<string, { n: number; until: number }>();
  const spend = (key: string) => {
    const now = Date.now();
    if (hits.size > 10_000) for (const [k, h] of hits) if (h.until < now) hits.delete(k);
    const hit = hits.get(key);
    if (!hit || hit.until < now) { hits.set(key, { n: 1, until: now + windowMs }); return; }
    if (++hit.n > max) throw new CareError('too_many');
  };
  /** Gives one try back, so a whole hospital behind one address can sign in. */
  const refund = (key: string) => { const hit = hits.get(key); if (hit) hit.n--; };
  return Object.assign(spend, { refund });
};

export const createApp = (db: Db, { demo, dist, secureCookies }: Options) => {
  const root = resolve(dist);
  const listeners = new Set<ServerResponse>();
  const limitLogin = limiter(10, 10 * 60_000);
  const limitActions = limiter(120, 60_000);
  const limitCodes = limiter(10, 10 * 60_000);
  const limitFiles = limiter(30, 10 * 60_000);
  const limitPhones = limiter(60, 10 * 60_000);
  const limitMeds = limiter(600, 10 * 60_000);
  const limitGeneric = limiter(40, 10 * 60_000);

  const json = (res: ServerResponse, status: number, body: unknown) =>
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
  const notify = () => { for (const res of listeners) res.write('data: change\n\n'); };

  const tokenOf = (req: IncomingMessage, side: Role) =>
    req.headers.cookie?.split(/;\s*/).find((c) => c.startsWith(`dc_${side}=`))?.slice(side.length + 4);
  const actorOf = (req: IncomingMessage, side: Role): Actor => {
    const token = tokenOf(req, side);
    const actor = token && db.findSession(token);
    if (!actor || actor.role !== side) throw new CareError('signed_out');
    return actor;
  };
  const cookie = (side: Role, token: string, maxAge: number) =>
    `dc_${side}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secureCookies ? '; Secure' : ''}`;
  const signIn = (req: IncomingMessage, res: ServerResponse, user: Actor) => {
    const old = tokenOf(req, user.role);
    const guest = old && db.findSession(old);
    if (old) db.closeSession(old);
    if (guest && guest.id.startsWith('guest-') && user.role === 'patient' && guest.id !== user.id) db.save(adoptGuest(db.getState(), guest, user));
    const { token, maxAge } = db.openSession(user);
    res.setHeader('Set-Cookie', cookie(user.role, token, maxAge));
    json(res, 200, { role: user.role, view: viewFor(db.getState(), user) });
  };
  const demoActor = (side: Role, as: unknown): Actor => {
    const person = demoPerson(side, as);
    return side === 'patient' ? { ...person, id: `guest-${randomUUID()}` } : person;
  };
  const passwordIn = (v: unknown) => { if (typeof v !== 'string' || v.length < 8 || v.length > 200) throw new CareError('invalid'); return v; };
  const credentials = ({ phone, password }: Record<string, unknown>) => {
    if (typeof phone !== 'string' || !PHONE.test(phone)) throw new CareError('invalid');
    return { phone, password: passwordIn(password) };
  };
  /** Staff sign in with aditya@popularhospital.com, an owner also by phone. */
  const staffLogin = (body: Record<string, unknown>) => {
    const user = typeof body.user === 'string' ? body.user.trim().toLowerCase() : '';
    if (!USERNAME.test(user) && !PHONE.test(user)) throw new CareError('wrong_login');
    return { name: user, password: passwordIn(body.password) };
  };
  const nameIn = (value: unknown) => {
    const clean = typeof value === 'string' ? value.trim() : '';
    if (clean.length < 2 || clean.length > 60) throw new CareError('invalid');
    return clean;
  };
  const clock = () => ({ now: Date.now(), id: randomUUID });

  /** Whoever opens a clinic becomes its main admin. It works at once, but
   *  patients only find it after the platform admin has checked it. */
  const openOrg = async (req: IncomingMessage, res: ServerResponse, body: Record<string, unknown>) => {
    const { phone, password } = credentials(body);
    const owner = nameIn(body.owner);
    if (!KINDS.includes(body.kind as OrgKind)) throw new CareError('invalid');
    const org = newOrg(clock(), db.getState(), { name: body.name, kind: body.kind as OrgKind, area: body.area, regNo: body.regNo, modules: body.modules });
    const admin = await db.addUser(loginKey('staff', phone), password, owner, 'staff');
    if (!admin) throw new CareError('phone_used');
    const s = db.getState();
    db.save({ ...s, orgs: [...s.orgs, org], staff: [...s.staff, { id: admin.id, orgId: org.id, name: owner, job: 'admin', areas: JOBS.admin.areas, active: true, username: `admin@${org.domain}` }] });
    // The same person can use the clinic's own sign-in name.
    await db.addAlias(admin.id, loginKey('staff', `admin@${org.domain}`));
    notify();
    return signIn(req, res, admin);
  };

  /** The admin hands the new person a password that is shown only once. */
  const addStaff = async (res: ServerResponse, actor: Actor, body: Record<string, unknown>) => {
    const id = randomUUID();
    const action = { type: 'staff.add', name: body.name, job: body.job, username: body.username } as never;
    const trial = applyAction(db.getState(), action, actor, { now: Date.now(), id: () => id });
    const { username } = trial.staff.find((x) => x.id === id)!;
    const password = body.password ? passwordIn(body.password) : randomBytes(9).toString('base64url');
    if (!(await db.addUser(loginKey('staff', username), password, nameIn(body.name), 'staff', id))) throw new CareError('name_used');
    let first = true;
    const next = applyAction(db.getState(), action, actor, { now: Date.now(), id: () => (first ? ((first = false), id) : randomUUID()) });
    db.save(next);
    notify();
    return json(res, 200, { password, view: viewFor(next, actor) });
  };

  /** Reception opens a card. A number nobody uses yet also gets an account,
   *  with a password printed once on the slip. A number that already has one is
   *  not joined here: the patient does that with the code on the card. */
  const openPatient = async (res: ServerResponse, actor: Actor, body: Record<string, unknown>) => {
    const { state: trial } = addPatient(db.getState(), body as never, actor, clock());
    const phone = trial.files.at(-1)!.phone;
    const id = randomUUID();
    const password = randomBytes(6).toString('base64url');
    const made = await db.addUser(phone, password, trial.files.at(-1)!.name, 'patient', id);
    const { state, fileId } = addPatient(db.getState(), body as never, actor, clock(), made ? id : undefined);
    db.save(state);
    notify();
    return json(res, 200, { fileId, password: made ? password : '', view: viewFor(state, actor) });
  };

  const saveFile = async (req: IncomingMessage, res: ServerResponse, actor: Actor, name: string) => {
    const bytes = await readBody(req, UPLOAD_MAX);
    const mime = sniff(bytes);
    if (!UPLOAD_TYPES.includes(mime)) throw new CareError('invalid');
    const { state, id } = addUpload(db.getState(), actor, { name, mime, size: bytes.length }, clock());
    db.putFile(id, bytes);
    db.save(state);
    return json(res, 200, { id, view: viewFor(state, actor) });
  };
  /** Only a file named somewhere in the person's own view is handed out. */
  const sendFile = (res: ServerResponse, actor: Actor, id: string) => {
    const meta = viewFor(db.getState(), actor).uploads.find((u) => u.id === id);
    const bytes = meta && db.getFile(id);
    if (!bytes) throw new CareError('not_found');
    res.writeHead(200, { 'Content-Type': meta.mime, 'Cache-Control': 'private, no-store', 'Content-Disposition': 'inline', 'Content-Security-Policy': "default-src 'none'; sandbox" }).end(bytes);
  };

  const api = async (req: IncomingMessage, res: ServerResponse, url: URL) => {
    const side = (req.headers['x-side'] ?? url.searchParams.get('side')) as Role;
    if (!ROLES.includes(side)) throw new CareError('invalid');
    const route = `${req.method} ${url.pathname}`;
    const ip = req.socket.remoteAddress ?? '';

    // A first visit is not a failure, so it is not answered like one.
    if (route === 'GET /api/view' && !tokenOf(req, side)) return json(res, 200, { error: 'signed_out' });
    if (route === 'GET /api/view') return json(res, 200, viewFor(db.getState(), actorOf(req, side)));
    if (route === 'GET /api/file') return sendFile(res, actorOf(req, side), url.searchParams.get('id') ?? '');
    if (route === 'GET /api/meds') {
      limitMeds(actorOf(req, side).id);
      const ask = (k: string) => (url.searchParams.get(k) ?? '').slice(0, 80);
      const list = medicineList();
      return json(res, 200, { count: list.count, sources: list.sources, items: ask('generic') ? list.brandsOf(ask('generic'), 40) : list.find(ask('q'), 30), generics: list.genericsFor(ask('problem')) });
    }
    if (route === 'GET /api/generic') {
      limitGeneric(actorOf(req, side).id);
      return json(res, 200, await genericInfo(db, (url.searchParams.get('name') ?? '').slice(0, 80)));
    }
    if (route === 'GET /api/events') {
      actorOf(req, side);
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write('retry: 3000\n\n');
      listeners.add(res);
      req.on('close', () => listeners.delete(res));
      return;
    }
    // A page on another site cannot set this header without permission, which
    // together with SameSite cookies stops forged requests.
    if (req.method !== 'POST' || !req.headers['x-side']) throw new CareError('not_found');

    if (route === 'POST /api/demo') {
      if (!demo) throw new CareError('forbidden');
      limitActions(`demo ${ip}`);
      const { as, sample } = await readJson(req);
      if (!sample) return signIn(req, res, demoActor(side, as));
      const actor = actorOf(req, side);
      db.save(addSampleHistory(db.getState(), actor, Date.now(), randomUUID));
      notify();
      return json(res, 200, { view: viewFor(db.getState(), actor) });
    }
    if (route === 'POST /api/logout') {
      const token = tokenOf(req, side);
      if (token) db.closeSession(token);
      res.setHeader('Set-Cookie', cookie(side, '', 0));
      return json(res, 200, { ok: true });
    }

    if (route === 'POST /api/file') {
      const actor = actorOf(req, side);
      limitFiles(actor.id);
      return saveFile(req, res, actor, url.searchParams.get('name') ?? '');
    }

    const body = await readJson(req);
    if (route === 'POST /api/login' && side === 'staff' && body.user !== undefined) {
      limitLogin(ip);
      // In a demo a sample name opens its job with any password; there is
      // nothing real behind it, and no password to leak from the code.
      const sample = demo ? staffByName(db.getState(), String(body.user)) : undefined;
      if (sample) {
        limitLogin.refund(ip);
        return signIn(req, res, { id: sample.id, role: 'staff', name: sample.name });
      }
      const { name, password } = staffLogin(body);
      limitLogin(name);
      const user = await db.checkUser(loginKey('staff', name), password);
      if (!user) throw new CareError('wrong_login');
      limitLogin.refund(ip);
      limitLogin.refund(name);
      return signIn(req, res, user);
    }
    if (route === 'POST /api/login' || route === 'POST /api/signup') {
      const { phone, password } = credentials(body);
      limitLogin(ip);
      limitLogin(phone);
      if (route === 'POST /api/login') {
        const user = await db.checkUser(loginKey(side, phone), password);
        if (!user) throw new CareError('wrong_login');
        limitLogin.refund(ip);
        limitLogin.refund(phone);
        return signIn(req, res, user);
      }
      const user = await db.addUser(phone, password, nameIn(body.name), 'patient');
      if (!user) throw new CareError('phone_used');
      return signIn(req, res, user);
    }
    if (route === 'POST /api/org') {
      if (side !== 'staff') throw new CareError('forbidden');
      limitLogin(ip);
      return openOrg(req, res, body);
    }
    if (route === 'POST /api/staff') {
      const actor = actorOf(req, side);
      limitActions(actor.id);
      return addStaff(res, actor, body);
    }
    if (route === 'POST /api/patient' || route === 'POST /api/phone') {
      const actor = actorOf(req, side);
      limitPhones(actor.id);
      if (route === 'POST /api/patient') return openPatient(res, actor, body);
      const phone = String(body.phone);
      return json(res, 200, findByPhone(db.getState(), actor, phone, Date.now(), PHONE.test(phone) ? db.idByPhone(phone) : undefined));
    }
    if (route === 'POST /api/act') {
      const actor = actorOf(req, side);
      limitActions(actor.id);
      if (CODE_ACTIONS.includes(String(body.type))) limitCodes(actor.id);
      const next = applyAction(db.getState(), body as never, actor, clock());
      db.save(next);
      notify();
      return json(res, 200, viewFor(next, actor));
    }
    throw new CareError('not_found');
  };

  const server = createServer((req, res) => {
    for (const [k, v] of Object.entries(HEADERS)) res.setHeader(k, v);
    // Inside work(), so that an address nobody could parse is answered, not thrown.
    const work = async () => {
      if (!URL.canParse(req.url ?? '/', 'http://localhost')) throw new CareError('invalid');
      const url = new URL(req.url ?? '/', 'http://localhost');
      if (url.pathname.startsWith('/api/')) return api(req, res, url);
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new CareError('not_found');
      return serveStatic(root, decodeURIComponent(url.pathname), res);
    };
    work().catch((e: unknown) => {
      if (res.headersSent) return res.end();
      if (e instanceof CareError) return json(res, STATUS[e.code] ?? 400, { error: e.code });
      if (e instanceof URIError) return json(res, 400, { error: 'invalid' });
      console.error('Request failed:', e instanceof Error ? e.message : 'unknown error');
      return json(res, 500, { error: 'offline' });
    });
  });

  const tick = setInterval(() => {
    // Nobody watching means nothing needs to move.
    if (!listeners.size) return;
    if (demo) { db.save(demoTick(db.getState(), Date.now())); notify(); } else for (const res of listeners) res.write(': still here\n\n');
  }, TICK_MS);
  tick.unref();
  server.on('close', () => clearInterval(tick));
  return server;
};
