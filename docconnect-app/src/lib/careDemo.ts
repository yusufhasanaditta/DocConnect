import { CARE_DOCTORS, DEMO_IDS, careDoctor, careHospital } from '../data/careData.ts';
import { DEMO_DOCTOR_IDS, DEMO_HOSPITAL_IDS } from './careEngine.ts';
import { dhakaDate, mainChamber, plusDays, slotTime, slotsOn } from './careSlots.ts';
import { DEMO_STAFF, NODI, OWN_CLINIC, RIDES, openCall, sampleHistory, seedClinic } from './clinicSeed.ts';
import type { Actor, Beds, CareState, DoctorStatus, Presence, Referral, ReferralStep, Review, Role, Visit } from './careTypes.ts';
import type { ClinicState, OrderStatus, Trip, TripStatus } from './clinicTypes.ts';

/** Invented starting data, and the small changes that keep a demo moving.
 *  A real deployment uses neither. */

const HOUR = 3_600_000;
const STARTING: DoctorStatus[] = ['now', 'chamber', 'now', 'now', 'chamber', 'now', 'chamber', 'leave', 'now', 'chamber', 'off', 'now'];

const presence = (status: DoctorStatus, i: number, today: string): Presence => ({
  status, serving: status === 'chamber' ? 3 + (i % 5) : 0, waiting: status === 'chamber' ? 2 + (i % 4) : 0,
  delay: i % 6 === 1 ? 15 : 0, video: Boolean(CARE_DOCTORS[i].videoFee) && status === 'now', session: today,
});

const BEDS: Record<string, Omit<Beds, 'updatedAt'>> = {
  greenlife: { icuFree: 3, icuTotal: 24, wardFree: 41, wardTotal: 500, ambulances: 4, emergency: 'open' },
  popular: { icuFree: 0, icuTotal: 30, wardFree: 12, wardTotal: 620, ambulances: 2, emergency: 'busy' },
  surma: { icuFree: 6, icuTotal: 18, wardFree: 22, wardTotal: 140, ambulances: 3, emergency: 'open' },
  korobi: { icuFree: 2, icuTotal: 12, wardFree: 19, wardTotal: 180, ambulances: 2, emergency: 'open' },
  tetulia: { icuFree: 1, icuTotal: 16, wardFree: 8, wardTotal: 150, ambulances: 5, emergency: 'busy' },
  kashful: { icuFree: 4, icuTotal: 14, wardFree: 33, wardTotal: 220, ambulances: 2, emergency: 'open' },
  buriganga: { icuFree: 0, icuTotal: 6, wardFree: 0, wardTotal: 120, ambulances: 1, emergency: 'full' },
};

/** The demo doctor's next chamber day, with a queue already waiting. */
const seedVisits = (now: number): Visit[] => {
  const doctor = careDoctor(DEMO_IDS.doctor)!;
  const today = dhakaDate(now);
  const date = Array.from({ length: 7 }, (_, i) => plusDays(today, i))
    .find((d) => slotsOn(doctor, d).length && slotTime(d, doctor.start) > now)!;
  return ['Patient A', 'Patient B', 'Patient C', 'Patient D'].map((patientName, i) => ({
    id: `seed-v${i}`, doctorId: doctor.id, patientId: `seed-p${i}`, patientName, mode: i === 2 ? 'video' : 'chamber',
    date, time: slotsOn(doctor, date)[i], serial: i + 1, fee: i === 2 ? doctor.videoFee! : doctor.fee, status: 'booked', createdAt: now - (i + 2) * HOUR,
    chamberId: mainChamber(doctor.id), orgId: OWN_CLINIC, personId: '',
  }));
};

const referral = (id: string, code: string, fromId: string, toId: string, urgency: Referral['urgency'], note: string, steps: ReferralStep[], now: number, reply = ''): Referral => ({
  id, code, fromId, toId, urgency, note, reply, patientId: '', steps: steps.map((step, i) => ({ step, at: now - (steps.length - i) * 9 * HOUR })),
});

