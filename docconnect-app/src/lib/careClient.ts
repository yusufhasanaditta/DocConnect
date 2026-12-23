import { addSampleHistory, demoPerson, demoTick, freshen, seedState, upgrade } from './careDemo.ts';
import { CareError, applyAction, viewFor } from './careEngine.ts';
import type { Job } from './clinicTypes.ts';
import type { CareAction, CareErrorCode, CareState, CareView, Role } from './careTypes.ts';

/** Two ways to run the same rules: against the server, or, when there is
 *  none (the static demo site), inside this browser with sample data. */
export type AuthPath = 'login' | 'signup' | 'logout' | 'demo' | 'org';
export interface NewStaff { name: string; job: Job; phone: string }
export interface CareConnection {
  mode: 'server' | 'local';
  view: CareView | null;
  act: (action: CareAction) => Promise<CareView>;
  auth: (path: AuthPath, body?: object) => Promise<CareView | null>;
  /** Adds a member of staff and returns their first password. Empty when there
   *  is no server to sign in to. */
  addStaff: (body: NewStaff) => Promise<string>;
  close: () => void;
}

const newId = () => crypto.randomUUID();

/* In the browser ----------------------------------------------------------- */
const KEY = 'docconnect.care.v1';
const TICK_MS = 6_000;

/** Private health records. They pass between open tabs but are never written
 *  to disk, so closing the last tab clears them. */
const PRIVATE = ['messages', 'persons', 'files', 'rxs', 'labs', 'bills', 'orders', 'trips', 'stays', 'doses', 'doseTimes', 'donors', 'bloodAsks', 'audit'] as const satisfies (keyof CareState)[];

const readLocal = (): CareState => {
  const now = Date.now();
  const seed = seedState(now);
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<CareState> | null;
    for (const key of PRIVATE) if (stored) Object.assign(stored, { [key]: seed[key] });
    const sound = stored && Object.entries(seed).every(([k, v]) => {
      const own = stored[k as keyof CareState];
      return Array.isArray(v) ? Array.isArray(own) : typeof own === typeof v && own !== null;
    });
    return sound ? upgrade(freshen({ ...(stored as CareState), presence: { ...seed.presence, ...stored.presence }, beds: { ...seed.beds, ...stored.beds } }, now)) : seed;
  } catch {
    return seed;
  }
};

const connectLocal = (side: Role, onView: (v: CareView) => void): CareConnection => {
  let me = demoPerson(side);
  const channel = new BroadcastChannel(KEY);
  let state = readLocal();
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
  channel.onmessage = (e: MessageEvent<CareState | 'hello'>) => {
    if (e.data === 'hello') { if (changed) channel.postMessage(state); return; }
    state = e.data;
    changed = true;
    onView(viewFor(state, me));
  };
  channel.postMessage('hello');

  // One tab moves the sample people, or two tabs would overwrite each other.
  // When it closes, the next tab waiting for the lock takes over.
  const done = new AbortController();
  navigator.locks?.request(KEY, { signal: done.signal }, () => new Promise<void>((release) => {
    const tick = window.setInterval(() => publish(demoTick(state, Date.now(), newId)), TICK_MS);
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
      if (path !== 'demo') throw new CareError('offline');
      if ('sample' in body) publish(addSampleHistory(state, me, Date.now(), newId));
      else { me = demoPerson(side, 'as' in body ? body.as : undefined); onView(viewFor(state, me)); }
      return viewFor(state, me);
    },
    addStaff: async ({ name, job }) => {
      publish(applyAction(state, { type: 'staff.add', name, job }, me, { now: Date.now(), id: newId }));
      return '';
    },
    close: () => { done.abort(); channel.close(); },
  };
};

/* Against the server -------------------------------------------------------- */
const call = async (side: Role, method: 'GET' | 'POST', path: string, body?: object): Promise<unknown> => {
  let res: Response;
  try {
    res = await fetch(`/api/${path}`, { method, headers: { 'X-Side': side }, body: body && JSON.stringify(body) });
  } catch {
    throw new CareError('offline');
  }
  // A static host answers every path with a page; that is not our API.
  if (!res.headers.get('content-type')?.includes('application/json')) throw new CareError('offline');
  const data = (await res.json()) as { error?: CareErrorCode };
  if (!res.ok) throw new CareError(data.error ?? 'offline');
  return data;
};

const connectServer = (side: Role, first: CareView | null, onView: (v: CareView | null) => void): CareConnection => {
  let events: EventSource | undefined;
  const refresh = () => {
    call(side, 'GET', 'view').then((v) => onView(v as CareView)).catch((e: CareError) => {
      if (e.code === 'signed_out') { events?.close(); onView(null); }
    });
  };
  const listen = () => {
    events?.close();
    events = new EventSource(`/api/events?side=${side}`);
    events.onmessage = refresh;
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
      if (data.view) listen(); else events?.close();
      return data.view ?? null;
    },
    addStaff: async (body) => {
      const data = (await call(side, 'POST', 'staff', body)) as { password: string; view: CareView };
      onView(data.view);
      return data.password;
    },
    close: () => events?.close(),
  };
};

/** Finds out what is there, signing in to the sample account when allowed. */
export const connect = async (side: Role, onView: (v: CareView | null) => void): Promise<CareConnection> => {
  try {
    return connectServer(side, (await call(side, 'GET', 'view')) as CareView, onView);
  } catch (e) {
    if ((e as CareError).code !== 'signed_out') return connectLocal(side, onView);
  }
  try {
    const { view } = (await call(side, 'POST', 'demo', {})) as { view: CareView };
    return connectServer(side, view, onView);
  } catch {
    return connectServer(side, null, onView);
  }
};
