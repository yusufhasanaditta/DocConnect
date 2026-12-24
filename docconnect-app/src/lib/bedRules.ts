import { count, fail, maybe, oneOf, phoneOf, text } from './careRules.ts';
import type { Clock } from './careRules.ts';
import { dhakaDate } from './careSlots.ts';
import type { CareState } from './careTypes.ts';
import { byId, need, newBill, ofOrg, put, round, type Do } from './clinicCore.ts';
import type { Bill, Org, Ward } from './clinicTypes.ts';

/** Beds: kept while the bill is paid, given once it is, cleaned after. */
export type BedAction = 'bed.hold' | 'bed.free' | 'bed.mark' | 'stay.admit' | 'stay.move' | 'stay.leave' | 'stay.contact';

const HOLD_MS = 2 * 3_600_000;
const DAY_MS = 86_400_000;
export const dueOf = (b: Pick<Bill, 'total' | 'paid' | 'void'>) => (b.void ? 0 : round(b.total - b.paid));
export type BedState = 'free' | 'held' | 'taken' | 'cleaning' | 'maintenance';
type Beds = Pick<CareState, 'stays' | 'holds' | 'bedMarks'>;
/** A hold runs out by itself, unless something was already paid for it. */
export const holdsNow = (s: Pick<CareState, 'holds'> & { bills: Bill[] }, now: number) => s.holds.filter((h) => h.until > now || (s.bills.find((b) => b.id === h.billId)?.paid ?? 0) > 0);
export const bedState = (s: Beds, wardId: string, bed: number): BedState => {
  const at = (x: { wardId: string; bed: number }) => x.wardId === wardId && x.bed === bed;
  return s.stays.some(at) ? 'taken' : s.holds.some(at) ? 'held' : s.bedMarks.find(at)?.state ?? 'free';
};
const wardsOn = (org: Org) => { if (!org.modules.includes('wards')) fail('plan_limit'); };
/** The numbers patients see. With wards set up they are counted from the beds
 *  themselves; otherwise they are what the hospital typed. */
export const publicBeds = (s: CareState): CareState['beds'] => Object.fromEntries(Object.entries(s.beds).map(([id, b]) => {
  const wards = s.orgs.find((o) => o.id === id)?.modules.includes('wards') ? s.wards.filter((w) => w.orgId === id) : [];
  if (!wards.length) return [id, b];
  const tally = (list: Ward[]) => [list.reduce((n, w) => n + w.beds, 0), list.reduce((n, w) => n + Array.from({ length: w.beds }, (_, i) => bedState(s, w.id, i + 1)).filter((x) => x === 'free').length, 0)];
  const [[icuTotal, icuFree], [wardTotal, wardFree]] = [tally(wards.filter((w) => w.kind === 'icu')), tally(wards.filter((w) => w.kind !== 'icu'))];
  return [id, { ...b, icuTotal, icuFree, wardTotal, wardFree }];
}));
const bedsChanged = (s: CareState, orgId: string, c: Clock) => (s.beds[orgId] ? { ...s.beds, [orgId]: { ...s.beds[orgId], updatedAt: c.now } } : s.beds);
/** Nights so far. The first day counts as soon as the bed is taken. */
export const daysIn = (from: number, now: number) => Math.max(1, Math.ceil((now - from) / DAY_MS));