const seedReferrals = (now: number): Referral[] => [
  referral('seed-r1', 'DC-K7M2QX', 'habib', DEMO_IDS.doctor, 'URGENT', 'Adult, six weeks of tiredness and thirst. Random glucose 17. Please start treatment and arrange follow-up.', ['sent'], now),
  referral('seed-r2', 'DC-H4TR9W', DEMO_IDS.doctor, 'tania', 'URGENT', 'Middle-aged adult with chest tightness on climbing stairs. Resting ECG normal. Please assess for ischaemia.', ['sent', 'accepted'], now),
  referral('seed-r3', 'DC-P3VN6C', DEMO_IDS.doctor, 'zahid', 'ROUTINE', 'Cough for two months, no weight loss. Chest X-ray clear. Please do spirometry.', ['sent', 'accepted', 'booked', 'seen', 'replied'], now, 'Spirometry shows mild asthma. Started a low-dose inhaler. Back to you for review in six weeks.'),
];

const REVIEWS: [string, number, string][] = [
  ['farhana', 5, 'Listened to everything and wrote the plan down for me.'],
  ['farhana', 5, 'The live queue meant I waited ten minutes, not two hours.'],
  ['tania', 5, 'Did the ECG on the spot and explained each line.'],
  ['nusrat', 5, 'Very patient with a crying toddler.'],
  ['habib', 4, 'Careful doctor. The waiting room gets full.'],
  ['shirin', 5, 'Kind and clear all through my pregnancy.'],
  ['kamal', 4, 'Found the cause of my headaches in one visit.'],
  ['lubna', 5, 'Never felt rushed.'],
];
const seedReviews = (now: number): Review[] => REVIEWS.map(([doctorId, stars, text], i) => ({
  id: `seed-w${i}`, doctorId, patientId: `seed-p${i}`, visitId: '', stars, text, at: now - (i * 3 + 2) * 24 * HOUR,
}));

export const seedState = (now: number): CareState => {
  const today = dhakaDate(now);
  const { visits, ...clinic } = seedClinic(now);
  return {
    seededOn: today,
    presence: Object.fromEntries(CARE_DOCTORS.map((d, i) => [d.id, presence(STARTING[i % STARTING.length], i, today)])),
    beds: Object.fromEntries(Object.entries(BEDS).map(([id, b]) => [id, { ...b, updatedAt: now }])),
    visits: [...seedVisits(now), ...visits], referrals: seedReferrals(now), messages: [], reviews: seedReviews(now), follows: [], alerts: [], ...clinic,
  };
};

const isSample = (x: object) => 'id' in x && typeof x.id === 'string' && x.id.startsWith('seed-');
const own = <T extends object>(list: T[]) => list.filter((x) => !isSample(x));
/** Lists where a demo gets new samples each day and people keep their own. */
const RENEWED = ['visits', 'reviews', 'referrals', 'staff', 'persons', 'files', 'rxs', 'labs', 'stock', 'bills', 'orders', 'vehicles', 'trips', 'wards', 'stays', 'donors', 'audit', 'stockMoves', 'shifts', 'given', 'wardNotes', 'expenses', 'vitalLogs', 'supplies', 'purchases', 'holds', 'bedMarks', 'pastStays', 'workers', 'priceLog', 'closings', 'tokens', 'jobs', 'applies'] as const satisfies (keyof CareState)[];

/** Yesterday's sample queue is no use today. Swaps the samples, keeps the rest. */
export const freshen = (s: CareState, now: number): CareState => {
  if (s.seededOn === dhakaDate(now)) return s;
  const fresh = seedState(now);
  const guests = now - 2 * 86_400_000;
  const accounts = [...own(s.accounts).filter((x) => !x.id.startsWith('guest-') || x.at > guests), ...fresh.accounts];
  const lists = Object.fromEntries(RENEWED.map((k) => [k, [...own<object>(s[k]), ...fresh[k]]]));
  // Sample clinics added since this state was first saved.
  const orgs = [...s.orgs, ...fresh.orgs.filter((o) => !s.orgs.some((x) => x.id === o.id))];
  return { ...s, orgs, seededOn: fresh.seededOn, presence: fresh.presence, beds: fresh.beds, alerts: s.alerts.filter((a) => a.status !== 'closed'), accounts, ...lists } as CareState;
};

/** What a real deployment starts from: the directory, and no invented people. */
export const withoutSamples = (s: CareState): CareState =>
  ({ ...s, accounts: own(s.accounts), rxKits: own(s.rxKits), pins: own(s.pins), ...Object.fromEntries(RENEWED.map((k) => [k, own<object>(s[k])])) }) as CareState;

