import { AREAS } from '../data/careData.ts';
import { drugOf } from '../data/drugs.ts';
import { BLOOD_GROUPS, JOBS } from '../data/plans.ts';
import { amount, count, fail, oneOf, type Clock } from './careRules.ts';
import { dhakaDate } from './careSlots.ts';
import type { Actor, CareState } from './careTypes.ts';
import type { Area, Bill, ClinicAction, Org, Post, Stock, StockMove, Verb, VitalLog, Vitals } from './clinicTypes.ts';

/** What every clinic rule is built from. Tenant actions start with `need`,
 *  which finds the person's own clinic and checks they may open that area. */

export const postOf = (s: CareState, a: Actor): Post | undefined => {
  if (a.role === 'hospital') return s.orgs.some((o) => o.id === a.id) ? { orgId: a.id, job: 'admin', areas: JOBS.admin.areas, main: true } : undefined;
  if (a.role === 'doctor') {
    const own = s.orgs.find((o) => o.ownerId === a.id);
    return own && { orgId: own.id, job: 'admin', areas: JOBS.admin.areas, main: true };
  }
  const staff = a.role === 'staff' ? s.staff.find((x) => x.id === a.id && x.active) : undefined;
  return staff && { orgId: staff.orgId, job: staff.job, areas: staff.areas, main: staff.main === true, limits: staff.limits };
};
/** Only the owner picks admins and pays for the plan. */
export const needMain = (s: CareState, a: Actor) => { const at = need(s, a, 'setup'); if (!at.post.main) fail('main_only'); return at; };
/** Which area an action belongs to, and what it does there. An owner can leave
 *  somebody with reading only, or adding without deleting. */
const RULES: Partial<Record<ClinicAction['type'], [Verb, ...Area[]]>> = {
  'file.save': ['create', 'desk', 'care'], 'desk.book': ['create', 'desk'], 'desk.arrive': ['edit', 'desk'], 'link.ask': ['create', 'desk'],
  'bill.make': ['create', 'money'], 'bill.pay': ['edit', 'money', 'books'], 'bill.refund': ['delete', 'refund'], 'expense.add': ['create', 'books'], 'expense.remove': ['delete', 'books'],
  'lab.order': ['create', 'desk', 'lab'], 'lab.step': ['edit', 'lab', 'sign'], 'lab.told': ['edit', 'sign'], 'stock.add': ['create', 'pharmacy'], 'stock.out': ['delete', 'pharmacy'], 'sale.make': ['create', 'pharmacy'], 'order.step': ['edit', 'pharmacy'],
  'vehicle.save': ['edit', 'ambulance'], 'trip.assign': ['edit', 'ambulance'], 'ward.save': ['edit', 'setup'], 'stay.admit': ['create', 'care'], 'stay.leave': ['delete', 'care'], 'chart.set': ['edit', 'care'], 'chart.mark': ['edit', 'care'], 'ward.note': ['create', 'care'], 'ward.done': ['edit', 'care'],
  'org.save': ['edit', 'setup'], 'org.invite': ['create', 'setup'], 'org.drop': ['delete', 'setup'], 'staff.add': ['create', 'setup'], 'staff.set': ['edit', 'setup'],
};
export const allows = (post: Post | undefined, type: ClinicAction['type']) => {
  const rule = RULES[type];
  if (!rule || !post?.limits) return true;
  const [verb, ...areas] = rule;
  return areas.some((x) => post.areas.includes(x) && (post.limits![x]?.includes(verb) ?? true));
};
export const need = (s: CareState, a: Actor, ...areas: Area[]): { org: Org; post: Post } => {
  const post = postOf(s, a) ?? fail('forbidden');
  if (!areas.some((x) => post.areas.includes(x))) fail('forbidden');
  const org = s.orgs.find((o) => o.id === post.orgId) ?? fail('forbidden');
  if (org.state === 'suspended') fail('suspended');
  return { org, post };
};
export const patientOnly = (a: Actor) => { if (a.role !== 'patient') fail('forbidden'); };
export const doctorOnly = (a: Actor) => { if (a.role !== 'doctor') fail('forbidden'); };

export type Patch = Partial<CareState>;
/** What changed, and the line it leaves in the clinic's audit log. */
type Result = Patch | [Patch, orgId: string, about: string];
export type Do<T extends ClinicAction['type']> = (s: CareState, a: Extract<ClinicAction, { type: T }>, me: Actor, c: Clock) => Result;

