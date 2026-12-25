import { addSampleHistory, demoPerson, demoTick, freshen, seedState, upgrade } from './careDemo.ts';
import { CareError, applyAction, approvedMeds, viewFor as viewOf } from './careEngine.ts';
import { addPatient, addUpload, findByPhone, staffByName, type FoundPatient, type NewPatient } from './accounts.ts';
import { JOBS } from '../data/plans.ts';
import { registerDrugs } from '../data/drugs.ts';
import { registerTests } from '../data/labTests.ts';
import { newOrg } from './clinicEngine.ts';
import { isClosed } from './platformView.ts';
import { accountOf, findPeople } from './linkRules.ts';
import type { Job, OrgKind } from './clinicTypes.ts';
import type { CareAction, CareErrorCode, CareState, CareView, Role } from './careTypes.ts';

/** Two ways to run the same rules: against the server, or, when there is
 *  none (the static demo site), inside this browser with sample data. */
export type AuthPath = 'login' | 'signup' | 'logout' | 'demo' | 'org' | 'password' | 'forgot/new';
export type AskPath = 'people' | 'forgot' | 'patient/reset' | 'staff/reset' | 'sms/retry' | 'sms/show' | 'sms/test' | 'sms' | 'admin/org' | 'site' | 'listing';
export interface NewStaff { name: string; job: Job; username: string; password?: string; phone?: string }
/** A first or reset password, shown once, with the message that carries it. */
export interface GivenLogin { password: string; username?: string; phone?: string; url?: string; text?: string; smsId?: string }
export interface SmsInfo { provider: { id: string; name: string; perDay: number; perMonth: number } | null; used: { day: number; month: number }; lang: 'bn' | 'en'; canReveal: boolean }
export interface CareConnection {
  mode: 'server' | 'local';
  view: CareView | null;
  act: (action: CareAction) => Promise<CareView>;
  auth: (path: AuthPath, body?: object) => Promise<CareView | null>;
  /** Adds a member of staff and returns their first password. Empty when there
   *  is no server to sign in to. */
  addStaff: (body: NewStaff) => Promise<GivenLogin>;
  /** Opens a card, and a patient account when the number has none yet. */
  addPatient: (body: NewPatient) => Promise<GivenLogin & { fileId: string }>;
  /** Anything only the server can answer: searches, resets, messages. */
  ask: <T>(path: AskPath, body?: object) => Promise<T>;
  /** Today's serials and cards that belong to a mobile number. */
  findPhone: (phone: string) => Promise<FoundPatient>;
  /** Stores a picture or PDF and returns its id. */
  upload: (file: Blob, name: string) => Promise<string>;
  /** An address that opens a stored file, or undefined once it is gone. */
  fileUrl: (id: string) => Promise<string | undefined>;
  close: () => void;
}

const newId = () => crypto.randomUUID();

/** The medicines named in what a person can see, so every screen can show them
 *  without the big list. */
const learn = (v: CareView): CareView => {
  registerDrugs([...v.rxs.flatMap((r) => r.items.map((i) => i.med)), ...v.stock.map((x) => x.med), ...v.stays.flatMap((x) => x.chart.map((l) => l.med)), ...v.pins.map((x) => x.med), ...v.rxKits.flatMap((k) => k.items.map((i) => i.med))]);
  registerDrugs(approvedMeds(v), true);
  registerTests(v.labMenu);
  return v;
};

/* In the browser ----------------------------------------------------------- */
const KEY = 'docconnect.care.v2';
const TICK_MS = 6_000;

/** Private health records. They pass between open tabs but are never written
 *  to disk, so closing the last tab clears them. */
