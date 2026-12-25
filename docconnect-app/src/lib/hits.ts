import { plusDays } from './careSlots.ts';

/** What a browser may tell the counter, and nothing more. There is no visitor
 *  number in it: `tab` is made up for one open tab, forgotten when it is closed,
 *  and forgotten by the server within minutes. */
export type Hit = { tab: string } & (
  | { e: 'ping' }
  | { e: 'view'; page: string; ref: string; isStart: boolean; /** Days since this browser was last here; -1 for never. Sent once a day. */ gap?: number }
  | { e: 'get'; key: 'android' | 'ios' | 'web'; page: string; version: string }
  | { e: 'installed' }
  | { e: 'doctor' | 'place' | 'specialty' | 'map'; key: string }
);

export const MAX_GAP = 400;
/** Pages by what they are, so an address with an id in it is never stored. */
const PAGES: [RegExp, string, string][] = [
  [/^\/$/, '/', 'Home'], [/^\/nearby/, '/nearby', 'Find care on the map'], [/^\/places$/, '/places', 'All districts'], [/^\/places\//, '/places/…', 'A district'], [/^\/place\//, '/place/…', 'A hospital or clinic'], [/^\/doctor\//, '/doctor/…', 'A doctor in the directory'], [/^\/download/, '/download', 'Get the app'], [/^\/faq/, '/faq', 'Questions'], [/^\/claim/, '/claim', 'Claim or apply'],
  [/^\/care\/(emergency|ambulance)/, '/care/emergency', 'Patient app: emergency'], [/^\/care\/(search|places|doctor|hospital|symptoms)/, '/care/search', 'Patient app: search'], [/^\/care\/(book|call|visits)/, '/care/visits', 'Patient app: visits'], [/^\/care/, '/care', 'Patient app'],
  [/^\/auth/, '/auth', 'Sign in and sign up'], [/^\/app/, '/app', 'Doctor app'], [/^\/desk/, '/desk', 'Clinic desk'], [/^\/hospital/, '/hospital', 'Hiring'], [/^\/drive/, '/drive', 'Ambulance driver'], [/^\/verify/, '/verify', 'Doctor check'],
];
/** Empty for the admin console and for links that hold a secret. */
export const pageOf = (path: string) => PAGES.find(([re]) => re.test(path))?.[1] ?? '';
export const pageName = (page: string) => PAGES.find(([, p]) => p === page)?.[2] ?? page;

const KEY = /^[a-z0-9-]{1,100}$/;
export const cleanHit = (b: Record<string, unknown>): Hit | undefined => {
  const tab = String(b.tab);
  if (!/^[a-z0-9]{8,24}$/.test(tab)) return undefined;
  const page = pageOf(String(b.page ?? ''));
  switch (b.e) {
    case 'ping': case 'installed': return { e: b.e, tab };
    case 'view': {
      if (!page) return undefined;
      const ref = String(b.ref ?? '').toLowerCase().replace(/^www\./, '');
      const gap = Number.isInteger(b.gap) ? Math.max(-1, Math.min(MAX_GAP, b.gap as number)) : undefined;
      return { e: 'view', tab, page, ref: /^[a-z0-9.-]{3,60}$/.test(ref) ? ref : '', isStart: b.isStart === true, ...(gap === undefined || gap === 0 ? {} : { gap }) };
    }
    case 'get': return b.key === 'android' || b.key === 'ios' || b.key === 'web' ? { e: 'get', tab, key: b.key, page: page || '/', version: /^[\w.-]{1,20}$/.test(String(b.version)) ? String(b.version) : 'unknown' } : undefined;
    case 'doctor': case 'place': case 'specialty': return KEY.test(String(b.key)) ? { e: b.e, tab, key: String(b.key) } : undefined;
    case 'map': return { e: 'map', tab, key: 'all' };
    default: return undefined;
  }
};

/** Whether somebody who came on `day`, `gap` days after their last visit, had
 *  already been counted since `from`. This is how different people are told
 *  apart from repeat visits without knowing who anybody is. */
export const seenIn = (day: string, gap: number, from: string) => gap >= 0 && gap < MAX_GAP && plusDays(day, -gap) >= from;
