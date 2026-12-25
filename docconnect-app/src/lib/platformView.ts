import { drugName, drugOf } from '../data/drugs.ts';
import { publicBeds } from './bedRules.ts';
import { dhakaDate } from './careSlots.ts';
import type { Actor, CareState, VisitMode, VisitStatus } from './careTypes.ts';
import type { AdminMark, Audit, Bill, Job, MedOrder, Module, Org, Trip, VehicleKind } from './clinicTypes.ts';
import { stockAlerts } from './stockAlerts.ts';

/** What the platform admin reads about everybody's work. It runs the business
 *  side only: no diagnosis, prescription, report, vital sign or reason for a
 *  visit is ever put in here, and no patient's full mobile number. */

export interface PatientRow { id: string; name: string; phone: string; hasAccount: boolean; since: number; orgs: string[] }
export interface VisitRow { id: string; orgId: string; doctorId: string; who: string; name: string; date: string; time: string; serial: number; mode: VisitMode; fee: number; status: VisitStatus; arrived: boolean; at: number }
export interface MoneyRow { id: string; no: number; orgId: string; kind: Bill['kind']; name: string; doctorId: string; total: number; paid: number; refunded: number; by: Bill['by']; isVoid: boolean; at: number }
export interface TripRow { id: string; orgId: string; kind: VehicleKind; status: Trip['status']; lat: number; lng: number; toLat: number; toLng: number; toName: string; driver: string; plate: string; fare: number; at: number; since: number }
export interface StockRow { id: string; orgId: string; drug: string; why: 'low' | 'expiring'; qty: number; batch: string; expiry: string }
export interface OrderRow { id: string; orgId: string; status: MedOrder['status']; mode: MedOrder['mode']; total: number; at: number }
export interface StaffRow { id: string; orgId: string; name: string; username: string; job: Job; active: boolean; main: boolean; areas: number }
export interface PlatformView {
  /** Invented people and bills are among these rows. */
  sample: boolean;
  patients: PatientRow[]; visits: VisitRow[]; bills: MoneyRow[]; trips: TripRow[]; stock: StockRow[]; orders: OrderRow[]; staff: StaffRow[];
  vehicles: { id: string; orgId: string; plate: string; kind: VehicleKind; on: boolean }[];
  places: { id: string; lat: number; lng: number; modules: Module[]; doctors: string[]; isPartner: boolean }[];
  beds: CareState['beds'];
  audit: Audit[];
  marks: AdminMark[];
}
export const NO_PLATFORM: PlatformView = { sample: false, patients: [], visits: [], bills: [], trips: [], stock: [], orders: [], staff: [], vehicles: [], places: [], beds: {}, audit: [], marks: [] };

export const maskPhone = (phone: string) => (phone.length > 6 ? `${phone.slice(0, 3)}*****${phone.slice(-3)}` : '');
/** About a hundred metres: enough for a city map, not enough for a front door. */
const near = (n: number) => Math.round(n * 1000) / 1000;
/** People who came to a desk without an account are known by desk and name. */
const whoOf = (x: { patientId: string; orgId: string; patientName: string }) => x.patientId || `desk:${x.orgId}:${x.patientName}`;

export const markOf = (s: Pick<CareState, 'adminMarks'>, kind: AdminMark['kind'], target: string) => s.adminMarks.find((m) => m.id === `${kind}:${target}`)?.value ?? '';
export const isSuspended = (s: Pick<CareState, 'adminMarks'>, doctorId: string) => markOf(s, 'doctor', doctorId) === 'suspended';
/** Sign-ups are open unless an admin has closed them. */
export const isClosed = (s: Pick<CareState, 'adminMarks'>, what: 'newClinics' | 'newPatients') => markOf(s, 'setting', what) === 'off';

