import { priceOf } from '../data/plans.ts';
import type { Module, Plan } from './clinicTypes.ts';
import { plusDays } from './careSlots.ts';
import type { SubPayment, SubRow, SubStatus, SubTerm } from './siteTypes.ts';

/** One place that says what a subscription is worth and whether it runs. */
export const NO_TERM = (orgId: string): SubTerm => ({ orgId, starts: '', ends: '', state: 'on', pausedOn: '', autoRenew: false, note: '' });

export const statusOf = (term: SubTerm, price: number, today: string): SubStatus => {
  if (term.state !== 'on') return term.state;
  if (!term.ends) return price ? 'unpaid' : 'free';
  return term.ends < today ? 'expired' : 'active';
};
/** What a month is worth: what was really paid for it, not the list price. */
export const monthlyOf = (payments: SubPayment[], plan: Plan, modules: Module[]) => {
  const last = payments.filter((x) => x.months).toSorted((a, b) => b.paidOn.localeCompare(a.paidOn) || b.at - a.at)[0];
  return last ? Math.round(last.amount / last.months) : priceOf(plan, modules);
};
/** Calendar months, so 31 January plus one month is the last day of February. */
export const plusMonths = (day: string, months: number) => {
  const [y, m, d] = day.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0));
  return `${last.getUTCFullYear()}-${String(last.getUTCMonth() + 1).padStart(2, '0')}-${String(Math.min(d, last.getUTCDate())).padStart(2, '0')}`;
};
/** A payment goes on from the last paid day, or from its own day after a gap. */
export const paidUntil = (term: SubTerm, paidOn: string, months: number): Pick<SubTerm, 'starts' | 'ends'> => {
  const from = term.ends && term.ends >= paidOn ? plusDays(term.ends, 1) : paidOn;
  return { starts: term.ends && term.ends >= paidOn ? term.starts : paidOn, ends: plusDays(plusMonths(from, months), -1) };
};

export const subTotals = (rows: SubRow[], today: string) => {
  const payments = rows.flatMap((r) => r.payments);
  const sum = (list: SubPayment[]) => list.reduce((t, x) => t + x.amount, 0);
  const dueIn = (days: number) => rows.filter((r) => r.status === 'active' && r.ends <= plusDays(today, days));
  const of = (s: SubStatus) => rows.filter((r) => r.status === s).length;
  return {
    bought: rows.filter((r) => r.payments.length).length, active: of('active'), free: of('free'), unpaid: of('unpaid'), paused: of('paused'), expired: of('expired'), cancelled: of('cancelled'),
    today: sum(payments.filter((x) => x.paidOn === today)), month: sum(payments.filter((x) => x.paidOn.slice(0, 7) === today.slice(0, 7))), total: sum(payments),
    mrr: rows.filter((r) => r.status === 'active').reduce((t, r) => t + r.monthly, 0), due7: dueIn(7).length, due30: dueIn(30).length,
  };
};
