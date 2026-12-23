import { CARE_DOCTORS, AREAS, careDoctor } from '../data/careData.ts';
import { ALLERGIES, drugOf } from '../data/drugs.ts';
import { labTest } from '../data/labTests.ts';
import { BLOOD_GROUPS, JOBS, MODULE_IDS, ORG_TONES, PLANS, VEHICLES, fareFor } from '../data/plans.ts';
import { amount, clockOf, count, dateOf, fail, maybe, newCode, oneOf, phoneOf, some, text, type Clock } from './careRules.ts';
import { dhakaClock, dhakaDate, slotsOn } from './careSlots.ts';
import type { Actor, CareState, Visit } from './careTypes.ts';
import type { Area, Bill, Chamber, ClinicAction, LabJob, LabStatus, MedOrder, Org, OrderStatus, Person, Post, Rx, RxItem, Stock, TripStatus, Vitals } from './clinicTypes.ts';
import { roadKm } from './geo.ts';
import { quantityOf } from './medicine.ts';

/** Rules for running a clinic. Like the care rules, these know nothing of
 *  storage or network. Every tenant action starts from `need`, which finds the
 *  person's own clinic and checks they may open that area of it. */

export const postOf = (s: CareState, a: Actor): Post | undefined => {
  if (a.role === 'hospital') return s.orgs.some((o) => o.id === a.id) ? { orgId: a.id, job: 'admin', areas: JOBS.admin.areas } : undefined;
  if (a.role === 'doctor') {
    const own = s.orgs.find((o) => o.ownerId === a.id);
    return own && { orgId: own.id, job: 'admin', areas: JOBS.admin.areas };
  }
  const staff = a.role === 'staff' ? s.staff.find((x) => x.id === a.id && x.active) : undefined;
  return staff && { orgId: staff.orgId, job: staff.job, areas: staff.areas };
};
const need = (s: CareState, a: Actor, ...areas: Area[]): { org: Org; post: Post } => {
  const post = postOf(s, a) ?? fail('forbidden');
  if (!areas.some((x) => post.areas.includes(x))) fail('forbidden');
  const org = s.orgs.find((o) => o.id === post.orgId) ?? fail('forbidden');
  if (org.state === 'suspended') fail('suspended');
  return { org, post };
};
const patientOnly = (a: Actor) => { if (a.role !== 'patient') fail('forbidden'); };
const doctorOnly = (a: Actor) => { if (a.role !== 'doctor') fail('forbidden'); };

type Patch = Partial<CareState>;
/** What changed, and the line it leaves in the clinic's audit log. */
type Result = Patch | [Patch, orgId: string, about: string];
type Do<T extends ClinicAction['type']> = (s: CareState, a: Extract<ClinicAction, { type: T }>, me: Actor, c: Clock) => Result;

const put = <T extends { id: string }>(list: T[], next: T) => (list.some((x) => x.id === next.id) ? list.map((x) => (x.id === next.id ? next : x)) : [...list, next]);
const byId = <T extends { id: string }>(list: T[], id: unknown): T => list.find((x) => x.id === id) ?? fail('not_found');
/** A record of this clinic, or "not found": never a hint that it exists elsewhere. */
const ofOrg = <T extends { id: string; orgId: string }>(list: T[], id: unknown, orgId: string): T => list.find((x) => x.id === id && x.orgId === orgId) ?? fail('not_found');
const thisYear = (c: Clock) => Number(dhakaDate(c.now).slice(0, 4));
const birthYear = (v: unknown, c: Clock) => { const y = count(v, thisYear(c)); return y >= thisYear(c) - 120 ? y : fail('invalid'); };
const bloodOf = (v: unknown) => (v ? oneOf(v, BLOOD_GROUPS) : '');
const areaOf = (v: unknown) => oneOf(v, Object.keys(AREAS) as (keyof typeof AREAS)[]);
const SEXES = ['female', 'male', 'other'] as const;

const vitalsOf = (v: Vitals | undefined): Vitals => {
  const out: Vitals = {};
  if (v?.bp) out.bp = /^\d{2,3}\/\d{2,3}$/.test(v.bp) ? v.bp : fail('invalid');
  if (v?.pulse) out.pulse = amount(v.pulse, 300, 20);
  if (v?.temp) out.temp = amount(v.temp, 115, 80);
  if (v?.weight) out.weight = amount(v.weight, 400, 0.3);
  if (v?.spo2) out.spo2 = amount(v.spo2, 100, 30);
  return out;
};

const newBill = (s: CareState, c: Clock, me: Actor, b: Omit<Bill, 'id' | 'no' | 'staff' | 'at' | 'total'>): Bill => {
  const sum = b.lines.reduce((t, l) => t + l.amount, 0);
  if (b.discount > sum) fail('invalid');
  if (b.by === 'bkash' && !/^[A-Z0-9]{6,20}$/i.test(b.trx)) fail('invalid');
  return { ...b, id: c.id(), no: Math.max(1000, ...s.bills.filter((x) => x.orgId === b.orgId).map((x) => x.no)) + 1, total: Math.round((sum - b.discount) * 100) / 100, staff: me.name, at: c.now };
};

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