/** Fills in what records saved by an older version do not have yet. */
const fill = <T extends object>(list: T[], rest: (x: T) => Partial<T>): T[] => list.map((x) => ({ ...rest(x), ...x }));
/** Before owners were marked, whoever opened the clinic was its first admin. */
const withOwners = (s: CareState): CareState => {
  const missing = new Set(s.staff.map((x) => x.orgId).filter((id) => !s.staff.some((x) => x.orgId === id && x.main)));
  if (!missing.size) return s;
  return { ...s, staff: s.staff.map((x) => (x.job === 'admin' && missing.delete(x.orgId) ? { ...x, main: true } : x)) };
};
export const upgrade = (old: CareState): CareState => {
  const s = withOwners(withChambers(old));
  if (s.orgs.every((o) => o.domain) && s.bills.every((b) => b.paid !== undefined)) return s;
  return {
    ...s,
    orgs: fill(s.orgs, (o) => ({ regNo: '', domain: `${o.id.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30)}.com` })),
    staff: fill(s.staff, (x) => ({ username: `${x.id.slice(0, 8)}@${s.orgs.find((o) => o.id === x.orgId)?.domain ?? 'clinic.com'}` })),
    chambers: fill(s.chambers, () => ({ extra: {} })), persons: fill(s.persons, () => ({ phone: '', onSos: false, onSurgery: false })),
    labs: fill(s.labs, () => ({ fileId: '', told: '' })), stock: fill(s.stock, () => ({ cost: 0 })), orders: fill(s.orders, () => ({ mode: 'home' })),
    bills: fill(s.bills, (b) => ({ paid: b.total, refunded: 0, refundWhy: '' })), stays: fill(s.stays, () => ({ chart: [] })),
    trips: fill(s.trips, (t) => ({ toName: '', toLat: t.lat, toLng: t.lng, driverId: '', stars: 0 })), bloodAsks: s.bloodAsks.map((b) => ({ ...b, phone: '' })),
  };
};

/** Visits saved before chambers existed belong to the doctor's main one. */
const withChambers = (s: CareState): CareState => (s.visits.every((v) => v.chamberId) ? s : {
  ...s, visits: s.visits.map((v) => (v.chamberId ? v : { ...v, chamberId: mainChamber(v.doctorId), orgId: s.chambers.find((c) => c.id === mainChamber(v.doctorId))?.orgId ?? '', personId: '' })),
});

/** Who a demo visitor becomes on each side. Staff can pick a job to try. */
export const demoPerson = (side: Role, as?: unknown): Actor => {
  const staff = DEMO_STAFF.find((x) => x.id === as) ?? DEMO_STAFF[0];
  const doctor = (typeof as === 'string' && careDoctor(as)) || careDoctor(DEMO_IDS.doctor)!;
  const names: Record<Role, string> = { patient: 'Guest patient', doctor: doctor.name[0], hospital: careHospital(DEMO_IDS.hospital)!.name[0], staff: staff.name, super: 'Platform admin' };
  return { id: side === 'staff' ? staff.id : side === 'doctor' ? doctor.id : DEMO_IDS[side], role: side, name: names[side] };
};

export const addSampleHistory = (s: CareState, me: Actor, now: number, id: () => string): CareState => {
  if (me.role !== 'patient' || s.rxs.some((r) => r.patientId === me.id)) return s;
  const { visit, rx, labs, bills } = sampleHistory(now, id, me);
  return { ...s, visits: [...s.visits, visit], rxs: [...s.rxs, rx], labs: [...s.labs, ...labs], bills: [...s.bills, ...bills] };
};

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const step = (value: number, max: number) => Math.min(max, Math.max(0, value + pick([-1, 1])));
const REPLY_AFTER = 4_000;

/** Hospitals nobody is signed in to answer by themselves. The sample hospital
 *  waits a while first, so that its own staff can answer. */
