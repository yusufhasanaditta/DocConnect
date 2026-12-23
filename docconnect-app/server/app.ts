import { randomBytes, randomUUID } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { JOBS } from '../src/data/plans.ts';
import { addSampleHistory, demoPerson, demoTick } from '../src/lib/careDemo.ts';
import { CareError, adoptGuest, applyAction, viewFor } from '../src/lib/careEngine.ts';
import { newOrg } from '../src/lib/clinicEngine.ts';
import type { Actor, CareErrorCode, Role } from '../src/lib/careTypes.ts';
import type { Db } from './db.ts';
import { serveStatic } from './static.ts';

const ROLES: Role[] = ['patient', 'doctor', 'hospital', 'staff', 'super'];
const MAX_BODY = 32 * 1024;
const PHONE = /^01[3-9]\d{8}$/;
const TICK_MS = 5_000;

const STATUS: Partial<Record<CareErrorCode, number>> = {
  signed_out: 401, wrong_login: 401, forbidden: 403, not_found: 404, slot_taken: 409, already_booked: 409, phone_used: 409, day_full: 409, out_of_stock: 409, dispensed: 409, busy_vehicle: 409, plan_limit: 402, suspended: 403, too_many: 429,
};

const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(self), camera=(self), microphone=(self)',
  'Content-Security-Policy': [
    "default-src 'self'", "script-src 'self'", "worker-src 'self' blob:", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob: https://images.unsplash.com https://tile.openstreetmap.org",
    "media-src 'self' blob:", "connect-src 'self' blob: data:", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'",
  ].join('; '),
};

export interface Options { demo: boolean; dist: string; secureCookies: boolean }

const readJson = async (req: IncomingMessage): Promise<Record<string, unknown>> => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY) throw new CareError('invalid');
    chunks.push(chunk);
  }
  try {
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (typeof body === 'object' && body !== null && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch { /* falls through to the same answer */ }
  throw new CareError('invalid');
};

/** Guessing one of these would open somebody's record. */
const CODE_ACTIONS = ['referral.claim', 'rx.open', 'file.link'];
/** One phone can be both a patient and a member of staff. */
const loginKey = (side: Role, phone: string) => (side === 'staff' ? `staff:${phone}` : phone);

/** At most `max` tries per key in a window. Slows password and code guessing. */
const limiter = (max: number, windowMs: number) => {
  const hits = new Map<string, { n: number; until: number }>();
  return (key: string) => {
    const now = Date.now();
    if (hits.size > 10_000) for (const [k, h] of hits) if (h.until < now) hits.delete(k);
    const hit = hits.get(key);
    if (!hit || hit.until < now) { hits.set(key, { n: 1, until: now + windowMs }); return; }
    if (++hit.n > max) throw new CareError('too_many');
  };
};

export const createApp = (db: Db, { demo, dist, secureCookies }: Options) => {
  const root = resolve(dist);
  const listeners = new Set<ServerResponse>();
  const limitLogin = limiter(10, 10 * 60_000);
  const limitActions = limiter(120, 60_000);
  const limitCodes = limiter(10, 10 * 60_000);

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
  const credentials = ({ phone, password }: Record<string, unknown>) => {
    if (typeof phone !== 'string' || !PHONE.test(phone) || typeof password !== 'string' || password.length < 8 || password.length > 200) throw new CareError('invalid');
    return { phone, password };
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
    const org = newOrg(clock(), body.name, body.kind === 'hospital' ? 'hospital' : 'clinic', body.area);
    const admin = await db.addUser(loginKey('staff', phone), password, owner, 'staff');
    if (!admin) throw new CareError('phone_used');
    const s = db.getState();
    db.save({ ...s, orgs: [...s.orgs, org], staff: [...s.staff, { id: admin.id, orgId: org.id, name: owner, job: 'admin', areas: JOBS.admin.areas, active: true }] });
    notify();
    return signIn(req, res, admin);
  };

  /** The admin hands the new person a password that is shown only once. */
  const addStaff = async (res: ServerResponse, actor: Actor, body: Record<string, unknown>) => {
    const phone = typeof body.phone === 'string' && PHONE.test(body.phone) ? body.phone : undefined;
    if (!phone) throw new CareError('invalid');
    const id = randomUUID();
    const action = { type: 'staff.add', name: body.name, job: body.job } as never;
    applyAction(db.getState(), action, actor, clock());
    const password = randomBytes(9).toString('base64url');
    if (!(await db.addUser(loginKey('staff', phone), password, nameIn(body.name), 'staff', id))) throw new CareError('phone_used');
    let first = true;
    const next = applyAction(db.getState(), action, actor, { now: Date.now(), id: () => (first ? ((first = false), id) : randomUUID()) });
    db.save(next);
    notify();
    return json(res, 200, { password, view: viewFor(next, actor) });
  };

  const api = async (req: IncomingMessage, res: ServerResponse, url: URL) => {
    const side = (req.headers['x-side'] ?? url.searchParams.get('side')) as Role;
    if (!ROLES.includes(side)) throw new CareError('invalid');
    const route = `${req.method} ${url.pathname}`;
    const ip = req.socket.remoteAddress ?? '';

    if (route === 'GET /api/view') return json(res, 200, viewFor(db.getState(), actorOf(req, side)));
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

    const body = await readJson(req);
    if (route === 'POST /api/login' || route === 'POST /api/signup') {
      const { phone, password } = credentials(body);
      limitLogin(ip);
      limitLogin(phone);
      if (route === 'POST /api/login') {
        const user = await db.checkUser(loginKey(side, phone), password);
        if (!user) throw new CareError('wrong_login');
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
    if (demo) { db.save(demoTick(db.getState(), Date.now(), randomUUID)); notify(); } else for (const res of listeners) res.write(': still here\n\n');
  }, TICK_MS);
  tick.unref();
  server.on('close', () => clearInterval(tick));
  return server;
};
