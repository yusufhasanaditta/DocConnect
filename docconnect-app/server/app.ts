import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { JOBS } from '../src/data/plans.ts';
import { addSampleHistory, demoPerson, demoTick } from '../src/lib/careDemo.ts';
import { sharedView } from '../src/lib/selfRules.ts';
import { CareError, adoptGuest, applyAction, viewFor } from '../src/lib/careEngine.ts';
import { UPLOAD_MAX, UPLOAD_TYPES, addPatient, addUpload, findByPhone, staffByName } from '../src/lib/accounts.ts';
import { isClosed } from '../src/lib/platformView.ts';
import { newOrg } from '../src/lib/clinicEngine.ts';
import type { Org, OrgKind } from '../src/lib/clinicTypes.ts';
import { need, ofOrg } from '../src/lib/clinicCore.ts';
import { accountOf, findPeople } from '../src/lib/linkRules.ts';
import { answerText, loginText, otpText, resetText, type SmsLang } from '../src/lib/smsText.ts';
import type { Actor, CareErrorCode, CareState, Role } from '../src/lib/careTypes.ts';
import type { Db } from './db.ts';
import { genericInfo, medicineList } from './medicines.ts';
import { createSms, type SmsProvider } from './sms.ts';
import { createSite, type NewOrgAsk } from './site/api.ts';
import { serveStatic } from './static.ts';

const ROLES: Role[] = ['patient', 'doctor', 'hospital', 'staff', 'super'];
const MAX_BODY = 32 * 1024;
const PHONE = /^01[3-9]\d{8}$/;
const TICK_MS = 5_000;

