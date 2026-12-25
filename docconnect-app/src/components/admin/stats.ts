import type { Pair } from '../../data/careData';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import type { MoneyRow, PlatformView, VisitRow } from '../../lib/platformView';
import type { TenantRow } from '../../lib/clinicTypes';

/** Counting for the admin pages. Everything here is worked out from the rows
 *  the server sent, so the numbers follow the real records by themselves. */

export const lastDays = (today: string, n: number) => Array.from({ length: n }, (_, i) => plusDays(today, i - n + 1));
export const net = (b: MoneyRow) => b.paid - b.refunded;
export const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

export const perDay = <T>(days: string[], rows: T[], dayOf: (x: T) => string, value: (x: T) => number = () => 1) => {
  const m = new Map(days.map((d) => [d, 0]));
  for (const x of rows) { const d = dayOf(x); if (m.has(d)) m.set(d, m.get(d)! + value(x)); }
  return days.map((d) => m.get(d)!);
};
export const moneyPerDay = (days: string[], bills: MoneyRow[]) => perDay(days, bills, (b) => dhakaDate(b.at), net);
export const visitsPerDay = (days: string[], visits: VisitRow[]) => perDay(days, visits.filter((v) => v.status !== 'cancelled'), (v) => v.date);

/** Percent change of the last half of a series against the half before it. */
export const change = (series: number[]) => {
  const half = Math.floor(series.length / 2);
  const [before, now] = [sum(series.slice(0, half)), sum(series.slice(-half))];
  return before ? Math.round(((now - before) / before) * 100) : undefined;
};

export const grouped = <T>(rows: T[], keyOf: (x: T) => string, value: (x: T) => number = () => 1) => {
  const m = new Map<string, number>();
  for (const x of rows) m.set(keyOf(x), (m.get(keyOf(x)) ?? 0) + value(x));
  return [...m].map(([key, total]) => ({ key, total })).sort((a, b) => b.total - a.total);
};

export type Stage = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'missed';
export const STAGES: Record<Stage, { name: Pair; tone: string }> = {
  pending: { name: ['Pending', 'অপেক্ষমাণ'], tone: 'amber' },
  confirmed: { name: ['Confirmed', 'নিশ্চিত'], tone: 'blue' },
  completed: { name: ['Completed', 'সম্পন্ন'], tone: 'green' },
  cancelled: { name: ['Cancelled', 'বাতিল'], tone: 'slate' },
  missed: { name: ['Did not come', 'আসেননি'], tone: 'red' },
};
/** Booked and not yet here is pending; at the desk or inside is confirmed; a
 *  booking whose day has passed is somebody who did not come. */
export const stageOf = (v: VisitRow, today: string): Stage => {
  if (v.status === 'cancelled') return 'cancelled';
  if (v.status === 'done') return 'completed';
  if (v.date < today) return 'missed';
  return v.status === 'serving' || v.arrived ? 'confirmed' : 'pending';
};
export const missedRate = (visits: VisitRow[], today: string) => {
  const past = visits.filter((v) => v.date < today && v.status !== 'cancelled');
  return past.length ? Math.round((past.filter((v) => stageOf(v, today) === 'missed').length / past.length) * 100) : 0;
};

export const PAY_NAME: Record<MoneyRow['by'], Pair> = { cash: ['Cash', 'নগদ'], bkash: ['bKash', 'বিকাশ'], card: ['Card', 'কার্ড'] };
export const BILL_NAME: Record<MoneyRow['kind'], Pair> = { desk: ['Reception', 'রিসেপশন'], pharmacy: ['Pharmacy', 'ফার্মেসি'], ambulance: ['Ambulance', 'অ্যাম্বুলেন্স'], bed: ['Beds', 'বেড'], chamber: ['Private chamber', 'নিজস্ব চেম্বার'] };

export const isRunning = (t: { status: string }) => t.status !== 'done' && t.status !== 'cancelled';

export interface Alert { id: string; tone: string; text: Pair; to: string }
/** What needs somebody now. The bell and the overview show the same list. */
export const alertsOf = (p: PlatformView, tenants: TenantRow[], waitingMeds: number, failedSms: number): Alert[] => {
  const checking = tenants.filter((o) => o.state === 'checking').length;
  const calls = p.trips.filter((t) => t.status === 'asked').length;
  const full = Object.values(p.beds).filter((b) => b.icuFree === 0).length;
  const low = p.stock.filter((x) => x.why === 'low').length;
  const list: [boolean, Alert][] = [
    [calls > 0, { id: 'calls', tone: 'red', text: [`${calls} ambulance calls with no answer yet`, `${calls}টি অ্যাম্বুলেন্স কলের উত্তর হয়নি`], to: '/admin/emergency' }],
    [checking > 0, { id: 'checking', tone: 'amber', text: [`${checking} waiting for approval: hospitals or clinics`, `${checking}টি হাসপাতাল বা ক্লিনিক অনুমোদনের অপেক্ষায়`], to: '/admin/hospitals?state=checking' }],
    [full > 0, { id: 'icu', tone: 'red', text: [`Hospitals with no free ICU bed: ${full}`, `${full}টি হাসপাতালে আইসিইউ খালি নেই`], to: '/admin/hospitals' }],
    [low > 0, { id: 'stock', tone: 'amber', text: [`${low} medicines are running low`, `${low}টি ওষুধ শেষের দিকে`], to: '/admin/pharmacy' }],
    [waitingMeds > 0, { id: 'meds', tone: 'blue', text: [`${waitingMeds} medicine list changes to check`, `ওষুধের তালিকার ${waitingMeds}টি পরিবর্তন দেখতে হবে`], to: '/admin/medicines' }],
    [failedSms > 0, { id: 'sms', tone: 'red', text: [`${failedSms} text messages failed`, `${failedSms}টি এসএমএস যায়নি`], to: '/admin/messages' }],
  ];
  return list.filter(([on]) => on).map(([, a]) => a);
};