const NEXT_TRIP: Partial<Record<TripStatus, TripStatus>> = { asked: 'coming', coming: 'arrived', arrived: 'riding', riding: 'done' };
const NEXT_ORDER: Partial<Record<OrderStatus, OrderStatus>> = { placed: 'packed', packed: 'out', out: 'delivered' };
const TRIP_WAIT: Partial<Record<TripStatus, number>> = { asked: 12_000, coming: 60_000, arrived: 15_000, riding: 60_000 };
/** Longer when a person in the demo could be the one to answer. */
const STAFFED_WAIT = 4 * 60_000;
const moveClinics = (s: CareState, now: number): Partial<ClinicState> => {
  const patch: Partial<ClinicState> = {};
  const staffed = (t: Trip) => t.orgId === NODI || s.shifts.some((x) => x.id === t.driverId) || (!t.orgId && s.shifts.length > 0);
  const moved = s.trips.map((t) => {
    const status = NEXT_TRIP[t.status];
    if (!status || isSample(t) || now - t.since < (staffed(t) ? STAFFED_WAIT : TRIP_WAIT[t.status]!)) return t;
    return { ...t, status, since: now, orgId: t.orgId || RIDES, driver: t.driver || 'Sample driver', plate: t.plate || 'Dhaka Metro CHA 00-0000' };
  });
  // Somebody is at the wheel and nothing is ringing: send them a sample call.
  const ring = s.shifts.length > 0 && !moved.some((t) => t.status === 'asked' && !t.orgId) && Math.random() < 0.3;
  const trips = ring ? [openCall(`seed-t${now}`, now, Math.floor(now / 1000)), ...moved] : moved;
  if (trips.some((t, i) => t !== s.trips[i])) patch.trips = trips;
  const orders = s.orders.map((o) => {
    const status = NEXT_ORDER[o.status];
    return o.orgId === NODI || !status || now - o.at < 20_000 * (Object.keys(NEXT_ORDER).indexOf(o.status) + 1) ? o : { ...o, status };
  });
  if (orders.some((o, i) => o !== s.orders[i])) {
    patch.orders = orders;
    patch.rxs = s.rxs.map((r) => (!r.dispensed && orders.some((o) => o.rxId === r.id && o.status !== 'placed' && o.status !== 'cancelled') ? { ...r, dispensed: true } : r));
  }
  const asks = s.bloodAsks.map((b) => {
    const donor = b.status === 'asked' && now - b.at > REPLY_AFTER ? s.donors.find((d) => d.id === b.donorId && isSample(d)) : undefined;
    return donor ? { ...b, status: 'yes' as const } : b;
  });
  // Sample relatives say yes by themselves, so the whole path can be tried.
  const links = s.links.map((x) => (x.status === 'asked' && x.toId.startsWith('seed-u') && now - x.at > REPLY_AFTER ? { ...x, status: 'yes' as const, toShare: ['card' as const, 'medicines' as const] } : x));
  if (links.some((x, i) => x !== s.links[i])) patch.links = links;
  if (asks.some((b, i) => b !== s.bloodAsks[i])) patch.bloodAsks = asks;
  return patch;
};

/** One small change to the people and hospitals nobody is signed in as. */
export const demoTick = (s: CareState, now: number): CareState => {
  const doctorId = pick(DEMO_DOCTOR_IDS);
  const p = s.presence[doctorId];
  const moved: Presence = p.status === 'chamber'
    ? { ...p, serving: p.serving + 1, waiting: Math.max(0, p.waiting - pick([0, 1])), status: p.waiting ? 'chamber' : 'now', video: !p.waiting && Boolean(careDoctor(doctorId)?.videoFee) }
    : p.status === 'now' && Math.random() < 0.4 ? { ...p, status: 'chamber', serving: 1, waiting: pick([1, 2, 3]), video: false } : p;
  const hospitalId = pick(DEMO_HOSPITAL_IDS);
  const b = s.beds[hospitalId];
  const icuFree = step(b.icuFree, b.icuTotal);

  return {
    ...s,
    presence: { ...s.presence, [doctorId]: moved },
    beds: { ...s.beds, [hospitalId]: { ...b, icuFree, wardFree: step(b.wardFree, b.wardTotal), emergency: b.emergency === 'full' ? 'full' : icuFree ? 'open' : 'busy', updatedAt: now } },
    ...moveClinics(s, now),
    referrals: s.referrals.map((r) => (r.toId !== DEMO_IDS.doctor && r.steps.length === 1 && now - r.steps[0].at > REPLY_AFTER
      ? { ...r, steps: [...r.steps, { step: 'accepted', at: now }] } : r)),
  };
};
