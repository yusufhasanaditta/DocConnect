import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { careHospital } from '../../src/data/careData.ts';
import { priceOf } from '../../src/data/plans.ts';
import { CareError } from '../../src/lib/careEngine.ts';
import { plusDays } from '../../src/lib/careSlots.ts';
import type { CareState } from '../../src/lib/careTypes.ts';
import type { Org } from '../../src/lib/clinicTypes.ts';
import { PAY_METHODS, type SubPayment, type SubRow, type SubTerm } from '../../src/lib/siteTypes.ts';
import { NO_TERM, monthlyOf, paidUntil, plusMonths, statusOf } from '../../src/lib/subRules.ts';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const fail = (): never => { throw new CareError('invalid'); };
const whole = (v: unknown, min: number, max: number) => { const n = Number(v); return Number.isInteger(n) && n >= min && n <= max ? n : fail(); };
const reasonIn = (v: unknown) => { const s = typeof v === 'string' ? v.trim() : ''; return s.length < 3 || s.length > 200 ? fail() : s; };

export const createSubs = (sql: DatabaseSync, state: () => CareState, districtOf: (orgId: string) => string) => {
  const payments = () => (sql.prepare('SELECT id, orgId, amount, method, txn, paidOn, months, plan, modules, who AS "by", at, isSample FROM sub_payments ORDER BY paidOn DESC, at DESC').all() as unknown as (Omit<SubPayment, 'modules' | 'isSample'> & { modules: string; isSample: number })[]).map((x): SubPayment => ({ ...x, modules: JSON.parse(x.modules), isSample: x.isSample === 1 }));
  const terms = () => (sql.prepare('SELECT * FROM subs').all() as unknown as (Omit<SubTerm, 'autoRenew'> & { autoRenew: number })[]).map((x): SubTerm => ({ ...x, autoRenew: x.autoRenew === 1 }));
  const termOf = (orgId: string) => terms().find((x) => x.orgId === orgId) ?? NO_TERM(orgId);
  const putTerm = (x: SubTerm) => sql.prepare('INSERT INTO subs (orgId, starts, ends, state, pausedOn, autoRenew, note) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (orgId) DO UPDATE SET starts = excluded.starts, ends = excluded.ends, state = excluded.state, pausedOn = excluded.pausedOn, autoRenew = excluded.autoRenew, note = excluded.note').run(x.orgId, x.starts, x.ends, x.state, x.pausedOn, Number(x.autoRenew), x.note);
  const putPayment = (x: SubPayment) => sql.prepare('INSERT INTO sub_payments (id, orgId, amount, method, txn, paidOn, months, plan, modules, who, at, isSample) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(x.id, x.orgId, x.amount, x.method, x.txn, x.paidOn, x.months, x.plan, JSON.stringify(x.modules), x.by, x.at, Number(x.isSample));
  const orgOf = (id: unknown): Org => state().orgs.find((o) => o.id === id) ?? (() => { throw new CareError('not_found'); })();

  const rows = (today: string): SubRow[] => {
    const [paid, dates] = [payments(), new Map(terms().map((x) => [x.orgId, x]))];
    return state().orgs.map((o): SubRow => {
      const own = paid.filter((x) => x.orgId === o.id);
      const term = dates.get(o.id) ?? NO_TERM(o.id);
      const price = priceOf(o.plan, o.modules);
      return { ...term, name: o.name, kind: o.kind, area: o.area, district: districtOf(o.id), plan: o.plan, modules: o.modules, price, monthly: monthlyOf(own, o.plan, o.modules), status: statusOf(term, price, today), payments: own };
    });
  };

  /** Each answers with what to write in the log. */
  const actions = {
    'sub.pay': (b: Record<string, unknown>, by: string, now: number, today: string): [string, string] => {
      const org = orgOf(b.orgId);
      const amount = whole(b.amount, 1, 10_000_000);
      const months = whole(b.months, 1, 36);
      const method = PAY_METHODS.find((m) => m === b.method) ?? fail();
      const txn = typeof b.txn === 'string' ? b.txn.trim().slice(0, 60) : '';
      const paidOn = DAY.test(String(b.paidOn)) && String(b.paidOn) <= today ? String(b.paidOn) : fail();
      // Cash has no number. Everything else does, and one number counts once.
      if (method !== 'cash' && txn.length < 4) fail();
      if (txn && payments().some((x) => x.method === method && x.txn.toLowerCase() === txn.toLowerCase())) throw new CareError('already_booked');
      const term = termOf(org.id);
      putPayment({ id: randomUUID(), orgId: org.id, amount, method, txn, paidOn, months, plan: org.plan, modules: org.modules, by, at: now, isSample: false });
      putTerm({ ...term, ...paidUntil(term, paidOn, months), state: 'on', pausedOn: '' });
      return [org.id, `৳${amount} by ${method}${txn ? ` (${txn})` : ''} for ${months} month${months > 1 ? 's' : ''}`];
    },
    'sub.extend': (b: Record<string, unknown>, _by: string, _now: number, today: string): [string, string] => {
      const [org, days, why] = [orgOf(b.orgId), whole(b.days, 1, 366), reasonIn(b.reason)];
      const term = termOf(org.id);
      const from = term.ends && term.ends >= today ? term.ends : plusDays(today, -1);
      putTerm({ ...term, starts: term.starts || today, ends: plusDays(from, days), state: 'on', pausedOn: '' });
      return [org.id, `Extended by ${days} days: ${why}`];
    },
    'sub.pause': (b: Record<string, unknown>, _by: string, _now: number, today: string): [string, string] => {
      const [org, why] = [orgOf(b.orgId), reasonIn(b.reason)];
      const term = termOf(org.id);
      if (term.state !== 'on' || !term.ends || term.ends < today) fail();
      putTerm({ ...term, state: 'paused', pausedOn: today, note: why });
      return [org.id, `Paused: ${why}`];
    },
    /** The days that were paused are given back at the end. */
    'sub.resume': (b: Record<string, unknown>, _by: string, _now: number, today: string): [string, string] => {
      const org = orgOf(b.orgId);
      const term = termOf(org.id);
      if (term.state === 'on') fail();
      const lost = term.state === 'paused' && term.pausedOn ? Math.max(0, Math.round((Date.parse(today) - Date.parse(term.pausedOn)) / 86_400_000)) : 0;
      putTerm({ ...term, state: 'on', pausedOn: '', ends: term.ends && plusDays(term.ends, lost), note: '' });
      return [org.id, `Running again${lost ? `, ${lost} paused days added` : ''}`];
    },
    'sub.cancel': (b: Record<string, unknown>): [string, string] => {
      const [org, why] = [orgOf(b.orgId), reasonIn(b.reason)];
      const term = termOf(org.id);
      if (term.state === 'cancelled') fail();
      putTerm({ ...term, state: 'cancelled', pausedOn: '', autoRenew: false, note: why });
      return [org.id, `Cancelled: ${why}`];
    },
    'sub.renew': (b: Record<string, unknown>): [string, string] => {
      const org = orgOf(b.orgId);
      putTerm({ ...termOf(org.id), autoRenew: b.on === true });
      return [org.id, `Agreed to renew: ${b.on === true ? 'yes' : 'no'}`];
    },
  };

  /** Payments for the invented partner hospitals of a demo, marked as such. */
  const seedSamples = (today: string, now: number) => {
    if (sql.prepare('SELECT 1 FROM sub_payments LIMIT 1').get()) return;
    state().orgs.filter((o) => careHospital(o.id) && priceOf(o.plan, o.modules)).forEach((org, i) => {
      const [months, back] = [[1, 3, 12, 1, 6][i % 5], [3, 80, 200, 45, 12][i % 5]];
      let term = NO_TERM(org.id);
      for (let day = plusMonths(plusDays(today, -back), months > 3 ? 0 : -months); day <= today; day = plusMonths(day, months)) {
        putPayment({ id: randomUUID(), orgId: org.id, amount: priceOf(org.plan, org.modules) * months, method: PAY_METHODS[i % 3], txn: `SAMPLE-${i + 1}-${day.replaceAll('-', '')}`, paidOn: day, months, plan: org.plan, modules: org.modules, by: 'Sample', at: now, isSample: true });
        term = { ...term, ...paidUntil(term, day, months) };
        if (i % 5 === 3) break;
      }
      putTerm({ ...term, autoRenew: i % 2 === 0 });
    });
  };
  return { rows, payments, actions, seedSamples };
};