const patientsOf = (s: CareState): PatientRow[] => {
  const all = new Map<string, PatientRow>();
  const add = (id: string, name: string, phone: string, at: number, orgId: string, hasAccount = false) => {
    const old = all.get(id);
    if (!old) { all.set(id, { id, name, phone: maskPhone(phone), hasAccount, since: at, orgs: orgId ? [orgId] : [] }); return; }
    if (orgId && !old.orgs.includes(orgId)) old.orgs.push(orgId);
    old.phone ||= maskPhone(phone);
    old.since = Math.min(old.since, at);
  };
  for (const a of s.accounts) add(a.id, a.name, a.phone, a.at, '', true);
  for (const f of s.files) add(f.patientId || `desk:${f.orgId}:${f.name}`, f.name, f.phone, f.at, f.orgId);
  for (const v of s.visits) add(whoOf(v), v.patientName, '', v.createdAt, v.orgId);
  return [...all.values()];
};

const stockOf = (s: CareState, now: number): StockRow[] => {
  const nameOf = (id: string) => { const d = drugOf(id) ?? s.stock.find((x) => x.drugId === id)?.med; return d ? drugName(d) : id; };
  return s.orgs.flatMap((o) => {
    const mine = s.stock.filter((x) => x.orgId === o.id);
    if (!mine.length) return [];
    const { low, expiring } = stockAlerts(mine, dhakaDate(now));
    return [
      ...low.map((x) => ({ id: `${o.id}|${x.drugId}`, orgId: o.id, drug: nameOf(x.drugId), why: 'low' as const, qty: x.qty, batch: '', expiry: '' })),
      ...expiring.map((x) => ({ id: x.id, orgId: o.id, drug: nameOf(x.drugId), why: 'expiring' as const, qty: x.qty, batch: x.batch, expiry: x.expiry })),
    ];
  });
};

const isPartner = (o: Org) => o.state === 'active';

export const platformViewFor = (s: CareState, me: Actor, now: number): PlatformView => {
  if (me.role !== 'super') return NO_PLATFORM;
  return {
    sample: s.staff.some((x) => x.id.startsWith('seed-')),
    patients: patientsOf(s),
    visits: s.visits.map((v) => ({ id: v.id, orgId: v.orgId, doctorId: v.doctorId, who: whoOf(v), name: v.patientName, date: v.date, time: v.time, serial: v.serial, mode: v.mode, fee: v.fee, status: v.status, arrived: v.arrived === true, at: v.createdAt })),
    // Totals only. The lines of a bill name tests and medicines.
    bills: s.bills.map((b) => ({ id: b.id, no: b.no, orgId: b.orgId, kind: b.kind, name: b.patientName, doctorId: b.doctorId ?? s.visits.find((v) => v.id === b.visitId)?.doctorId ?? '', total: b.total, paid: b.paid, refunded: b.refunded, by: b.by, isVoid: Boolean(b.void), at: b.at })),
    trips: s.trips.map((t) => ({ id: t.id, orgId: t.orgId, kind: t.kind, status: t.status, lat: near(t.lat), lng: near(t.lng), toLat: t.toLat, toLng: t.toLng, toName: t.toName, driver: t.driver, plate: t.plate, fare: t.fare, at: t.at, since: t.since })),
    stock: stockOf(s, now),
    orders: s.orders.map((o) => ({ id: o.id, orgId: o.orgId, status: o.status, mode: o.mode, total: o.total, at: o.at })),
    staff: s.staff.map((x) => ({ id: x.id, orgId: x.orgId, name: x.name, username: x.username, job: x.job, active: x.active, main: x.main === true, areas: x.areas.length })),
    vehicles: s.vehicles.map((v) => ({ id: v.id, orgId: v.orgId, plate: v.plate, kind: v.kind, on: v.on })),
    places: s.orgs.map((o) => ({ id: o.id, lat: o.lat, lng: o.lng, modules: o.modules, doctors: o.doctors, isPartner: isPartner(o) })),
    beds: publicBeds(s),
    audit: s.audit.slice(0, 1000),
    marks: s.adminMarks,
  };
};