const newLabs = (c: Clock, tests: string[], base: Pick<LabJob, 'orgId' | 'rxId' | 'doctorId' | 'patientId' | 'personId' | 'patientName'>): LabJob[] =>
  tests.map((testId) => ({ ...base, id: c.id(), code: newCode('L', 5), testId, status: 'ordered', values: [], note: '', signedBy: '', at: c.now, readyAt: 0, seen: false }));
const testIds = (v: unknown) => [...new Set(some(v, 12, (x) => labTest(x as string)?.id ?? fail('invalid')))];

const saveRx: Do<'rx.save'> = (s, a, me, c) => {
  doctorOnly(me);
  const visit = byId(s.visits, a.visitId);
  if (visit.doctorId !== me.id) fail('forbidden');
  if (visit.status !== 'serving' && visit.status !== 'done') fail('invalid');
  const old = s.rxs.find((r) => r.visitId === visit.id);
  if (old?.dispensed) fail('dispensed');
  const items = some(a.items, 20, (x): RxItem => {
    const i = x as RxItem;
    const dose = some(i?.dose, 3, (n) => { const v = amount(n, 10); return Number.isInteger(v * 2) ? v : fail('invalid'); });
    if (!drugOf(i.drugId) || dose.length !== 3) fail('invalid');
    return { drugId: i.drugId, dose: dose as RxItem['dose'], days: count(i.days, 180) || fail('invalid'), food: oneOf(i.food, ['before', 'after', 'any'] as const), note: maybe(i.note, 120) };
  });
  const tests = testIds(a.tests);
  const advice = maybe(a.advice, 1000);
  if (!items.length && !tests.length && !advice) fail('invalid');
  const vitals = vitalsOf(a.vitals);
  const rx: Rx = {
    id: old?.id ?? c.id(), code: old?.code ?? newCode('RX', 8), visitId: visit.id, doctorId: me.id, patientId: visit.patientId, personId: visit.personId,
    patientName: visit.patientName, orgId: visit.orgId, date: visit.date, vitals, complaints: maybe(a.complaints, 600), findings: maybe(a.findings, 600),
    diagnosis: maybe(a.diagnosis, 200), items, tests, advice, followUp: count(a.followUp, 365), openTo: old?.openTo ?? [], dispensed: false, at: old?.at ?? c.now,
  };
  // Keep samples already taken; drop orders the doctor removed.
  const started = s.labs.filter((l) => l.rxId === rx.id && l.status !== 'ordered');
  const org = s.orgs.find((o) => o.id === visit.orgId);
  const fresh = newLabs(c, tests.filter((t) => !started.some((l) => l.testId === t)), {
    orgId: org?.modules.includes('lab') ? org.id : '', rxId: rx.id, doctorId: me.id, patientId: visit.patientId, personId: visit.personId, patientName: visit.patientName,
  });
  const patch: Patch = {
    rxs: put(s.rxs, rx), labs: [...s.labs.filter((l) => l.rxId !== rx.id || started.includes(l)), ...fresh],
    visits: s.visits.map((v) => (v === visit ? { ...v, vitals } : v)),
    doses: old ? s.doses.filter((d) => !d.key.startsWith(`${rx.id}|`)) : s.doses,
  };
  return visit.orgId ? [patch, visit.orgId, `${rx.code}`] : patch;
};

const DEFAULT_HOURS = { days: [0, 1, 2, 3, 4, 6], start: '17:00', end: '20:00', step: 15, limit: 0, leave: [], open: true };
const chamberAt = (org: Org, doctorId: string, c: Clock): Chamber => ({
  ...DEFAULT_HOURS, id: c.id(), doctorId, orgId: org.id, name: org.name, nameBn: org.name, area: org.area, lat: org.lat, lng: org.lng, fee: careDoctor(doctorId)?.fee ?? 500,
});
export const newOrg = (c: Clock, name: unknown, kind: Org['kind'], area: unknown, ownerId = ''): Org => {
  const where = areaOf(area);
  return {
    id: c.id(), name: text(name, 80), tagline: '', kind, area: where, lat: AREAS[where].lat, lng: AREAS[where].lng, tone: 'teal', plan: kind === 'hospital' ? 'hospital' : ownerId ? 'solo' : 'clinic',
    state: 'checking', ownerId, modules: ownerId ? [] : kind === 'hospital' ? [...MODULE_IDS] : ['lab', 'pharmacy'], doctors: ownerId ? [ownerId] : [], invites: [], departments: [], rooms: [],
    services: [{ id: 'reg', name: 'Registration', price: 50 }], since: c.now,
  };
};