const STATUS: Partial<Record<CareErrorCode, number>> = {
  signed_out: 401, wrong_login: 401, forbidden: 403, not_found: 404, slot_taken: 409, already_booked: 409, phone_used: 409, day_full: 409, out_of_stock: 409, dispensed: 409, busy_vehicle: 409, unpaid: 402, room_busy: 409, bed_busy: 409, name_used: 409, too_big: 413, plan_limit: 402, suspended: 403, too_many: 429, wait: 429, main_only: 403, must_change: 403, bad_otp: 400, sms_off: 503,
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

export interface Options { demo: boolean; dist: string; secureCookies: boolean; sms?: SmsProvider; smsLang?: SmsLang; /** Where people open the site; goes into messages. */ siteUrl?: string; smsPause?: number; /** Behind a host that writes the visitor's address and city into the request. */ trustProxy?: boolean; /** Another part of the site's machinery owns live updates. */ noEvents?: boolean; /** Text messages wait until the caller sends them. */ holdSms?: boolean }
const OTP_LIFE = 5 * 60_000;
const OTP_WAIT = 60_000;
const OTP_TRIES = 5;
const PATIENT_NAME = /^[a-z][a-z0-9]{2,29}$/;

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

export const createApp = (db: Db, { demo, dist, secureCookies, sms: provider, smsLang = 'bn', siteUrl = '', smsPause, trustProxy = false, noEvents = false, holdSms = false }: Options) => {
  const root = resolve(dist);
  const listeners = new Set<ServerResponse>();
  const limitLogin = limiter(10, 10 * 60_000);
  const limitActions = limiter(120, 60_000);
  const limitCodes = limiter(10, 10 * 60_000);
  const limitFiles = limiter(30, 10 * 60_000);
  const limitPhones = limiter(60, 10 * 60_000);
  const limitMeds = limiter(600, 10 * 60_000);
  const limitShares = limiter(60, 10 * 60_000);
  const limitGeneric = limiter(40, 10 * 60_000);
  const limitHits = limiter(240, 10 * 60_000);
  const limitClaims = limiter(6, 60 * 60_000);
  const headerOf = (req: IncomingMessage, name: string) => String(req.headers[name] ?? '');
  const ipOf = (req: IncomingMessage) => (trustProxy && headerOf(req, 'x-forwarded-for').split(',')[0].trim()) || req.socket.remoteAddress || '';

  const json = (res: ServerResponse, status: number, body: unknown) =>
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
  const notify = () => { for (const res of listeners) res.write('data: change\n\n'); };

  const sms = createSms(db, { provider, lang: smsLang, notify, pause: smsPause, isHeld: holdSms });
  const newPassword = () => randomBytes(6).toString('base64url').replace(/[-_]/g, 'x');

  const tokenOf = (req: IncomingMessage, side: Role) =>
    req.headers.cookie?.split(/;\s*/).find((c) => c.startsWith(`dc_${side}=`))?.slice(side.length + 4);
  /** `isLocked` lets somebody with a temporary password in, only to change it. */
  const actorOf = (req: IncomingMessage, side: Role, isLocked = false): Actor => {
    const token = tokenOf(req, side);
    const actor = token && db.findSession(token);
    if (!actor || actor.role !== side) throw new CareError('signed_out');
    if (!isLocked && db.mustChange(actor.id)) throw new CareError('must_change');
    return actor;
  };
  /** Until the password is their own, the view holds nothing about anybody. */
  const viewOf = (user: Actor) => (db.mustChange(user.id) ? { ...viewFor(db.getState(), { ...user, id: `locked-${user.id}` }), me: user, mustChange: true } : viewFor(db.getState(), user));
  const remember = (user: Actor, phone: string, username = '') => {
    const s = db.getState();
    if (user.role === 'patient' && !s.accounts.some((x) => x.id === user.id)) db.save({ ...s, accounts: [...s.accounts, accountOf(user, phone, Date.now(), username)] });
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
    json(res, 200, { role: user.role, view: viewOf(user) });
  };
  const demoActor = (side: Role, as: unknown): Actor => {
    const person = demoPerson(side, as);
    return side === 'patient' ? { ...person, id: `guest-${randomUUID()}` } : person;
  };
  const passwordIn = (v: unknown) => { if (typeof v !== 'string' || v.length < 8 || v.length > 200) throw new CareError('invalid'); return v; };
  const credentials = ({ phone, password }: Record<string, unknown>) => {
    if (typeof phone !== 'string' || !PHONE.test(phone.trim())) throw new CareError('invalid');
    return { phone: phone.trim(), password: passwordIn(password) };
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
  const urlFor = (path: string) => `${siteUrl.replace(/\/$/, '')}${path}`;
  /** karim4821: easy to say on the phone, and nobody else's. */
  const givePatientName = async (id: string, name: string) => {
    const base = (name.toLowerCase().normalize('NFKD').match(/[a-z]+/g) ?? []).find((w) => w.length > 2 && !['md', 'mst', 'mrs', 'miss'].includes(w))?.slice(0, 12) ?? 'patient';
    for (;;) { const user = `${base}${randomInt(1000, 100_000)}`; if (await db.addAlias(id, user)) return user; }
  };
  const clock = () => ({ now: Date.now(), id: randomUUID });

  /** Whoever opens a clinic becomes its main admin. It works at once, but
   *  patients only find it after the platform admin has checked it. */
  /** The platform admin adds a hospital. Its owner gets a first password that
   *  is shown once and has to be changed at the first sign-in. */
  const makeOrg = async (actor: Actor, body: Record<string, unknown>, own: Partial<Pick<Org, 'plan' | 'modules' | 'lat' | 'lng'>> = {}) => {
    const phone = String(body.phone);
    if (!PHONE.test(phone)) throw new CareError('invalid');
    const owner = nameIn(body.owner);
    if (!KINDS.includes(body.kind as OrgKind)) throw new CareError('invalid');
    const org = { ...newOrg(clock(), db.getState(), { name: body.name, kind: body.kind as OrgKind, area: body.area, regNo: body.regNo, modules: body.modules }), ...own, state: 'active' as const };
    const password = newPassword();
    const admin = await db.addUser(loginKey('staff', phone), password, owner, 'staff', randomUUID(), true);
    if (!admin) throw new CareError('phone_used');
    const username = `admin@${org.domain}`;
    const s = db.getState();
    db.save({ ...s, orgs: [...s.orgs, org], staff: [...s.staff, { id: admin.id, orgId: org.id, name: owner, job: 'admin', areas: JOBS.admin.areas, active: true, main: true, phone, username }] });
    await db.addAlias(admin.id, loginKey('staff', username));
    audit(org.id, actor.name, 'admin.newOrg', `${org.name} added by DocConnect`);
    notify();
    return { orgId: org.id, name: org.name, owner, password, username, phone, url: urlFor('/desk/start') };
  };
  const addOrg = async (res: ServerResponse, actor: Actor, body: Record<string, unknown>) => {
    const { password, username, phone, url } = await makeOrg(actor, body);
    return json(res, 200, { password, username, phone, url, view: viewFor(db.getState(), actor) });
  };

  const openOrg = async (req: IncomingMessage, res: ServerResponse, body: Record<string, unknown>) => {
    const { phone, password } = credentials(body);
    const owner = nameIn(body.owner);
    if (!KINDS.includes(body.kind as OrgKind)) throw new CareError('invalid');
    const org = newOrg(clock(), db.getState(), { name: body.name, kind: body.kind as OrgKind, area: body.area, regNo: body.regNo, modules: body.modules });
    const admin = await db.addUser(loginKey('staff', phone), password, owner, 'staff');
    if (!admin) throw new CareError('phone_used');
    const s = db.getState();
    db.save({ ...s, orgs: [...s.orgs, org], staff: [...s.staff, { id: admin.id, orgId: org.id, name: owner, job: 'admin', areas: JOBS.admin.areas, active: true, main: true, phone, username: `admin@${org.domain}` }] });
    // The same person can use the clinic's own sign-in name.
    await db.addAlias(admin.id, loginKey('staff', `admin@${org.domain}`));
    notify();
    return signIn(req, res, admin);
  };

  /** The admin hands the new person a password that is shown only once. */
  const addStaff = async (res: ServerResponse, actor: Actor, body: Record<string, unknown>) => {
    const id = randomUUID();
    const action = { type: 'staff.add', name: body.name, job: body.job, username: body.username, phone: body.phone || undefined } as never;
    const trial = applyAction(db.getState(), action, actor, { now: Date.now(), id: () => id });
    const { username, phone = '', orgId, job } = trial.staff.find((x) => x.id === id)!;
    const password = body.password ? passwordIn(body.password) : newPassword();
    if (!(await db.addUser(loginKey('staff', username), password, nameIn(body.name), 'staff', id, true))) throw new CareError('name_used');
    let first = true;
    const next = applyAction(db.getState(), action, actor, { now: Date.now(), id: () => (first ? ((first = false), id) : randomUUID()) });
    db.save(next);
    const url = urlFor(job === 'driver' ? '/drive' : '/desk/start');
    const place = next.orgs.find((o) => o.id === orgId)?.name ?? 'DocConnect';
    const text = loginText({ place, name: nameIn(body.name), user: username, phone, password, url, job: JOBS[job].name[sms.lang === 'bn' ? 1 : 0] }, sms.lang);
    const smsId = phone ? sms.send({ orgId, to: phone, kind: 'login', text, secret: password, by: actor.name }) : '';
    notify();
    return json(res, 200, { password, username, phone, url, text, smsId, view: viewFor(db.getState(), actor) });
  };

  /** Reception opens a card. A number nobody uses yet also gets an account,
   *  with a password printed once on the slip. A number that already has one is
   *  not joined here: the patient does that with the code on the card. */
  const openPatient = async (res: ServerResponse, actor: Actor, body: Record<string, unknown>) => {
    const { state: trial } = addPatient(db.getState(), body as never, actor, clock());
    const phone = trial.files.at(-1)!.phone;
    const id = randomUUID();
    const password = newPassword();
    const name = trial.files.at(-1)!.name;
    const made = await db.addUser(phone, password, name, 'patient', id, true);
    const username = made ? await givePatientName(id, name) : '';
    const { state, fileId } = addPatient(db.getState(), body as never, actor, clock(), made ? id : undefined);
    db.save(state);
    if (!made) { notify(); return json(res, 200, { fileId, password: '', view: viewFor(state, actor) }); }
    remember(made, phone, username);
    const org = need(db.getState(), actor, 'desk').org;
    const url = urlFor('/care/me');
    const text = loginText({ place: org.name, name, user: username, phone, password, url }, sms.lang);
    const smsId = sms.send({ orgId: org.id, to: phone, kind: 'login', text, secret: password, by: actor.name });
    notify();
    return json(res, 200, { fileId, password, username, phone, url, text, smsId, view: viewFor(db.getState(), actor) });
  };

  const audit = (orgId: string, who: string, what: string, about: string) => { const s = db.getState(); db.save({ ...s, audit: [{ id: randomUUID(), orgId, who, what, about, at: Date.now() }, ...s.audit].slice(0, 2000) }); };
  /** Reception, after checking who is standing there, or an admin for their
   *  own staff. The old password stops working at once. */
  const resetFor = async (res: ServerResponse, actor: Actor, body: Record<string, unknown>, who: 'patient' | 'staff') => {
    const s = db.getState();
    const { org, post } = need(s, actor, who === 'patient' ? 'desk' : 'setup');
    const file = who === 'patient' ? ofOrg(s.files, body.fileId, org.id) : undefined;
    const member = who === 'staff' ? ofOrg(s.staff, body.id, org.id) : undefined;
    if (member && (member.main || (member.job === 'admin' && !post.main))) throw new CareError('main_only');
    const user = db.userById(file?.patientId ?? member!.id);
    // A card alone is not proof: the number on it has to be the account's own.
    if (!user || (file && (user.role !== 'patient' || user.phone !== file.phone))) throw new CareError('not_found');
    const check = typeof body.check === 'string' ? body.check.trim().slice(0, 80) : '';
    if (check.length < 3) throw new CareError('invalid');
    const password = newPassword();
    await db.setPassword(user.id, password, true);
    const phone = file?.phone ?? member?.phone ?? '';
    const name = member?.username ?? (s.accounts.find((x) => x.id === user.id)?.username || phone);
    const url = urlFor(member ? (member.job === 'driver' ? '/drive' : '/desk/start') : '/care/me');
    const text = resetText({ place: org.name, user: name, password, url }, sms.lang);
    audit(org.id, actor.name, 'password.reset', `${user.name}: checked by ${check}`);
    const smsId = phone ? sms.send({ orgId: org.id, to: phone, kind: 'reset', text, secret: password, by: actor.name }) : '';
    notify();
    return json(res, 200, { password, username: name, phone, url, text, smsId, view: viewFor(db.getState(), actor) });
  };

  const site = createSite({
    sql: db.sql, getState: db.getState, site: (siteUrl || 'http://localhost').replace(/\/$/, ''), root,
    audit: (...line) => { audit(...line); notify(); },
    act: (action, actor) => { db.save(applyAction(db.getState(), action as never, actor, clock())); notify(); },
    createOrg: async (actor, { plan, at, ...ask }: NewOrgAsk) => {
      const made = await makeOrg(actor, { ...ask }, { ...(plan ? { plan, modules: [] } : {}), ...at });
      const text = loginText({ place: made.name, name: made.owner, user: made.username, phone: made.phone, password: made.password, url: made.url }, sms.lang);
      return { ...made, smsId: sms.send({ orgId: made.orgId, to: made.phone, kind: 'login', text, secret: made.password, by: actor.name }) };
    },
    orgOfOwner: (phone) => { const user = db.findUser(loginKey('staff', phone)); return db.getState().staff.find((x) => x.id === user?.id && x.main && x.active)?.orgId; },
    tell: (orgId, to, about, by) => sms.send({ orgId, to, kind: 'notice', text: answerText(about, sms.lang), secret: '', by }),
  });
  /** Lists are long, so they travel packed when the browser can unpack them. */
  const bigJson = (req: IncomingMessage, res: ServerResponse, text: string, headers: Record<string, string> = { 'Cache-Control': 'no-store' }) => {
    const isPacked = /\bgzip\b/.test(headerOf(req, 'accept-encoding')) && text.length > 4096;
    return res.writeHead(200, { 'Content-Type': 'application/json', Vary: 'Accept-Encoding', ...headers, ...(isPacked ? { 'Content-Encoding': 'gzip' } : {}) }).end(isPacked ? gzipSync(text) : text);
  };
  /** Open to everybody. None of it says who is asking. */
  const publicApi = async (req: IncomingMessage, res: ServerResponse, url: URL) => {
    const route = `${req.method} ${url.pathname}`;
    if (route === 'GET /api/public/places') {
      const { version, json: text } = site.places();
      const etag = `W/"places-${version}"`;
      if (req.headers['if-none-match'] === etag) return res.writeHead(304, { ETag: etag }).end();
      return bigJson(req, res, text, { ETag: etag, 'Cache-Control': 'public, max-age=60, stale-while-revalidate=600' });
    }
    if (route === 'GET /api/public/one') return bigJson(req, res, JSON.stringify(site.one((url.searchParams.get('path') ?? '').slice(0, 200))), { 'Cache-Control': 'public, max-age=60' });
    // Another site's page may not post here on somebody's behalf.
    const isOwn = ['', 'same-origin'].includes(headerOf(req, 'sec-fetch-site'));
    if (req.method !== 'POST' || !isOwn) throw new CareError('not_found');
    if (route === 'POST /api/public/hit') {
      // Asked not to be counted: then not even a number goes up.
      if (req.headers.dnt === '1' || req.headers['sec-gpc'] === '1') return res.writeHead(204).end();
      limitHits(ipOf(req));
      const city = trustProxy ? headerOf(req, 'x-vercel-ip-city') : '';
      site.hit(await readJson(req), { ua: headerOf(req, 'user-agent'), city: URL.canParse(`http://x/${city}`) && /^(%[0-9A-F]{2}|[\w .'-]){0,60}$/i.test(city) ? decodeURIComponent(city) : '' });
      return res.writeHead(204).end();
    }
    if (route === 'POST /api/public/claim') {
      limitClaims(ipOf(req));
      return json(res, 200, site.claim(await readJson(req)));
    }
    throw new CareError('not_found');
  };

  /** The same answer whether or not the account exists, so this cannot be used
   *  to find out who has one. */
  const forgot = (res: ServerResponse, side: Role, body: Record<string, unknown>) => {
    if (!provider && !demo) throw new CareError('sms_off');
    const user = db.findUser(loginKey(side, String(body.phone ?? body.user ?? '').trim().toLowerCase()));
    const phone = user?.role !== side ? '' : PHONE.test(user.phone) ? user.phone : side === 'staff' ? user.phone.replace('staff:', '') : '';
    const to = PHONE.test(phone) ? phone : db.getState().staff.find((x) => x.id === user?.id)?.phone ?? '';
    if (user && PHONE.test(to)) {
      const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
      if (db.putOtp(user.id, code, OTP_WAIT)) sms.send({ orgId: '', to, kind: 'otp', text: otpText(code, sms.lang), secret: code, by: 'DocConnect' });
    }
    return json(res, 200, { ok: true, via: provider ? 'sms' : 'simulated' });
  };
  const forgotNew = async (req: IncomingMessage, res: ServerResponse, side: Role, body: Record<string, unknown>) => {
    const password = passwordIn(body.password);
    const user = db.findUser(loginKey(side, String(body.phone ?? body.user ?? '').trim().toLowerCase()));
    if (!user || user.role !== side || !db.takeOtp(user.id, String(body.code ?? ''), OTP_TRIES, OTP_LIFE)) throw new CareError('bad_otp');
    await db.setPassword(user.id, password, false);
    return signIn(req, res, { id: user.id, role: user.role, name: user.name });
  };
  const changePassword = async (req: IncomingMessage, res: ServerResponse, actor: Actor, body: Record<string, unknown>) => {
    const password = passwordIn(body.password);
    if (!db.userById(actor.id)) throw new CareError('forbidden');
    if (!db.mustChange(actor.id) && !(await db.isPassword(actor.id, String(body.old ?? '')))) throw new CareError('wrong_login');
    if (await db.isPassword(actor.id, password)) throw new CareError('same_password');
    await db.setPassword(actor.id, password, false);
    return signIn(req, res, actor);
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

  /** The people an alarm names get a message as well. It says "simulated"
   *  until a sender is set up, and nobody is phoned. */
  const tellContacts = (before: CareState, actor: Actor) => {
    const last = db.getState().sos[0];
    if (!last || last === before.sos[0] || last.ownerId !== actor.id) return;
    for (const { phone } of last.to) sms.send({ orgId: '', to: phone, kind: 'sos', text: last.text, secret: '', by: actor.name });
  };
  /** A link somebody was handed. It needs no account and dies on its own. */
  const sendShared = (res: ServerResponse, token: string, ip: string) => {
    limitShares(ip);
    const s = db.getState();
    const found = sharedView(s, token, Date.now());
    if (!found) throw new CareError('bad_code');
    db.save({ ...s, shares: s.shares.map((x) => (x.id === found.id ? { ...x, opened: x.opened + 1 } : x)) });
    return json(res, 200, found);
  };

  const api = async (req: IncomingMessage, res: ServerResponse, url: URL) => {
    if (url.pathname.startsWith('/api/public/')) return publicApi(req, res, url);
    if (req.method === 'GET' && url.pathname === '/api/shared') return sendShared(res, (url.searchParams.get('token') ?? '').slice(0, 60), ipOf(req));
    const side = (req.headers['x-side'] ?? url.searchParams.get('side')) as Role;
    if (!ROLES.includes(side)) throw new CareError('invalid');
    const route = `${req.method} ${url.pathname}`;
    const ip = ipOf(req);

    // A first visit is not a failure, so it is not answered like one.
    if (route === 'GET /api/view' && !tokenOf(req, side)) return json(res, 200, { error: 'signed_out' });
    if (route === 'GET /api/view') return json(res, 200, viewOf(actorOf(req, side, true)));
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
    if (route === 'GET /api/sms') {
      const actor = actorOf(req, side);
      if (side !== 'super') need(db.getState(), actor, 'setup', 'desk');
      return json(res, 200, { provider: provider ? { id: provider.id, name: provider.name, perDay: provider.perDay, perMonth: provider.perMonth } : null, used: sms.used(), lang: sms.lang, canReveal: demo && !provider });
    }
    if (route === 'GET /api/events') {
      actorOf(req, side, true);
      if (noEvents) return res.writeHead(204).end();
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write('retry: 3000\n\n');
      listeners.add(res);
      req.on('close', () => listeners.delete(res));
      return;
    }
    if (route === 'GET /api/listing') return json(res, 200, site.owner(need(db.getState(), actorOf(req, side), 'setup').org.id));
    // A page on another site cannot set this header without permission, which
    // together with SameSite cookies stops forged requests.
    if (req.method !== 'POST' || !req.headers['x-side']) throw new CareError('not_found');

    if (route === 'POST /api/demo') {
      if (!demo) throw new CareError('forbidden');
      limitActions(`demo ${ip}`);
      const { as, sample } = await readJson(req);
      if (!sample) { const person = demoActor(side, as); remember(person, ''); return signIn(req, res, person); }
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
    if (route === 'POST /api/forgot' || route === 'POST /api/forgot/new') {
      limitLogin(ip);
      return route === 'POST /api/forgot' ? forgot(res, side, body) : forgotNew(req, res, side, body);
    }
    if (route === 'POST /api/password') {
      const actor = actorOf(req, side, true);
      limitLogin(actor.id);
      return changePassword(req, res, actor, body);
    }
    // Patients may also use the short name a desk gave them.
    if (route === 'POST /api/login' && side === 'patient' && PATIENT_NAME.test(String(body.phone).trim().toLowerCase())) {
      const name = String(body.phone).trim().toLowerCase();
      limitLogin(ip);
      limitLogin(name);
      const user = await db.checkUser(name, passwordIn(body.password));
      if (!user || user.role !== 'patient') throw new CareError('wrong_login');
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
        // The right password at the wrong door: a patient must not open the admin console.
        if (user?.role !== side) throw new CareError('wrong_login');
        limitLogin.refund(ip);
        limitLogin.refund(phone);
        return signIn(req, res, user);
      }
      if (isClosed(db.getState(), 'newPatients')) throw new CareError('signup_closed');
      const user = await db.addUser(phone, password, nameIn(body.name), 'patient');
      if (!user) throw new CareError('phone_used');
      remember(user, phone, await givePatientName(user.id, user.name));
      return signIn(req, res, user);
    }
    if (route === 'POST /api/org') {
      if (side !== 'staff') throw new CareError('forbidden');
      if (isClosed(db.getState(), 'newClinics')) throw new CareError('signup_closed');
      limitLogin(ip);
      return openOrg(req, res, body);
    }
    if (route === 'POST /api/admin/org') {
      const actor = actorOf(req, side);
      if (actor.role !== 'super') throw new CareError('forbidden');
      limitActions(actor.id);
      return addOrg(res, actor, body);
    }
    if (route === 'POST /api/site') {
      const actor = actorOf(req, side);
      if (actor.role !== 'super') throw new CareError('forbidden');
      limitActions(actor.id);
      return bigJson(req, res, JSON.stringify(await site.admin(body, actor)));
    }
    if (route === 'POST /api/listing') {
      const actor = actorOf(req, side);
      limitActions(actor.id);
      return json(res, 200, site.ownerSave(need(db.getState(), actor, 'setup').org.id, body, actor.name));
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
      return json(res, 200, findByPhone(db.getState(), actor, phone, Date.now()));
    }
    if (route === 'POST /api/people') {
      const actor = actorOf(req, side);
      limitPhones(actor.id);
      if (side === 'staff') need(db.getState(), actor, 'desk'); else if (side !== 'patient') need(db.getState(), actor, 'desk');
      return json(res, 200, { found: findPeople(db.getState(), actor, String(body.q ?? '').slice(0, 60)) });
    }
    if (route === 'POST /api/patient/reset' || route === 'POST /api/staff/reset') {
      const actor = actorOf(req, side);
      limitCodes(actor.id);
      return resetFor(res, actor, body, route === 'POST /api/patient/reset' ? 'patient' : 'staff');
    }
    if (route === 'POST /api/sms/retry' || route === 'POST /api/sms/show' || route === 'POST /api/sms/test') {
      const actor = actorOf(req, side);
      limitActions(actor.id);
      if (route === 'POST /api/sms/test') {
        if (side !== 'super') throw new CareError('forbidden');
        const to = String(body.to);
        if (!PHONE.test(to)) throw new CareError('invalid');
        sms.send({ orgId: '', to, kind: 'test', text: sms.lang === 'bn' ? 'ডককানেক্ট থেকে পরীক্ষামূলক বার্তা।' : 'A test message from DocConnect.', secret: '', by: actor.name });
        return json(res, 200, { view: viewFor(db.getState(), actor) });
      }
      const row = viewFor(db.getState(), actor).sms.find((x) => x.id === body.id);
      if (!row) throw new CareError('not_found');
      // Only in a demo with no service: the message never left, so somebody
      // has to be able to read what it would have said.
      if (route === 'POST /api/sms/show') { const text = demo && !provider ? sms.reveal(row.id) : undefined; if (!text) throw new CareError('not_found'); return json(res, 200, { text }); }
      if (row.status !== 'failed' || !sms.retry(row.id)) throw new CareError('not_found');
      return json(res, 200, { view: viewFor(db.getState(), actor) });
    }
    if (route === 'POST /api/act') {
      const actor = actorOf(req, side);
      limitActions(actor.id);
      if (CODE_ACTIONS.includes(String(body.type))) limitCodes(actor.id);
      const before = db.getState();
      let after: CareState;
      try { after = applyAction(before, body as never, actor, clock()); } catch (e) {
        // A field that is missing or of the wrong shape. Nothing was saved.
        if (!(e instanceof TypeError)) throw e;
        console.error('Action refused:', String(body.type).slice(0, 40), e.message);
        throw new CareError('invalid');
      }
      db.save(after);
      tellContacts(before, actor);
      notify();
      return json(res, 200, viewFor(db.getState(), actor));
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
      const path = decodeURIComponent(url.pathname);
      const text = site.file(path);
      if (text) return res.writeHead(200, { 'Content-Type': text.type, 'Cache-Control': 'public, max-age=300', ...(path.endsWith('.md') ? { 'X-Robots-Tag': 'noindex' } : {}) }).end(text.text);
      const page = /\.[a-z0-9]{1,12}$/i.test(path) && !/^\/(place|doctor|places)\//.test(path) ? undefined : site.page(path);
      if (page && 'goTo' in page) return res.writeHead(301, { Location: encodeURI(page.goTo) + url.search }).end();
      if (page) return res.writeHead(page.status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ...(page.isPrivate ? { 'X-Robots-Tag': 'noindex' } : {}) }).end(page.html);
      return serveStatic(root, path, res);
    };
    work().catch((e: unknown) => {
      if (res.headersSent) return res.end();
      if (e instanceof CareError) return json(res, STATUS[e.code] ?? 400, { error: e.code });
      if (e instanceof URIError) return json(res, 400, { error: 'invalid' });
      console.error('Request failed:', e instanceof Error ? e.message : 'unknown error');
      return json(res, 500, { error: 'busy' });
    });
  });

  const tick = setInterval(() => {
    // Nobody watching means nothing needs to move.
    if (!listeners.size) return;
    if (demo) { db.save(demoTick(db.getState(), Date.now())); notify(); } else for (const res of listeners) res.write(': still here\n\n');
  }, TICK_MS);
  tick.unref();
  server.on('close', () => clearInterval(tick));
  return Object.assign(server, { site, smsDesk: sms });
};