export const put = <T extends { id: string }>(list: T[], next: T) => (list.some((x) => x.id === next.id) ? list.map((x) => (x.id === next.id ? next : x)) : [...list, next]);
export const byId = <T extends { id: string }>(list: T[], id: unknown): T => list.find((x) => x.id === id) ?? fail('not_found');
/** A record of this clinic, or "not found": never a hint that it exists elsewhere. */
export const ofOrg = <T extends { id: string; orgId: string }>(list: T[], id: unknown, orgId: string): T => list.find((x) => x.id === id && x.orgId === orgId) ?? fail('not_found');
const thisYear = (c: Clock) => Number(dhakaDate(c.now).slice(0, 4));
export const birthYear = (v: unknown, c: Clock) => { const y = count(v, thisYear(c)); return y >= thisYear(c) - 120 ? y : fail('invalid'); };
export const bloodOf = (v: unknown) => (v ? oneOf(v, BLOOD_GROUPS) : '');
export const areaOf = (v: unknown) => oneOf(v, Object.keys(AREAS) as (keyof typeof AREAS)[]);
export const SEXES = ['female', 'male', 'other'] as const;

export const vitalsOf = (v: Vitals | undefined): Vitals => {
  const out: Vitals = {};
  if (v?.bp) out.bp = /^\d{2,3}\/\d{2,3}$/.test(v.bp) ? v.bp : fail('invalid');
  if (v?.pulse) out.pulse = amount(v.pulse, 300, 20);
  if (v?.temp) out.temp = amount(v.temp, 115, 80);
  if (v?.weight) out.weight = amount(v.weight, 400, 0.3);
  if (v?.spo2) out.spo2 = amount(v.spo2, 100, 30);
  if (v?.sugar) out.sugar = amount(v.sugar, 50, 1);
  if (v?.height) out.height = amount(v.height, 250, 20);
  return out;
};
/** A reading for the record, unless it only repeats the last one from the same visit. */
export const logVitals = (s: CareState, c: Clock, me: Actor, about: Pick<VitalLog, 'patientId' | 'personId' | 'orgId' | 'visitId' | 'place'>, vitals: Vitals): VitalLog[] => {
  const was = about.visitId ? s.vitalLogs.find((x) => x.visitId === about.visitId) : undefined;
  return !Object.keys(vitals).length || (was && JSON.stringify(was.vitals) === JSON.stringify(vitals)) ? s.vitalLogs : [{ id: c.id(), ...about, vitals, by: me.name, at: c.now }, ...s.vitalLogs].slice(0, 20_000);
};

export const newBill = (s: CareState, c: Clock, me: Actor, b: Omit<Bill, 'id' | 'no' | 'staff' | 'at' | 'total' | 'paid' | 'refunded' | 'refundWhy'> & { paid?: number }): Bill => {
  const sum = b.lines.reduce((t, l) => t + l.amount, 0);
  if (b.discount > sum) fail('invalid');
  if (b.by === 'bkash' && !/^[A-Z0-9]{6,20}$/i.test(b.trx)) fail('invalid');
  const total = Math.round((sum - b.discount) * 100) / 100;
  return { ...b, paid: b.paid === undefined ? total : amount(b.paid, total), refunded: 0, refundWhy: '', id: c.id(), no: Math.max(1000, ...s.bills.filter((x) => x.orgId === b.orgId).map((x) => x.no)) + 1, total, staff: me.name, at: c.now };
};

/** The line a change of stock leaves in the book. */
export const moved = (c: Clock, me: Actor, was: Stock[], now: Stock[], why: string): StockMove[] => now.flatMap((x) => {
  const qty = x.qty - (was.find((o) => o.id === x.id)?.qty ?? 0);
  return qty ? [{ id: c.id(), orgId: x.orgId, drugId: x.drugId, batch: x.batch, qty, why, by: me.name, at: c.now }] : [];
});

/** Takes from the batch that expires first and never from an expired one. */
export const takeStock = (stock: Stock[], orgId: string, lines: { drugId: string; qty: number }[], today: string) => {
  let next = stock;
  const bill = lines.map(({ drugId, qty }) => {
    let left = qty;
    let cost = 0;
    for (const b of stock.filter((x) => x.orgId === orgId && x.drugId === drugId && x.expiry > today).sort((x, y) => x.expiry.localeCompare(y.expiry))) {
      const have = next.find((x) => x.id === b.id)!.qty;
      const take = Math.min(have, left);
      left -= take;
      cost += take * b.price;
      next = next.map((x) => (x.id === b.id ? { ...x, qty: have - take } : x));
    }
    if (left > 0) fail('out_of_stock');
    const drug = drugOf(drugId)!;
    return { label: `${drug.brand} ${drug.strength} x ${qty}`, amount: Math.round(cost * 100) / 100 };
  });
  return { stock: next, bill };
};