const PRIVATE = ['messages', 'persons', 'files', 'rxs', 'labs', 'bills', 'orders', 'trips', 'stays', 'doses', 'doseTimes', 'donors', 'bloodAsks', 'audit', 'given', 'wardNotes', 'expenses', 'doseShifts', 'papers', 'notes', 'sos', 'uploads', 'accounts', 'sms', 'links', 'vitalLogs', 'purchases', 'holds', 'pastStays', 'workers', 'closings', 'tokens', 'drafts', 'safetyPlans', 'vaccines', 'questions', 'shares', 'jobs', 'applies'] as const satisfies (keyof CareState)[];

const readLocal = (): CareState => {
  const now = Date.now();
  const seed = seedState(now);
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<CareState> | null;
    for (const key of PRIVATE) if (stored) Object.assign(stored, { [key]: seed[key] });
    // Added later: an older copy simply has none yet.
    if (stored) stored.adminMarks ??= [];
    const sound = stored && Object.entries(seed).every(([k, v]) => {
      const own = stored[k as keyof CareState];
      return Array.isArray(v) ? Array.isArray(own) : typeof own === typeof v && own !== null;
    });
    return sound ? upgrade(freshen({ ...(stored as CareState), presence: { ...seed.presence, ...stored.presence }, beds: { ...seed.beds, ...stored.beds } }, now)) : seed;
  } catch {
    return seed;
  }
};

/** Which sample job this tab is trying, so a refresh does not swap it for the
 *  admin's. Only a staff id is kept, and only until the tab closes. */
const JOB_KEY = 'docconnect.sample.job';
const savedJob = (state: CareState) => {
  try {
    const found = state.staff.find((x) => x.active && x.id === sessionStorage.getItem(JOB_KEY));
    return found && { id: found.id, role: 'staff' as const, name: found.name };
  } catch { return undefined; }
};
const saveJob = (id: string) => { try { sessionStorage.setItem(JOB_KEY, id); } catch { /* Storage blocked: lasts until a refresh. */ } };

const viewFor = (state: CareState, me: Parameters<typeof viewOf>[1]) => learn(viewOf(state, me));