const saveChamber: Do<'chamber.save'> = (s, { chamber: x }, me, c) => {
  doctorOnly(me);
  const old = x.id ? byId(s.chambers, x.id) : undefined;
  if (old && old.doctorId !== me.id) fail('forbidden');
  const days = [...new Set(some(x.days, 7, (d) => count(d, 6)))].sort();
  const [start, end] = [clockOf(x.start), clockOf(x.end)];
  if (!days.length || start >= end) fail('invalid');
  const area = old?.orgId ? old.area : areaOf(x.area);
  const name = old?.orgId ? old.name : text(x.name, 80);
  const moved = old?.area !== area;
  const next: Chamber = {
    id: old?.id ?? c.id(), doctorId: me.id, orgId: old?.orgId ?? '', name, nameBn: old?.name === name ? old.nameBn : name, area,
    lat: moved ? AREAS[area].lat : old!.lat, lng: moved ? AREAS[area].lng : old!.lng, fee: count(x.fee, 50_000), days, start, end,
    step: Math.max(5, count(x.step, 120)), limit: count(x.limit, 300), leave: old?.leave ?? [], open: x.open !== false,
  };
  const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  // One doctor cannot sit in two places at once.
  const clash = s.chambers.some((o) => o.id !== next.id && o.doctorId === me.id && o.open && next.open && o.days.some((d) => days.includes(d)) && mins(o.start) < mins(end) && mins(start) < mins(o.end));
  if (clash) fail('already_booked');
  return { chambers: put(s.chambers, next) };
};

const NEXT_ORDER: Record<OrderStatus, OrderStatus[]> = { placed: ['packed', 'cancelled'], packed: ['out'], out: ['delivered'], delivered: [], cancelled: [] };
const stepOrder: Do<'order.step'> = (s, a, me, c) => {
  const order = byId(s.orders, a.id);
  const status = oneOf(a.status, ['packed', 'out', 'delivered', 'cancelled'] as const);
  if (me.role === 'patient') {
    if (order.patientId !== me.id || order.status !== 'placed' || status !== 'cancelled') fail('forbidden');
    return { orders: put(s.orders, { ...order, status }) };
  }
  const { org } = need(s, me, 'pharmacy');
  if (order.orgId !== org.id) fail('not_found');
  if (!NEXT_ORDER[order.status].includes(status)) fail('invalid');
  const rx = byId(s.rxs, order.rxId);
  const log = `Order for ${rx.code}: ${status}`;
  if (status === 'packed') {
    const { stock, bill } = takeStock(s.stock, org.id, rx.items.map((i) => ({ drugId: i.drugId, qty: quantityOf(i) })), dhakaDate(c.now));
    return [{ stock, rxs: put(s.rxs, { ...rx, dispensed: true }), orders: put(s.orders, { ...order, status, total: bill.reduce((t, l) => t + l.amount, 0) }) }, org.id, log];
  }
  if (status !== 'delivered') return [{ orders: put(s.orders, { ...order, status }) }, org.id, log];
  const bill = newBill(s, c, me, { orgId: org.id, kind: 'pharmacy', patientId: order.patientId, patientName: order.patientName, lines: [{ label: `Medicines, ${rx.code}`, amount: order.total }], discount: 0, by: 'cash', trx: '' });
  return [{ orders: put(s.orders, { ...order, status }), bills: [...s.bills, bill] }, org.id, log];
};

export const isMoving = (status: TripStatus) => status === 'coming' || status === 'arrived' || status === 'riding';
const NEXT_TRIP: Partial<Record<TripStatus, TripStatus[]>> = { asked: ['cancelled'], coming: ['arrived', 'cancelled'], arrived: ['riding', 'cancelled'], riding: ['done'] };
const stepTrip: Do<'trip.step'> = (s, a, me, c) => {
  const trip = byId(s.trips, a.id);
  const status = oneOf(a.status, ['arrived', 'riding', 'done', 'cancelled'] as const);
  if (!NEXT_TRIP[trip.status]?.includes(status)) fail('invalid');
  const next = { ...trip, status, since: c.now };
  if (me.role === 'patient') {
    if (trip.patientId !== me.id || status !== 'cancelled') fail('forbidden');
    return { trips: put(s.trips, next) };
  }
  const { org, post } = need(s, me, 'ambulance');
  if (trip.orgId !== org.id) fail('not_found');
  if (post.job === 'driver' && s.vehicles.find((v) => v.id === trip.vehicleId)?.driverId !== me.id) fail('forbidden');
  const patch: Patch = { trips: put(s.trips, next) };
  if (status === 'done') {
    patch.bills = [...s.bills, newBill(s, c, me, { orgId: org.id, kind: 'ambulance', patientId: trip.patientId, patientName: trip.patientName, lines: [{ label: `Ambulance, ${trip.plate}`, amount: trip.fare }], discount: 0, by: 'cash', trx: '' })];
  }
  return [patch, org.id, `Trip ${trip.plate}: ${status}`];
};

