import { daysBetween, formatDate, toDateKey } from './schedule';
import { taka } from './money';
import { hoursOf } from './workload';

/** What a shift paid, or still owes. Private to the doctor. */
export interface PayRecord {
  id: string;
  title: string;
  place: string;
  date: string;
  start: string;
  end: string;
  amount: number;
  /** The day the hospital agreed to pay by. */
  due: string;
  /** Empty until the money arrives. */
  paidOn: string;
  /** The schedule entry it came from, so a shift is not recorded twice. */
  shiftId?: string;
}

export type PayStatus = 'paid' | 'late' | 'waiting';

export const payStatus = (r: PayRecord, today = toDateKey(new Date())): PayStatus =>
  r.paidOn ? 'paid' : r.due < today ? 'late' : 'waiting';

export const daysLate = (r: PayRecord, today = toDateKey(new Date())) => Math.max(0, daysBetween(r.due, today));

/** "1 day late", "12 days late" */
export const lateLabel = (days: number) => `${days} ${days === 1 ? 'day' : 'days'} late`;

export const hourly = (r: Pick<PayRecord, 'date' | 'start' | 'end' | 'amount'>) => r.amount / hoursOf(r);

export const totalOf = (records: PayRecord[]) => records.reduce((n, r) => n + r.amount, 0);

/** A polite message the doctor can paste to the hospital. */
export const reminderText = (r: PayRecord, from: string) =>
  `Hello, this is ${from}. I worked the ${r.title} shift at ${r.place} on ${formatDate(r.date)}. `
  + `The payment of ${taka(r.amount)} was due on ${formatDate(r.due)} and has not reached me yet. `
  + 'Could you tell me when to expect it? Thank you.';