export const BEDS: { [T in BedAction]: Do<T> } = {
  'bed.hold': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'care');
    wardsOn(org);
    const ward = ofOrg(s.wards, a.wardId, org.id);
    const file = ofOrg(s.files, a.fileId, org.id);
    const bed = count(a.bed, ward.beds) || fail('invalid');
    const holds = holdsNow(s, c.now);
    if (bedState({ ...s, holds }, ward.id, bed) !== 'free') fail('bed_busy');
    if (holds.some((x) => x.fileId === file.id) || s.stays.some((x) => x.orgId === org.id && x.fileId === file.id)) fail('already_booked');
    if (a.doctorId && !org.doctors.includes(a.doctorId)) fail('invalid');
    const days = count(a.days, 60) || fail('invalid');
    const bill = newBill(s, c, me, { orgId: org.id, kind: 'bed', patientId: file.patientId, patientName: file.name, doctorId: a.doctorId || '', lines: [{ label: `${ward.name}, bed ${bed}, ${days} day${days > 1 ? 's' : ''} in advance`, amount: ward.price * days, qty: days }], discount: count(a.discount ?? 0, ward.price * days), paid: 0, by: 'cash', trx: '' });
    const hold = { id: c.id(), orgId: org.id, wardId: ward.id, bed, fileId: file.id, patientId: file.patientId, patientName: file.name, doctorId: a.doctorId || '', billId: bill.id, reason: maybe(a.reason, 120), until: c.now + HOLD_MS, at: c.now, by: me.name };
    return [{ bills: [...s.bills, bill], holds: [...holds, hold] }, org.id, `${ward.name}, bed ${bed}: held for bill ${bill.no}`];
  },
  'bed.free': (s, a, me) => {
    const { org } = need(s, me, 'desk', 'care');
    const hold = ofOrg(s.holds, a.id, org.id);
    const bill = byId(s.bills, hold.billId);
    // Money that was taken goes back first, so it cannot be forgotten.
    if (round(bill.paid - bill.refunded) > 0) fail('invalid');
    return [{ holds: s.holds.filter((x) => x !== hold), bills: put(s.bills, { ...bill, void: 'Bed let go' }) }, org.id, `Bed ${hold.bed}: let go`];
  },
  'bed.mark': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'care');
    const ward = ofOrg(s.wards, a.wardId, org.id);
    const bed = count(a.bed, ward.beds) || fail('invalid');
    const state = oneOf(a.state, ['ready', 'cleaning', 'maintenance'] as const);
    if (s.stays.some((x) => x.wardId === ward.id && x.bed === bed)) fail('bed_busy');
    const rest = s.bedMarks.filter((x) => x.wardId !== ward.id || x.bed !== bed);
    return [{ bedMarks: state === 'ready' ? rest : [...rest, { id: c.id(), orgId: org.id, wardId: ward.id, bed, state, by: me.name, at: c.now }] }, org.id, `${ward.name}, bed ${bed}: ${state}`];
  },
  /** Giving the bed. The bill comes first; the only way round it is a switch
   *  the owner has to turn on, and it asks why. */
  'stay.admit': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'care');
    wardsOn(org);
    const hold = ofOrg(s.holds, a.holdId, org.id);
    const ward = byId(s.wards, hold.wardId);
    const bill = byId(s.bills, hold.billId);
    if (!holdsNow(s, c.now).includes(hold) || s.stays.some((x) => x.wardId === ward.id && x.bed === hold.bed)) fail('bed_busy');
    const due = dueOf(bill);
    const override = due > 0 ? (org.overrideBeds && a.override ? text(a.override, 160) : fail('unpaid')) : '';
    const stay = { id: c.id(), orgId: org.id, wardId: ward.id, bed: hold.bed, fileId: hold.fileId, patientId: hold.patientId, patientName: hold.patientName, doctorId: hold.doctorId, reason: hold.reason, billId: bill.id, override, at: c.now, chart: [], place: `${org.name}, ${ward.name}` };
    return [{ stays: [...s.stays, stay], holds: s.holds.filter((x) => x !== hold), beds: bedsChanged(s, org.id, c) }, org.id, `${ward.name}, bed ${hold.bed}: admitted${override ? `, not paid (${due} taka due): ${override}` : ''}`];
  },
  'stay.move': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'care');
    const stay = ofOrg(s.stays, a.id, org.id);
    const [from, to] = [byId(s.wards, stay.wardId), ofOrg(s.wards, a.wardId, org.id)];
    const bed = count(a.bed, to.beds) || fail('invalid');
    if (bedState({ ...s, holds: holdsNow(s, c.now) }, to.id, bed) !== 'free') fail('bed_busy');
    return [{
      stays: put(s.stays, { ...stay, wardId: to.id, bed, place: `${org.name}, ${to.name}` }), beds: bedsChanged(s, org.id, c),
      bedMarks: [...s.bedMarks, { id: c.id(), orgId: org.id, wardId: from.id, bed: stay.bed, state: 'cleaning', by: me.name, at: c.now }],
    }, org.id, `${from.name}, bed ${stay.bed} to ${to.name}, bed ${bed}`];
  },
  'stay.contact': (s, a, me) => {
    const { org } = need(s, me, 'desk', 'care');
    const stay = ofOrg(s.stays, a.id, org.id);
    return [{ stays: put(s.stays, { ...stay, withName: text(a.name, 60), withPhone: phoneOf(a.phone) }) }, org.id, `Bed ${stay.bed}: person with the patient noted`];
  },
  /** Going home: the days past the advance are billed and the bed is cleaned. */
  'stay.leave': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'care');
    const stay = ofOrg(s.stays, a.id, org.id);
    const ward = byId(s.wards, stay.wardId);
    const paidDays = s.bills.find((b) => b.id === stay.billId)?.lines[0]?.qty ?? 0;
    const more = stay.billId ? daysIn(stay.at, c.now) - paidDays : 0;
    const patientId = stay.patientId ?? s.files.find((f) => f.id === stay.fileId)?.patientId ?? '';
    const bills = more > 0 && ward.price ? [...s.bills, newBill(s, c, me, { orgId: org.id, kind: 'bed', patientId, patientName: stay.patientName, doctorId: stay.doctorId ?? '', lines: [{ label: `${ward.name}, bed ${stay.bed}, ${more} more day${more > 1 ? 's' : ''}`, amount: ward.price * more, qty: more }], discount: 0, paid: 0, by: 'cash', trx: '' })] : s.bills;
    return [{
      bills, stays: s.stays.filter((x) => x !== stay), pastStays: [{ ...stay, patientId, leftAt: c.now }, ...s.pastStays].slice(0, 5000), beds: bedsChanged(s, org.id, c),
      bedMarks: [...s.bedMarks, { id: c.id(), orgId: org.id, wardId: ward.id, bed: stay.bed, state: 'cleaning', by: me.name, at: c.now }],
    }, org.id, `${ward.name}, bed ${stay.bed}: discharged ${dhakaDate(c.now)}`];
  },
};