const connectLocal = (side: Role, onView: (v: CareView) => void): CareConnection => {
  const channel = new BroadcastChannel(KEY);
  let state = readLocal();
  let me = (side === 'staff' && savedJob(state)) || demoPerson(side);
  const become = (next: typeof me) => { me = next; if (side === 'staff') saveJob(me.id); };
  if (side === 'patient' && !state.accounts.some((x) => x.id === me.id)) state = { ...state, accounts: [...state.accounts, accountOf(me, '', Date.now())] };
  /** Nothing worth telling a new tab until something has happened here. */
  let changed = false;

  const publish = (next: CareState) => {
    state = next;
    changed = true;
    const { ...open } = next as Partial<CareState>;
    for (const key of PRIVATE) delete open[key];
    try { localStorage.setItem(KEY, JSON.stringify(open)); } catch { /* keep going in memory */ }
    channel.postMessage(next);
    onView(viewFor(state, me));
  };
  /** Bytes stay in memory, shared with other open tabs and gone after. */
  const blobs = new Map<string, Blob>();
  const urls = new Map<string, string>();
  channel.onmessage = (e: MessageEvent<CareState | 'hello' | { blob: Blob; id: string }>) => {
    if (e.data === 'hello') { if (changed) channel.postMessage(state); for (const [id, blob] of blobs) channel.postMessage({ id, blob }); return; }
    if ('blob' in e.data) { blobs.set(e.data.id, e.data.blob); return; }
    state = e.data;
    changed = true;
    onView(viewFor(state, me));
  };
  channel.postMessage('hello');

  // One tab moves the sample people, or two tabs would overwrite each other.
  // When it closes, the next tab waiting for the lock takes over.
  const done = new AbortController();
  navigator.locks?.request(KEY, { signal: done.signal }, () => new Promise<void>((release) => {
    const tick = window.setInterval(() => publish(demoTick(state, Date.now())), TICK_MS);
    done.signal.addEventListener('abort', () => { window.clearInterval(tick); release(); });
  })).catch(() => { /* Closed while still waiting. */ });

  return {
    mode: 'local',
    view: viewFor(state, me),
    act: async (action) => {
      publish(applyAction(state, action, me, { now: Date.now(), id: newId }));
      return viewFor(state, me);
    },
    auth: async (path, body = {}) => {
      // No server means no real accounts. A sample sign-in name still works, so
      // each job can be tried the way its owner would sign in.
      const sample = path === 'login' && 'user' in body ? staffByName(state, String(body.user)) ?? state.staff.find((x) => x.active && x.username === String(body.user).trim().toLowerCase()) : undefined;
      if (sample) { become({ id: sample.id, role: 'staff', name: sample.name }); onView(viewFor(state, me)); return viewFor(state, me); }
      if (path === 'login' && 'user' in body) throw new CareError('wrong_login');
      if (path === 'org' && side === 'staff') {
        if (isClosed(state, 'newClinics')) throw new CareError('signup_closed');
        const clock = { now: Date.now(), id: newId };
        const f = body as Record<string, unknown>;
        const org = newOrg(clock, state, { name: f.name, kind: f.kind as OrgKind, area: f.area, regNo: f.regNo, modules: f.modules });
        const id = newId();
        const name = String(f.owner).trim().slice(0, 60);
        become({ id, role: 'staff', name });
        publish({ ...state, orgs: [...state.orgs, org], staff: [...state.staff, { id, orgId: org.id, name, job: 'admin', areas: JOBS.admin.areas, active: true, main: true, username: `admin@${org.domain}` }] });
        return viewFor(state, me);
      }
      if (path === 'logout') { become(demoPerson(side)); onView(viewFor(state, me)); return viewFor(state, me); }
      if (path !== 'demo') throw new CareError('offline');
      if ('sample' in body) publish(addSampleHistory(state, me, Date.now(), newId));
      else { become(demoPerson(side, 'as' in body ? body.as : undefined)); onView(viewFor(state, me)); }
      return viewFor(state, me);
    },
    addStaff: async ({ name, job, username, phone }) => {
      publish(applyAction(state, { type: 'staff.add', name, job, username, phone }, me, { now: Date.now(), id: newId }));
      return { password: '' };
    },
    addPatient: async (body) => {
      const { state: next, fileId } = addPatient(state, body, me, { now: Date.now(), id: newId });
      publish(next);
      return { fileId, password: '' };
    },
    findPhone: async (phone) => findByPhone(state, me, phone, Date.now()),
    ask: async <T,>(path: AskPath, body: object = {}) => {
      if (path === 'people' && 'q' in body) return { found: findPeople(state, me, String(body.q)) } as T;
      if (path === 'admin/org' && me.role === 'super') {
        const f = body as Record<string, unknown>;
        const org = { ...newOrg({ now: Date.now(), id: newId }, state, { name: f.name, kind: f.kind as OrgKind, area: f.area, regNo: f.regNo, modules: f.modules }), state: 'active' as const };
        const username = `admin@${org.domain}`;
        const log = { id: newId(), orgId: org.id, who: me.name, what: 'admin.newOrg', about: `${org.name} added by DocConnect`, at: Date.now() };
        publish({ ...state, orgs: [...state.orgs, org], audit: [log, ...state.audit], staff: [...state.staff, { id: newId(), orgId: org.id, name: String(f.owner).trim().slice(0, 60), job: 'admin', areas: JOBS.admin.areas, active: true, main: true, username }] });
        return { password: '', username } as T;
      }
      throw new CareError('offline');
    },
    upload: async (blob, name) => {
      const { state: next, id } = addUpload(state, me, { name, mime: blob.type, size: blob.size }, { now: Date.now(), id: newId });
      blobs.set(id, blob);
      channel.postMessage({ id, blob });
      publish(next);
      return id;
    },
    fileUrl: async (id) => {
      const blob = blobs.get(id);
      if (blob && !urls.has(id)) urls.set(id, URL.createObjectURL(blob));
      return urls.get(id);
    },
    close: () => { done.abort(); channel.close(); urls.forEach((u) => URL.revokeObjectURL(u)); },
  };
};

