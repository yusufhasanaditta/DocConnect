import { version } from '../../package.json';
import { dhakaDate } from './careSlots.ts';
import { pageOf } from './hits.ts';

/** Tells our own server that a page was opened, and nothing about who opened
 *  it. There is no cookie and no visitor number: the phone keeps the day it was
 *  last here, and the open tab a passing number that goes when it is closed or
 *  left alone for half an hour. Nothing is sent to anybody else, and
 *  nothing at all when the browser asks not to be tracked. */
type Said = { e: 'ping' | 'installed' | 'map' } | { e: 'view'; page: string; ref: string; isStart: boolean; gap?: number } | { e: 'get'; key: 'android' | 'ios' | 'web'; page: string; version: string } | { e: 'doctor' | 'place' | 'specialty'; key: string };

const LAST_KEY = 'docconnect.lastday';
const PING_MS = 90_000;
const TAB_KEY = 'docconnect.tab';
const VISIT_MS = 30 * 60_000;
const asks = navigator as Navigator & { globalPrivacyControl?: boolean };
const isQuiet = import.meta.env.DEV || asks.doNotTrack === '1' || asks.globalPrivacyControl === true || navigator.webdriver;
const newTab = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('');
/** The visit this page load belongs to, so that a reload is not a new one. */
const openVisit = (): { tab: string; isStart: boolean } => {
  if (isQuiet) return { tab: '', isStart: true };
  try {
    const [tab, at] = (sessionStorage.getItem(TAB_KEY) ?? '').split(' ');
    if (/^[0-9a-z]{12}$/.test(tab) && Date.now() - Number(at) < VISIT_MS) return { tab, isStart: false };
  } catch { /* Storage is closed: every load is its own visit. */ }
  return { tab: newTab(), isStart: true };
};
const visit = openVisit();
const { tab } = visit;
const keepVisit = () => { try { sessionStorage.setItem(TAB_KEY, `${tab} ${Date.now()}`); } catch { /* Same as above. */ } };
/** A static host has nobody to tell, so the first refusal is the last try. */
let isOff = isQuiet;
let isLoaded = false;

export const track = (said: Said) => {
  if (isOff) return;
  keepVisit();
  fetch('/api/public/hit', { method: 'POST', keepalive: true, body: JSON.stringify({ ...said, tab }) }).then((r) => { if (r.status === 404 || r.status === 405) isOff = true; }, () => undefined);
};
/** Days since this browser was last here: -1 the first time, and nothing when
 *  it has already been counted today. */
const gapToday = () => {
  try {
    const today = dhakaDate(Date.now());
    const last = localStorage.getItem(LAST_KEY);
    if (last === today) return undefined;
    localStorage.setItem(LAST_KEY, today);
    return last ? Math.max(1, Math.round((Date.parse(today) - Date.parse(last)) / 86_400_000)) : -1;
  } catch { return undefined; }
};
const refOf = () => { try { const { host } = new URL(document.referrer); return host === location.host ? '' : host; } catch { return ''; } };

let last = '';
export const trackView = (path: string) => {
  const page = pageOf(path);
  // The admin console and links that hold a secret are never counted.
  if (isOff || !page || path === last) return;
  last = path;
  const isFirst = !isLoaded;
  const isStart = isFirst && visit.isStart;
  isLoaded = true;
  track({ e: 'view', page: path, ref: isStart ? refOf() : '', isStart, gap: isStart ? gapToday() : undefined });
  if (isFirst) window.setInterval(() => { if (document.visibilityState === 'visible') track({ e: 'ping' }); }, PING_MS);
};
export const trackGet = (key: 'android' | 'ios' | 'web') => track({ e: 'get', key, page: location.pathname, version });