const NEXT_LAB: Record<LabStatus, LabStatus[]> = { ordered: ['collected'], collected: ['entered'], entered: ['entered', 'collected', 'ready'], ready: [] };
const stepLab: Do<'lab.step'> = (s, a, me, c) => {
  const status = oneOf(a.status, ['collected', 'entered', 'ready'] as const);
  const { org } = need(s, me, status === 'ready' ? 'sign' : 'lab');
  const job = ofOrg(s.labs, a.id, org.id);
  if (!NEXT_LAB[job.status].includes(status)) fail('invalid');
  const next: LabJob = { ...job, status };
  if (status === 'entered') {
    next.values = some(a.values, 20, (v) => text(v, 200));
    if (next.values.length !== labTest(job.testId)!.fields.length) fail('invalid');
    next.note = maybe(a.note, 400);
  }
  if (status === 'ready') { next.signedBy = me.name; next.readyAt = c.now; }
  return [{ labs: put(s.labs, next) }, org.id, `${job.code}: ${status}`];
};

const admit: Do<'stay.admit'> = (s, a, me, c) => {
  const { org } = need(s, me, 'care');
  const ward = ofOrg(s.wards, a.wardId, org.id);
  const file = ofOrg(s.files, a.fileId, org.id);
  const bed = count(a.bed, ward.beds) || fail('invalid');
  if (s.stays.some((x) => (x.wardId === ward.id && x.bed === bed) || (x.orgId === org.id && x.fileId === file.id))) fail('already_booked');
  return [{ stays: [...s.stays, { id: c.id(), orgId: org.id, wardId: ward.id, bed, fileId: file.id, patientName: file.name, reason: maybe(a.reason, 120), at: c.now }], beds: shiftBeds(s, org.id, ward.kind, -1, c) }, org.id, `${ward.name}, bed ${bed}: admitted`];
};
/** Admitting and discharging keep the numbers patients see true. */
const shiftBeds = (s: CareState, orgId: string, kind: string, by: number, c: Clock) => {
  const b = s.beds[orgId];
  if (!b) return s.beds;
  const key = kind === 'icu' ? 'icu' : 'ward';
  const free = Math.min(b[`${key}Total`], Math.max(0, b[`${key}Free`] + by));
  return { ...s.beds, [orgId]: { ...b, [`${key}Free`]: free, updatedAt: c.now } };
};