/* Against the server -------------------------------------------------------- */
const call = async (side: Role, method: 'GET' | 'POST', path: string, body?: object): Promise<unknown> => {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, { method, headers: { 'X-Side': side }, body: body instanceof Blob ? body : body && JSON.stringify(body) });
  } catch {
    throw new CareError('offline');
  }
  // A static host answers every path with a page; that is not our API.
  if (!res.headers.get('content-type')?.includes('application/json')) throw new CareError('offline');
  const data = (await res.json()) as { error?: CareErrorCode };
  if (!res.ok || data.error) throw new CareError(data.error ?? 'offline');
  return data;
};

const POLL_MS = 20_000;
const connectServer = (side: Role, first: CareView | null, show: (v: CareView | null) => void): CareConnection => {
  const onView = (v: CareView | null) => show(v && learn(v));
  if (first) learn(first);
  let events: EventSource | undefined;
  let poll: number | undefined;
  const refresh = () => {
    call(side, 'GET', 'view').then((v) => onView(v as CareView)).catch((e: CareError) => {
      if (e.code === 'signed_out') { stop(); onView(null); }
    });
  };
  const stop = () => { events?.close(); window.clearInterval(poll); };
  const listen = () => {
    stop();
    events = new EventSource(`/api/events?side=${side}`);
    events.onmessage = refresh;
    // A host that cannot hold a line open says so by closing it. Then this page
    // asks by itself while somebody is looking.
    events.onerror = () => { if (events?.readyState === EventSource.CLOSED) { window.clearInterval(poll); poll = window.setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, POLL_MS); } };
  };
  if (first) listen();

  return {
    mode: 'server',
    view: first,
    act: async (action) => {
      const view = (await call(side, 'POST', 'act', action)) as CareView;
      onView(view);
      return view;
    },
    auth: async (path, body = {}) => {
      const data = (await call(side, 'POST', path, body)) as { view?: CareView };
      onView(data.view ?? null);
      if (data.view) listen(); else stop();
      return data.view ?? null;
    },
    addStaff: async (body) => {
      const data = (await call(side, 'POST', 'staff', body)) as GivenLogin & { view: CareView };
      onView(data.view);
      return data;
    },
    addPatient: async (body) => {
      const data = (await call(side, 'POST', 'patient', body)) as GivenLogin & { fileId: string; view: CareView };
      onView(data.view);
      return data;
    },
    ask: async <T,>(path: AskPath, body?: object) => {
      const data = (await call(side, body ? 'POST' : 'GET', path, body)) as T & { view?: CareView };
      if (data.view) onView(data.view);
      return data;
    },
    findPhone: async (phone) => (await call(side, 'POST', 'phone', { phone })) as FoundPatient,
    upload: async (blob, name) => {
      const data = (await call(side, 'POST', `file?name=${encodeURIComponent(name)}`, blob)) as { id: string; view: CareView };
      onView(data.view);
      return data.id;
    },
    fileUrl: async (id) => `/api/file?side=${side}&id=${encodeURIComponent(id)}`,
    close: stop,
  };
};

/** Finds out what is there, signing in to the sample account when allowed. */
export const connect = async (side: Role, onView: (v: CareView | null) => void): Promise<CareConnection> => {
  try {
    return connectServer(side, (await call(side, 'GET', 'view')) as CareView, onView);
  } catch (e) {
    // A real server that is having trouble must never be replaced by samples.
    if ((e as CareError).code === 'busy') return connectServer(side, null, onView);
    if ((e as CareError).code !== 'signed_out') return connectLocal(side, onView);
  }
  try {
    const { view } = (await call(side, 'POST', 'demo', {})) as { view: CareView };
    return connectServer(side, view, onView);
  } catch {
    return connectServer(side, null, onView);
  }
};
