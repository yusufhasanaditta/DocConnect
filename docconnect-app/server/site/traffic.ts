import type { DatabaseSync } from 'node:sqlite';
import { dhakaDate, plusDays } from '../../src/lib/careSlots.ts';
import type { CareState } from '../../src/lib/careTypes.ts';
import { fieldName, type DirectoryDoctor, type Listing } from '../../src/lib/directory.ts';
import { cleanHit, pageName, seenIn, type Hit } from '../../src/lib/hits.ts';
import type { Count, TrafficDay, TrafficReport, Window } from '../../src/lib/siteTypes.ts';

/** Counts what happens on the public site. Only totals per day are kept:
 *  nothing here can say who somebody was, or join two visits together. */

const LIVE_MS = 3 * 60_000;
/** One day and kind holds this many names at most; the rest are "other". */
const MAX_KEYS = 400;
const MAX_DAYS = 400;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|node-fetch|axios/i;

const deviceOf = (ua: string) => (/ipad|tablet|android(?!.*mobile)/i.test(ua) ? 'tablet' : /mobi|iphone|android/i.test(ua) ? 'phone' : 'computer');
const browserOf = (ua: string) => (/edg\//i.test(ua) ? 'Edge' : /opr\/|opera/i.test(ua) ? 'Opera' : /samsungbrowser/i.test(ua) ? 'Samsung Internet' : /ucbrowser/i.test(ua) ? 'UC Browser' : /fban|fbav/i.test(ua) ? 'Facebook app' : /firefox|fxios/i.test(ua) ? 'Firefox' : /chrome|crios/i.test(ua) ? 'Chrome' : /safari/i.test(ua) ? 'Safari' : 'Other');
export const isBot = (ua: string) => !ua || BOT.test(ua);

interface HitRow { day: string; kind: string; key: string; n: number }
const total = (list: HitRow[], kind: string, key?: string) => list.reduce((t, r) => (r.kind === kind && (key === undefined || r.key === key) ? t + r.n : t), 0);
const isReal = (id: string) => !id.startsWith('seed-') && !id.startsWith('guest-');
const perDay = (times: number[]) => { const m = new Map<string, number>(); for (const at of times) { const d = dhakaDate(at); m.set(d, (m.get(d) ?? 0) + 1); } return m; };

/** When people made an account: patients, and owners who opened a clinic. */
export const signupTimes = (s: CareState) => [...s.accounts.filter((a) => isReal(a.id)).map((a) => a.at), ...s.staff.filter((x) => x.main && isReal(x.id)).flatMap((x) => s.orgs.find((o) => o.id === x.orgId)?.since ?? [])];

export const createTraffic = (sql: DatabaseSync) => {
  const add = (day: string, kind: string, key: string) => {
    const known = sql.prepare('SELECT 1 FROM hits WHERE day = ? AND kind = ? AND key = ?').get(day, kind, key);
    const isFull = !known && (sql.prepare('SELECT COUNT(*) AS c FROM hits WHERE day = ? AND kind = ?').get(day, kind) as { c: number }).c >= MAX_KEYS;
    sql.prepare('INSERT INTO hits (day, kind, key, n) VALUES (?, ?, ?, 1) ON CONFLICT (day, kind, key) DO UPDATE SET n = n + 1').run(day, kind, isFull ? 'other' : key);
  };
  const record = (body: Record<string, unknown>, from: { ua: string; city: string }, now: number) => {
    const hit: Hit | undefined = cleanHit(body);
    if (!hit || isBot(from.ua)) return;
    const day = dhakaDate(now);
    sql.prepare('INSERT INTO live (tab, at) VALUES (?, ?) ON CONFLICT (tab) DO UPDATE SET at = excluded.at').run(hit.tab, now);
    sql.prepare('DELETE FROM live WHERE at < ?').run(now - LIVE_MS);
    if (hit.e === 'ping') return;
    if (hit.e === 'view') {
      add(day, 'page', hit.page);
      if (hit.isStart) {
        add(day, 'visit', 'all');
        add(day, 'source', hit.ref || 'direct');
        add(day, 'device', deviceOf(from.ua));
        add(day, 'browser', browserOf(from.ua));
        if (from.city) add(day, 'city', from.city);
      }
      // Sent once a day by each browser: how many days since it was last here.
      if (hit.gap !== undefined) add(day, 'gap', String(hit.gap));
      return;
    }
    if (hit.e === 'get') { add(day, 'get', hit.key); add(day, 'getFrom', hit.page); add(day, 'version', hit.version); return; }
    if (hit.e === 'installed') { add(day, 'installed', 'all'); return; }
    add(day, hit.e, hit.key);
  };

  const report = (from: string, to: string, now: number, s: CareState, names: { listings: Listing[]; doctors: DirectoryDoctor[] }): TrafficReport => {
    const today = dhakaDate(now);
    const rows = sql.prepare('SELECT day, kind, key, n FROM hits').all() as unknown as HitRow[];
    const inside = (a: string, b: string) => rows.filter((r) => r.day >= a && r.day <= b);
    const windowOf = (a: string, b: string): Window => {
      const list = inside(a, b);
      return { visits: total(list, 'visit'), visitors: list.reduce((t, r) => (r.kind === 'gap' && !seenIn(r.day, Number(r.key), a) ? t + r.n : t), 0), fresh: total(list, 'gap', '-1') };
    };
    const range = inside(from, to);
    const byDay = Map.groupBy(range, (r) => r.day);
    const top = (kind: string, nameOf: (key: string) => string = (k) => k, max = 12): Count[] => {
      const sums = new Map<string, number>();
      for (const r of range) if (r.kind === kind) sums.set(r.key, (sums.get(r.key) ?? 0) + r.n);
      return [...sums].map(([key, n]) => ({ key, name: nameOf(key), n })).sort((a, b) => b.n - a.n).slice(0, max);
    };
    const signups = perDay(signupTimes(s));
    const booked = perDay(s.visits.map((v) => v.createdAt));
    const urgent = perDay([...s.trips, ...s.sos].map((x) => x.at));
    const days: TrafficDay[] = [];
    for (let day = from; day <= to && days.length < MAX_DAYS; day = plusDays(day, 1)) {
      const list = byDay.get(day) ?? [];
      days.push({
        day, visits: total(list, 'visit'), visitors: total(list, 'gap'), fresh: total(list, 'gap', '-1'), views: total(list, 'page'), android: total(list, 'get', 'android'), ios: total(list, 'get', 'ios'), web: total(list, 'get', 'web'), installs: total(list, 'installed'),
        signups: signups.get(day) ?? 0, appointments: booked.get(day) ?? 0, searches: total(list, 'doctor') + total(list, 'place') + total(list, 'specialty'), mapSearches: total(list, 'map'), emergencies: urgent.get(day) ?? 0,
      });
    }
    const nameOf = (list: { slug: string; name: string }[]) => (key: string) => list.find((x) => x.slug === key)?.name ?? key;
    return {
      from, to, since: rows.reduce((a, r) => (!a || r.day < a ? r.day : a), ''), live: (sql.prepare('SELECT COUNT(*) AS c FROM live WHERE at > ?').get(now - LIVE_MS) as { c: number }).c,
      all: windowOf('0000-00-00', today), today: windowOf(today, today), week: windowOf(plusDays(today, -6), today), month: windowOf(plusDays(today, -29), today), range: windowOf(from, to), days,
      pages: top('page', pageName), sources: top('source'), devices: top('device'), browsers: top('browser'), cities: top('city'), downloadPages: top('getFrom', pageName), versions: top('version'),
      doctors: top('doctor', nameOf(names.doctors)), places: top('place', nameOf(names.listings)), specialties: top('specialty', (k) => fieldName(k)[0]),
      isSample: s.staff.some((x) => x.id.startsWith('seed-')),
    };
  };
  /** How many different people came in one month. */
  const visitorsIn = (month: string) => (sql.prepare("SELECT day, kind, key, n FROM hits WHERE kind = 'gap' AND day LIKE ?").all(`${month}-%`) as unknown as HitRow[]).reduce((t, r) => t + (seenIn(r.day, Number(r.key), `${month}-01`) ? 0 : r.n), 0);
  return { record, report, visitorsIn };
};