const HANDLERS: { [T in ClinicAction['type']]: Do<T> } = {
  /* Patient ---------------------------------------------------------------- */
  'person.save': (s, { person: p }, me, c) => {
    patientOnly(me);
    const relation = oneOf(p.relation, ['self', 'child', 'parent', 'spouse', 'other'] as const);
    const mine = s.persons.filter((x) => x.ownerId === me.id);
    const id = relation === 'self' ? `self:${me.id}` : p.id ? (mine.find((x) => x.id === p.id) ?? fail('not_found')).id : c.id();
    if (mine.length >= 12 && !mine.some((x) => x.id === id)) fail('invalid');
    const next: Person = {
      id, ownerId: me.id, relation, name: text(p.name, 60), birthYear: birthYear(p.birthYear, c), sex: oneOf(p.sex, SEXES), blood: bloodOf(p.blood),
      allergies: [...new Set(some(p.allergies, 10, (x) => oneOf(x, Object.keys(ALLERGIES))))], conditions: maybe(p.conditions, 300), contactName: maybe(p.contactName, 60),
      contactPhone: p.contactPhone ? phoneOf(p.contactPhone) : '', share: p.share === true,
    };
    return { persons: put(s.persons, next) };
  },
  'person.remove': (s, a, me) => {
    const p = byId(s.persons, a.id);
    if (p.ownerId !== me.id || p.relation === 'self') fail('forbidden');
    return { persons: s.persons.filter((x) => x !== p) };
  },
  'dose.mark': (s, a, me, c) => {
    const key = text(a.key, 120);
    if (!s.rxs.some((r) => r.patientId === me.id && key.startsWith(`${r.id}|`))) fail('not_found');
    const rest = s.doses.filter((d) => d.key !== key);
    return { doses: a.status === 'clear' ? rest : [...rest, { ownerId: me.id, key, status: oneOf(a.status, ['taken', 'skipped'] as const), at: c.now }] };
  },
  'dose.times': (s, { times: t }, me) => {
    patientOnly(me);
    const times = { morning: clockOf(t?.morning), noon: clockOf(t?.noon), night: clockOf(t?.night) };
    if (!(times.morning < times.noon && times.noon < times.night)) fail('invalid');
    return { doseTimes: [...s.doseTimes.filter((x) => x.ownerId !== me.id), { ownerId: me.id, times }] };
  },
  'file.link': (s, a, me) => {
    patientOnly(me);
    const code = text(a.code, 20).toUpperCase();
    const file = s.files.find((f) => f.code === code && f.patientId.startsWith('file-')) ?? fail('bad_code');
    const move = <T extends { patientId: string }>(list: T[]) => list.map((x) => (x.patientId === file.patientId ? { ...x, patientId: me.id } : x));
    return { files: move(s.files), visits: move(s.visits), rxs: move(s.rxs), labs: move(s.labs), bills: move(s.bills), messages: move(s.messages) };
  },
  'order.place': (s, a, me, c) => {
    patientOnly(me);
    const rx = s.rxs.find((r) => r.id === a.rxId && r.patientId === me.id) ?? fail('not_found');
    const org = s.orgs.find((o) => o.id === a.orgId && o.state === 'active' && o.modules.includes('pharmacy')) ?? fail('not_found');
    if (rx.dispensed || !rx.items.length) fail('dispensed');
    if (s.orders.some((o) => o.rxId === rx.id && o.status !== 'cancelled')) fail('already_booked');
    const total = rx.items.reduce((t, i) => t + drugOf(i.drugId)!.price * quantityOf(i), 0);
    const order: MedOrder = { id: c.id(), orgId: org.id, rxId: rx.id, patientId: me.id, patientName: rx.patientName, address: text(a.address, 200), phone: phoneOf(a.phone), status: 'placed', total: Math.round(total), at: c.now };
    return { orders: [order, ...s.orders], rxs: put(s.rxs, { ...rx, openTo: [...new Set([...rx.openTo, org.id])] }) };
  },
  'order.step': stepOrder,
  'trip.ask': (s, a, me, c) => {
    patientOnly(me);
    const org = s.orgs.find((o) => o.id === a.orgId && o.state === 'active' && o.modules.includes('ambulance')) ?? fail('not_found');
    if (s.trips.some((t) => t.patientId === me.id && t.status !== 'done' && t.status !== 'cancelled')) fail('already_booked');
    const kind = oneOf(a.kind, Object.keys(VEHICLES) as (keyof typeof VEHICLES)[]);
    const from = { lat: amount(a.lat, 26.7, 20.5), lng: amount(a.lng, 92.8, 88) };
    return { trips: [{
      id: c.id(), orgId: org.id, patientId: me.id, patientName: me.name, phone: phoneOf(a.phone), pickup: text(a.pickup, 160), ...from, kind,
      vehicleId: '', driver: '', plate: '', status: 'asked', fare: fareFor(kind, roadKm(from, org)), at: c.now, since: c.now,
    }, ...s.trips] };
  },
  'trip.assign': (s, a, me, c) => {
    const { org, post } = need(s, me, 'ambulance');
    if (post.job === 'driver') fail('forbidden');
    const trip = ofOrg(s.trips, a.id, org.id);
    const vehicle = ofOrg(s.vehicles, a.vehicleId, org.id);
    if (trip.status !== 'asked') fail('invalid');
    if (!vehicle.on || s.trips.some((t) => t.vehicleId === vehicle.id && isMoving(t.status))) fail('busy_vehicle');
    const driver = s.staff.find((x) => x.id === vehicle.driverId)?.name ?? '';
    return [{ trips: put(s.trips, { ...trip, vehicleId: vehicle.id, plate: vehicle.plate, driver, status: 'coming', since: c.now }) }, org.id, `Trip given to ${vehicle.plate}`];
  },
  'trip.step': stepTrip,
  'donor.set': (s, a, me, c) => {
    patientOnly(me);
    const old = s.donors.find((d) => d.userId === me.id);
    const lastGave = a.lastGave ? dateOf(a.lastGave) : '';
    if (lastGave > dhakaDate(c.now)) fail('invalid');
    return { donors: put(s.donors, { id: old?.id ?? c.id(), userId: me.id, name: me.name, group: oneOf(a.group, BLOOD_GROUPS), area: areaOf(a.area), phone: phoneOf(a.phone), lastGave, on: a.on === true }) };
  },
  'blood.ask': (s, a, me, c) => {
    patientOnly(me);
    const donor = s.donors.find((d) => d.id === a.donorId && d.on) ?? fail('not_found');
    if (donor.userId === me.id) fail('invalid');
    if (s.bloodAsks.some((b) => b.donorId === donor.id && b.fromId === me.id && b.status === 'asked')) fail('already_booked');
    return { bloodAsks: [{ id: c.id(), donorId: donor.id, fromId: me.id, fromName: me.name, place: text(a.place, 120), status: 'asked', phone: '', at: c.now }, ...s.bloodAsks] };
  },
  'blood.answer': (s, a, me) => {
    const ask = byId(s.bloodAsks, a.id);
    const donor = byId(s.donors, ask.donorId);
    if (donor.userId !== me.id || ask.status !== 'asked') fail('forbidden');
    // The number is handed over only after the donor says yes.
    return { bloodAsks: put(s.bloodAsks, { ...ask, status: a.yes ? 'yes' : 'no', phone: a.yes ? donor.phone : '' }) };
  },
  /* Doctor ----------------------------------------------------------------- */
  'chamber.save': saveChamber,
  'chamber.leave': (s, a, me) => {
    const ch = byId(s.chambers, a.id);
    if (ch.doctorId !== me.id) fail('forbidden');
    const date = dateOf(a.date);
    return { chambers: put(s.chambers, { ...ch, leave: ch.leave.includes(date) ? ch.leave.filter((d) => d !== date) : [...ch.leave, date].sort().slice(-60) }) };
  },
  'vitals.set': (s, a, me) => {
    const visit = byId(s.visits, a.visitId);
    if (visit.doctorId !== me.id) { const { org } = need(s, me, 'care', 'desk'); if (visit.orgId !== org.id) fail('not_found'); }
    return { visits: put(s.visits, { ...visit, vitals: vitalsOf(a.vitals) }) };
  },
  'rx.save': saveRx,
  'lab.seen': (s, a, me) => {
    const job = byId(s.labs, a.id);
    if (job.doctorId !== me.id || job.status !== 'ready') fail('forbidden');
    return { labs: put(s.labs, { ...job, seen: true }) };
  },
  /* Clinic ----------------------------------------------------------------- */
  'rx.open': (s, a, me) => {
    const { org } = need(s, me, 'pharmacy', 'lab');
    const code = text(a.code, 20).toUpperCase();
    const rx = s.rxs.find((r) => r.code === code) ?? fail('bad_code');
    return [{
      rxs: put(s.rxs, { ...rx, openTo: [...new Set([...rx.openTo, org.id])] }),
      labs: s.labs.map((l) => (l.rxId === rx.id && !l.orgId && org.modules.includes('lab') && postOf(s, me)!.areas.includes('lab') ? { ...l, orgId: org.id } : l)),
    }, org.id, `Opened ${rx.code}`];
  },
  'file.save': (s, { file: f }, me, c) => {
    const { org } = need(s, me, 'desk', 'care');
    const old = f.id ? ofOrg(s.files, f.id, org.id) : undefined;
    const id = old?.id ?? c.id();
    const next = {
      id, orgId: org.id, name: text(f.name, 60), phone: phoneOf(f.phone), birthYear: birthYear(f.birthYear, c), sex: oneOf(f.sex, SEXES), blood: bloodOf(f.blood),
      code: old?.code ?? newCode('PT', 8), patientId: old?.patientId ?? `file-${id}`, at: old?.at ?? c.now,
    };
    return [{ files: put(s.files, next) }, org.id, `Patient card ${next.code}`];
  },
  'desk.book': (s, a, me, c) => {
    const { org } = need(s, me, 'desk');
    const file = ofOrg(s.files, a.fileId, org.id);
    const ch = ofOrg(s.chambers, a.chamberId, org.id);
    const date = dhakaDate(c.now);
    if (ch.leave.includes(date) || !ch.open || s.presence[ch.doctorId]?.status === 'leave') fail('on_leave');
    const today = s.visits.filter((v) => v.chamberId === ch.id && v.date === date && v.status !== 'cancelled');
    if (ch.limit && today.length >= ch.limit) fail('day_full');
    if (today.some((v) => v.patientId === file.patientId && v.patientName === file.name && v.status !== 'done')) fail('already_booked');
    const serial = Math.max(slotsOn(ch, date).length, ...today.map((v) => v.serial)) + 1;
    const visit: Visit = {
      id: c.id(), doctorId: ch.doctorId, patientId: file.patientId, patientName: file.name, mode: 'chamber', date, time: dhakaClock(c.now), serial, fee: ch.fee,
      status: 'booked', createdAt: c.now, chamberId: ch.id, orgId: org.id, personId: '', arrived: true, walkIn: true,
    };
    return [{ visits: [...s.visits, visit] }, org.id, `Serial ${serial} for ${careDoctor(ch.doctorId)?.name[0] ?? 'doctor'}`];
  },
  'desk.arrive': (s, a, me) => {
    const { org } = need(s, me, 'desk');
    const visit = ofOrg(s.visits, a.visitId, org.id);
    if (visit.status !== 'booked') fail('invalid');
    return [{ visits: put(s.visits, { ...visit, arrived: !visit.arrived }) }, org.id, `Serial ${visit.serial}: ${visit.arrived ? 'not here' : 'arrived'}`];
  },
  'bill.make': (s, a, me, c) => {
    const { org } = need(s, me, 'money');
    const who = a.visitId ? ofOrg(s.visits, a.visitId, org.id) : ofOrg(s.files, a.fileId, org.id);
    const lines = some(a.lines, 30, (x) => { const l = x as Bill['lines'][number]; return { label: text(l?.label, 80), amount: amount(l?.amount, 1_000_000) }; });
    if (!lines.length) fail('invalid');
    const bill = newBill(s, c, me, { orgId: org.id, kind: 'desk', patientId: who.patientId, patientName: 'patientName' in who ? who.patientName : who.name, lines, discount: amount(a.discount, 1_000_000), by: oneOf(a.by, ['cash', 'bkash', 'card'] as const), trx: maybe(a.trx, 20) });
    return [{ bills: [...s.bills, bill] }, org.id, `Bill ${bill.no}, ${bill.total} taka`];
  },
  'lab.order': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'lab');
    if (!org.modules.includes('lab')) fail('plan_limit');
    const file = ofOrg(s.files, a.fileId, org.id);
    const tests = testIds(a.tests);
    if (!tests.length) fail('invalid');
    return [{ labs: [...s.labs, ...newLabs(c, tests, { orgId: org.id, rxId: '', doctorId: '', patientId: file.patientId, personId: '', patientName: file.name })] }, org.id, `${tests.length} tests ordered`];
  },
  'lab.step': stepLab,
  'stock.add': (s, a, me, c) => {
    const { org } = need(s, me, 'pharmacy');
    const drug = drugOf(a.drugId) ?? fail('invalid');
    const expiry = dateOf(a.expiry);
    if (expiry <= dhakaDate(c.now)) fail('invalid');
    const row = { id: c.id(), orgId: org.id, drugId: drug.id, batch: text(a.batch, 30), expiry, qty: count(a.qty, 1_000_000) || fail('invalid'), price: amount(a.price, 100_000, 0.01) };
    return [{ stock: [...s.stock, row] }, org.id, `${drug.brand} +${row.qty}`];
  },
  'sale.make': (s, a, me, c) => {
    const { org } = need(s, me, 'pharmacy');
    const lines = some(a.lines, 30, (x) => { const l = x as { drugId: string; qty: number }; return { drugId: drugOf(l?.drugId)?.id ?? fail('invalid'), qty: count(l.qty, 10_000) || fail('invalid') }; });
    if (!lines.length) fail('invalid');
    const rx = a.rxId ? s.rxs.find((r) => r.id === a.rxId && r.openTo.includes(org.id)) ?? fail('not_found') : undefined;
    if (rx?.dispensed) fail('dispensed');
    const { stock, bill: sold } = takeStock(s.stock, org.id, lines, dhakaDate(c.now));
    const bill = newBill(s, c, me, { orgId: org.id, kind: 'pharmacy', patientId: rx?.patientId ?? '', patientName: rx?.patientName ?? (maybe(a.name, 60) || 'Walk-in'), lines: sold, discount: 0, by: oneOf(a.by, ['cash', 'bkash', 'card'] as const), trx: maybe(a.trx, 20) });
    return [{ stock, bills: [...s.bills, bill], rxs: rx ? put(s.rxs, { ...rx, dispensed: true }) : s.rxs }, org.id, `Sale ${bill.no}${rx ? `, ${rx.code}` : ''}`];
  },
  'vehicle.save': (s, { vehicle: v }, me, c) => {
    const { org, post } = need(s, me, 'ambulance');
    if (post.job === 'driver') fail('forbidden');
    const old = v.id ? ofOrg(s.vehicles, v.id, org.id) : undefined;
    if (v.driverId && !s.staff.some((x) => x.id === v.driverId && x.orgId === org.id && x.job === 'driver')) fail('invalid');
    const next = { id: old?.id ?? c.id(), orgId: org.id, plate: text(v.plate, 30), kind: oneOf(v.kind, Object.keys(VEHICLES) as (keyof typeof VEHICLES)[]), driverId: v.driverId || '', on: v.on === true };
    return [{ vehicles: put(s.vehicles, next) }, org.id, `Ambulance ${next.plate}`];
  },
  'ward.save': (s, { ward: w }, me, c) => {
    const { org } = need(s, me, 'setup');
    if (!org.modules.includes('wards')) fail('plan_limit');
    const old = w.id ? ofOrg(s.wards, w.id, org.id) : undefined;
    const beds = count(w.beds, 500) || fail('invalid');
    if (old && s.stays.some((x) => x.wardId === old.id && x.bed > beds)) fail('invalid');
    const next = { id: old?.id ?? c.id(), orgId: org.id, name: text(w.name, 60), kind: oneOf(w.kind, ['icu', 'ward', 'cabin'] as const), beds, price: count(w.price, 500_000) };
    return [{ wards: put(s.wards, next) }, org.id, `Ward ${next.name}`];
  },
  'stay.admit': admit,
  'stay.leave': (s, a, me, c) => {
    const { org } = need(s, me, 'care');
    const stay = ofOrg(s.stays, a.id, org.id);
    const ward = byId(s.wards, stay.wardId);
    return [{ stays: s.stays.filter((x) => x !== stay), beds: shiftBeds(s, org.id, ward.kind, 1, c) }, org.id, `${ward.name}, bed ${stay.bed}: discharged`];
  },
  'org.save': (s, { patch: p }, me) => {
    const { org } = need(s, me, 'setup');
    const names = (v: unknown) => [...new Set(some(v, 60, (x) => text(x, 60)))];
    const modules = p.modules ? [...new Set(some(p.modules, 4, (m) => oneOf(m, MODULE_IDS)))] : org.modules;
    if (modules.length && !PLANS[org.plan].modules) fail('plan_limit');
    const next: Org = {
      ...org, modules,
      name: p.name === undefined ? org.name : text(p.name, 80),
      tagline: p.tagline === undefined ? org.tagline : maybe(p.tagline, 120),
      tone: p.tone === undefined ? org.tone : oneOf(p.tone, Object.keys(ORG_TONES)),
      departments: p.departments ? names(p.departments) : org.departments,
      rooms: p.rooms ? names(p.rooms) : org.rooms,
      services: p.services ? some(p.services, 100, (x) => { const l = x as Org['services'][number]; return { id: text(l?.id, 60), name: text(l?.name, 80), price: count(l?.price, 1_000_000) }; }) : org.services,
    };
    return [{ orgs: put(s.orgs, next) }, org.id, 'Settings changed'];
  },
  'org.plan': (s, a, me) => {
    const { org } = need(s, me, 'setup');
    const plan = oneOf(a.plan, ['solo', 'clinic', 'hospital'] as const);
    const cap = PLANS[plan];
    if (org.doctors.length > cap.doctors || s.staff.filter((x) => x.orgId === org.id && x.active).length > cap.staff || (org.modules.length && !cap.modules)) fail('plan_limit');
    return [{ orgs: put(s.orgs, { ...org, plan }) }, org.id, `Plan: ${plan}`];
  },
  'org.clinic': (s, a, me, c) => {
    doctorOnly(me);
    if (s.orgs.some((o) => o.ownerId === me.id)) fail('already_booked');
    const org = newOrg(c, a.name, 'clinic', a.area, me.id);
    // Hours start closed, so they cannot clash with a chamber already running.
    return [{ orgs: [...s.orgs, org], chambers: [...s.chambers, { ...chamberAt(org, me.id, c), open: false }] }, org.id, 'Clinic opened'];
  },
  'org.invite': (s, a, me) => {
    const { org } = need(s, me, 'setup');
    if (!CARE_DOCTORS.some((d) => d.id === a.doctorId) || org.doctors.includes(a.doctorId)) fail('invalid');
    if (org.doctors.length + org.invites.length >= PLANS[org.plan].doctors) fail('plan_limit');
    return [{ orgs: put(s.orgs, { ...org, invites: [...new Set([...org.invites, a.doctorId])] }) }, org.id, `Invited ${careDoctor(a.doctorId)!.name[0]}`];
  },
  'org.answer': (s, a, me, c) => {
    doctorOnly(me);
    const org = s.orgs.find((o) => o.id === a.orgId && o.invites.includes(me.id)) ?? fail('not_found');
    const invites = org.invites.filter((x) => x !== me.id);
    if (!a.yes) return [{ orgs: put(s.orgs, { ...org, invites }) }, org.id, `${me.name} declined`];
    return [{ orgs: put(s.orgs, { ...org, invites, doctors: [...org.doctors, me.id] }), chambers: [...s.chambers, { ...chamberAt(org, me.id, c), open: false }] }, org.id, `${me.name} joined`];
  },
  'org.drop': (s, a, me) => {
    const { org } = need(s, me, 'setup');
    if (org.ownerId === a.doctorId) fail('forbidden');
    return [{
      orgs: put(s.orgs, { ...org, doctors: org.doctors.filter((d) => d !== a.doctorId), invites: org.invites.filter((d) => d !== a.doctorId) }),
      chambers: s.chambers.map((x) => (x.orgId === org.id && x.doctorId === a.doctorId ? { ...x, open: false } : x)),
    }, org.id, `Removed ${careDoctor(a.doctorId)?.name[0] ?? 'doctor'}`];
  },
  'staff.add': (s, a, me, c) => {
    const { org } = need(s, me, 'setup');
    if (s.staff.filter((x) => x.orgId === org.id && x.active).length >= PLANS[org.plan].staff) fail('plan_limit');
    const job = oneOf(a.job, Object.keys(JOBS) as (keyof typeof JOBS)[]);
    return [{ staff: [...s.staff, { id: c.id(), orgId: org.id, name: text(a.name, 60), job, areas: JOBS[job].areas, active: true }] }, org.id, `Added ${JOBS[job].name[0].toLowerCase()}`];
  },
  'staff.set': (s, a, me) => {
    const { org } = need(s, me, 'setup');
    const x = ofOrg(s.staff, a.id, org.id);
    if (x.id === me.id) fail('forbidden');
    const active = a.active === true;
    if (active && !x.active && s.staff.filter((y) => y.orgId === org.id && y.active).length >= PLANS[org.plan].staff) fail('plan_limit');
    return [{ staff: put(s.staff, { ...x, active, areas: [...new Set(some(a.areas, 8, (v) => oneOf(v, JOBS.admin.areas)))] }) }, org.id, `${x.name}: ${active ? 'access changed' : 'access removed'}`];
  },
  'tenant.set': (s, a, me) => {
    if (me.role !== 'super') fail('forbidden');
    const org = byId(s.orgs, a.orgId);
    const state = oneOf(a.state, ['active', 'suspended'] as const);
    return [{ orgs: put(s.orgs, { ...org, state }) }, org.id, `Clinic ${state}`];
  },
};

const AUDIT_KEEP = 2000;
export const isClinicAction = (a: { type: string }): a is ClinicAction => Object.hasOwn(HANDLERS, a.type);
export const clinicPatch = (s: CareState, a: ClinicAction, me: Actor, c: Clock): Patch => {
  const out = (HANDLERS[a.type] as Do<typeof a.type>)(s, a as never, me, c);
  if (!Array.isArray(out)) return out;
  const [patch, orgId, about] = out;
  return { ...patch, audit: [{ id: c.id(), orgId, who: me.name, what: a.type, about, at: c.now }, ...s.audit].slice(0, AUDIT_KEEP) };
};
