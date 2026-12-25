import { ADMIN } from './adminRules.ts';
import { CARE_DOCTORS, AREAS, careDoctor } from '../data/careData.ts';
import { ALLERGIES } from '../data/drugs.ts';
import { labTest } from '../data/labTests.ts';
import { BLOOD_GROUPS, JOBS, MODULE_IDS, ORG_TONES, PLANS, PLANS_FOR, VEHICLES } from '../data/plans.ts';
import { amount, clockOf, count, dateOf, fail, maybe, newCode, oneOf, phoneOf, some, text, type Clock } from './careRules.ts';
import { dhakaClock, dhakaDate, slotsOn } from './careSlots.ts';
import type { Actor, CareState, Visit } from './careTypes.ts';
import { SEXES, allows, isOff, linesOf, movePatient, rawPost, areaOf, birthYear, bloodOf, byId, doctorOnly, logVitals, moved, need, needMain, newBill, ofOrg, patientOnly, postOf, put, takeStock, vitalsOf, type Do, type Patch } from './clinicCore.ts';
import { BEDS } from './bedRules.ts';
import { LAB, menuOf } from './labRules.ts';
import { LINES, checkPlace, feeFor, feeLog, reasonOf } from './lineRules.ts';
import { LINKS } from './linkRules.ts';
import { SELF, itemOf } from './selfRules.ts';
import { SHOP } from './shopRules.ts';
import { EXTRA } from './clinicExtra.ts';
import type { Area, Chamber, ClinicAction, LabJob, MedOrder, Org, OrgKind, OrderStatus, Person, Rx, RxItem } from './clinicTypes.ts';
import { itemDrug, quantityOf } from './medicine.ts';
import { TRIPS } from './tripRules.ts';

export { postOf, takeStock };

/** Rules for running a clinic. Like the care rules, these know nothing of
 *  storage or network. */

const newLabs = (s: CareState, c: Clock, me: Actor, tests: string[], base: Pick<LabJob, 'orgId' | 'rxId' | 'doctorId' | 'patientId' | 'personId' | 'patientName'>): LabJob[] =>
  tests.map((testId) => ({ ...base, id: c.id(), code: newCode('L', 5), testId, status: 'ordered', values: [], note: '', signedBy: '', at: c.now, readyAt: 0, seen: false, fileId: '', told: '', test: frozen(s, base.orgId, testId), log: [{ what: 'ordered', by: me.name, at: c.now }] }));
/** Name, fields and price as they are today, without the lab's own notes. */
const frozen = (s: CareState, orgId: string, id: string) => { const { id: key, name, sample, price, hours, fields } = menuOf(s, orgId, true).find((x) => x.id === id) ?? labTest(id)!; return { id: key, name, sample, price, hours, fields }; };
/** Only what the lab offers. A test already on the paper may stay. */
const testIds = (s: CareState, orgId: string, v: unknown, was: string[] = []) => {
  const menu = orgId ? new Set([...menuOf(s, orgId).map((x) => x.id), ...was]) : undefined;
  return [...new Set(some(v, 20, (x) => (labTest(x as string) && (!menu || menu.has(x as string)) ? (x as string) : fail('invalid'))))];
};

const saveRx: Do<'rx.save'> = (s, a, me, c) => {
  doctorOnly(me);
  const visit = byId(s.visits, a.visitId);
  if (visit.doctorId !== me.id) fail('forbidden');
  if (visit.status !== 'serving' && visit.status !== 'done') fail('invalid');
  const old = s.rxs.find((r) => r.visitId === visit.id);
  if (old?.dispensed || Object.keys(old?.shop?.gave ?? {}).length) fail('dispensed');
  const items = some(a.items, 20, (x): RxItem => itemOf(x, old?.items));
  const chamber = s.chambers.find((x) => x.id === visit.chamberId);
  const lab = s.orgs.find((o) => o.id === visit.orgId && o.modules.includes('lab'));
  const tests = testIds(s, lab?.id ?? '', a.tests, old?.tests);
  const advice = maybe(a.advice, 1000);
  if (!items.length && !tests.length && !advice) fail('invalid');
  const vitals = vitalsOf(a.vitals);
  const rx: Rx = {
    id: old?.id ?? c.id(), code: old?.code ?? newCode('RX', 8), visitId: visit.id, doctorId: me.id, patientId: visit.patientId, personId: visit.personId,
    patientName: visit.patientName, orgId: visit.orgId, date: visit.date, vitals, complaints: maybe(a.complaints, 600), findings: maybe(a.findings, 600),
    diagnosis: maybe(a.diagnosis, 200), items, tests, advice, followUp: count(a.followUp, 365), openTo: old?.openTo ?? [], dispensed: false, at: old?.at ?? c.now, history: maybe(a.history, 600),
    more: some(a.more ?? [], 12, (x) => { const m = x as { title: string; text: string }; return { title: text(m?.title, 60), text: text(m.text, 600) }; }),
    place: old?.place ?? (chamber && { chamberId: chamber.id, name: chamber.name, nameBn: chamber.nameBn, area: chamber.area, room: chamber.room ?? '' }),
  };
  // Keep samples already taken; drop orders the doctor removed.
  const started = s.labs.filter((l) => l.rxId === rx.id && l.status !== 'ordered');
  const fresh = newLabs(s, c, me, tests.filter((t) => !started.some((l) => l.testId === t)), {
    orgId: lab?.id ?? '', rxId: rx.id, doctorId: me.id, patientId: visit.patientId, personId: visit.personId, patientName: visit.patientName,
  });
  const patch: Patch = {
    drafts: s.drafts.filter((x) => x.id !== visit.id), rxs: put(s.rxs, rx), labs: [...s.labs.filter((l) => l.rxId !== rx.id || started.includes(l)), ...fresh],
    visits: s.visits.map((v) => (v === visit ? { ...v, vitals } : v)), vitalLogs: logVitals(s, c, me, { patientId: visit.patientId, personId: visit.personId, orgId: visit.orgId, visitId: visit.id, place: chamber?.name ?? '' }, vitals),
    doseShifts: old ? s.doseShifts.filter((d) => !d.line.startsWith(`${rx.id}|`)) : s.doseShifts,
    doses: old ? s.doses.filter((d) => !d.key.startsWith(`${rx.id}|`)) : s.doses,
  };
  return visit.orgId ? [patch, visit.orgId, `${rx.code}`] : patch;
};

const DEFAULT_HOURS = { days: [0, 1, 2, 3, 4, 6], start: '17:00', end: '20:00', step: 15, limit: 0, leave: [], extra: {}, open: true };
const chamberAt = (org: Org, doctorId: string, c: Clock): Chamber => ({
  ...DEFAULT_HOURS, id: c.id(), doctorId, orgId: org.id, name: org.name, nameBn: org.name, area: org.area, lat: org.lat, lng: org.lng, fee: careDoctor(doctorId)?.fee ?? 500,
});
/** popularhospital.com for "Popular Hospital", with a number when it is taken. */
export const domainFor = (name: string, orgs: Org[]) => {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30) || 'clinic';
  for (let n = 1; ; n++) {
    const domain = `${base}${n > 1 ? n : ''}.com`;
    if (!orgs.some((o) => o.domain === domain)) return domain;
  }
};
/** Letters, digits and the marks real registration numbers use. */
export const regNoOf = (v: unknown) => { const no = text(v, 40); return no.length >= 4 && /^[A-Za-z0-9][A-Za-z0-9 ./-]*$/.test(no) ? no : fail('invalid'); };
export interface OrgForm { name: unknown; kind: OrgKind; area: unknown; regNo: unknown; modules?: unknown; ownerId?: string }
export const newOrg = (c: Clock, s: Pick<CareState, 'orgs'>, { name, kind, area, regNo, modules, ownerId = '' }: OrgForm): Org => {
  const where = areaOf(area);
  const plan = kind === 'clinic' && ownerId ? 'solo' : kind;
  const parts = kind === 'pharmacy' || kind === 'ambulance' ? [kind] : !PLANS[plan].modules ? [] : modules === undefined ? kind === 'hospital' ? [...MODULE_IDS] : ['lab' as const, 'pharmacy' as const] : [...new Set(some(modules, 4, (m) => oneOf(m, MODULE_IDS)))];
  return {
    id: c.id(), name: text(name, 80), tagline: '', kind, area: where, lat: AREAS[where].lat, lng: AREAS[where].lng, tone: 'teal', plan, regNo: regNoOf(regNo), domain: domainFor(text(name, 80), s.orgs),
    state: 'checking', ownerId, modules: parts, doctors: ownerId ? [ownerId] : [], invites: [], departments: [], rooms: [],
    services: plan === 'pharmacy' || plan === 'ambulance' ? [] : [{ id: 'reg', name: 'Registration', price: 50 }], since: c.now,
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
    step: Math.max(5, count(x.step, 120)), limit: count(x.limit, 300), leave: old?.leave ?? [], extra: old?.extra ?? {}, open: x.open !== false,
    breaks: some(x.breaks ?? [], 6, (b) => { const v = b as { start: string; end: string }; const [from, to] = [clockOf(v?.start), clockOf(v.end)]; return from < to ? { start: from, end: to } : fail('invalid'); }),
    online: x.online !== false, followFee: x.followFee === undefined ? undefined : count(x.followFee, 50_000), reportFee: x.reportFee === undefined ? undefined : count(x.reportFee, 50_000),
    // A hospital gives out its own rooms. In their own chamber the doctor names it.
    room: old?.orgId && s.orgs.find((o) => o.id === old.orgId)?.ownerId !== me.id ? old.room ?? '' : maybe(x.room, 60),
  };
  checkPlace(s, next);
  const patch = { chambers: put(s.chambers, next), priceLog: feeLog(s, old, next, me.name, c) };
  return next.orgId ? [patch, next.orgId, `${me.name}: hours ${next.open ? `${next.start} to ${next.end}` : 'closed'}`] : patch;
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
  // A pickup order is handed over at the counter, with nobody on the road.
  if (order.mode === 'pickup' ? !(status === 'packed' && order.status === 'placed') && !(status === 'delivered' && order.status === 'packed') && !(status === 'cancelled' && order.status === 'placed') : !NEXT_ORDER[order.status].includes(status)) fail('invalid');
  const rx = byId(s.rxs, order.rxId);
  const log = `Order for ${rx.code}: ${status}`;
  if (status === 'packed') {
    const { stock, bill } = takeStock(s.stock, org.id, rx.items.map((i) => ({ drugId: i.drugId, qty: quantityOf(i) })), dhakaDate(c.now));
    return [{ stock, stockMoves: [...moved(c, me, s.stock, stock, `Order ${rx.code}`), ...s.stockMoves], rxs: put(s.rxs, { ...rx, dispensed: true }), orders: put(s.orders, { ...order, status, total: bill.reduce((t, l) => t + l.amount, 0) }) }, org.id, log];
  }
  if (status !== 'delivered') return [{ orders: put(s.orders, { ...order, status }) }, org.id, log];
  const bill = newBill(s, c, me, { orgId: org.id, kind: 'pharmacy', patientId: order.patientId, patientName: order.patientName, lines: [{ label: `Medicines, ${rx.code}`, amount: order.total }], discount: 0, by: 'cash', trx: '' });
  return [{ orders: put(s.orders, { ...order, status }), bills: [...s.bills, bill] }, org.id, log];
};

const HANDLERS: { [T in ClinicAction['type']]: Do<T> } = {
  ...ADMIN, ...EXTRA, ...TRIPS, ...LINKS, ...BEDS, ...LINES, ...LAB, ...SHOP, ...SELF,
  /* Patient ---------------------------------------------------------------- */
  'person.save': (s, { person: p }, me, c) => {
    patientOnly(me);
    const relation = oneOf(p.relation, ['self', 'child', 'parent', 'spouse', 'sibling', 'other'] as const);
    const mine = s.persons.filter((x) => x.ownerId === me.id);
    const id = relation === 'self' ? `self:${me.id}` : p.id ? (mine.find((x) => x.id === p.id) ?? fail('not_found')).id : c.id();
    if (mine.length >= 12 && !mine.some((x) => x.id === id)) fail('invalid');
    const next: Person = {
      id, ownerId: me.id, relation, name: text(p.name, 60), birthYear: birthYear(p.birthYear, c), sex: oneOf(p.sex, SEXES), blood: bloodOf(p.blood),
      allergies: [...new Set(some(p.allergies, 10, (x) => oneOf(x, Object.keys(ALLERGIES))))], conditions: maybe(p.conditions, 300), contactName: maybe(p.contactName, 60),
      contactPhone: p.contactPhone ? phoneOf(p.contactPhone) : '', share: p.share === true,
      // Family is who gets called, so a number is not optional for them.
      phone: relation === 'self' && !p.phone ? '' : phoneOf(p.phone), onSos: relation !== 'self' && p.onSos === true, onSurgery: relation !== 'self' && p.onSurgery === true,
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
    return movePatient(s, file.patientId, me.id);
  },
  'order.place': (s, a, me, c) => {
    patientOnly(me);
    const rx = s.rxs.find((r) => r.id === a.rxId && r.patientId === me.id) ?? fail('not_found');
    const org = s.orgs.find((o) => o.id === a.orgId && o.state === 'active' && o.modules.includes('pharmacy')) ?? fail('not_found');
    if (rx.dispensed || !rx.items.length) fail('dispensed');
    if (s.orders.some((o) => o.rxId === rx.id && o.status !== 'cancelled')) fail('already_booked');
    const mode = oneOf(a.mode ?? 'home', ['pickup', 'home'] as const);
    const total = rx.items.reduce((t, i) => t + itemDrug(i)!.price * quantityOf(i), 0);
    const order: MedOrder = { id: c.id(), orgId: org.id, rxId: rx.id, patientId: me.id, patientName: rx.patientName, address: mode === 'pickup' ? '' : text(a.address, 200), phone: phoneOf(a.phone), mode, status: 'placed', total: Math.round(total), at: c.now };
    return { orders: [order, ...s.orders], rxs: put(s.rxs, { ...rx, openTo: [...new Set([...rx.openTo, org.id])] }) };
  },
  'order.step': stepOrder,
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
    // Neither side is ever shown a number. A yes opens a call inside the app.
    return { bloodAsks: put(s.bloodAsks, { ...ask, status: a.yes ? 'yes' : 'no', phone: '' }) };
  },
  /* Doctor ----------------------------------------------------------------- */
  'chamber.save': saveChamber,
  'chamber.leave': (s, a, me) => {
    const ch = byId(s.chambers, a.id);
    if (ch.doctorId !== me.id) fail('forbidden');
    const date = dateOf(a.date);
    const off = !ch.leave.includes(date);
    const patch = { chambers: put(s.chambers, { ...ch, leave: off ? [...ch.leave, date].sort().slice(-60) : ch.leave.filter((d) => d !== date) }) };
    return ch.orgId ? [patch, ch.orgId, `${me.name}: ${off ? 'on leave' : 'back'} ${date}`] : patch;
  },
  'vitals.set': (s, a, me, c) => {
    const visit = byId(s.visits, a.visitId);
    if (visit.doctorId !== me.id) { const { org } = need(s, me, 'care', 'desk'); if (visit.orgId !== org.id) fail('not_found'); }
    const vitals = vitalsOf(a.vitals);
    return { visits: put(s.visits, { ...visit, vitals }), vitalLogs: logVitals(s, c, me, { patientId: visit.patientId, personId: visit.personId, orgId: visit.orgId, visitId: visit.id, place: s.chambers.find((x) => x.id === visit.chamberId)?.name ?? '' }, vitals) };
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
      id, orgId: org.id, name: text(f.name, 60), phone: phoneOf(f.phone), birthYear: f.birthYear ? birthYear(f.birthYear, c) : 0, sex: oneOf(f.sex, SEXES), blood: bloodOf(f.blood),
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
    const reason = reasonOf(a.reason);
    const visit: Visit = {
      id: c.id(), doctorId: ch.doctorId, patientId: file.patientId, patientName: file.name, mode: 'chamber', date, time: dhakaClock(c.now), serial, fee: feeFor(ch, reason), reason, urgent: a.urgent === true,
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
    const visit = a.visitId ? who as Visit : undefined;
    const bill = newBill(s, c, me, { orgId: org.id, kind: 'desk', patientId: who.patientId, patientName: 'patientName' in who ? who.patientName : who.name, visitId: visit?.id ?? '', doctorId: visit?.doctorId ?? '', lines: linesOf(a.lines), discount: amount(a.discount, 1_000_000), paid: a.paid, by: oneOf(a.by, ['cash', 'bkash', 'card'] as const), trx: maybe(a.trx, 20) });
    return [{ bills: [...s.bills, bill] }, org.id, `Bill ${bill.no}, ${bill.total} taka`];
  },
  'lab.order': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'lab');
    if (!org.modules.includes('lab')) fail('plan_limit');
    const file = ofOrg(s.files, a.fileId, org.id);
    const tests = testIds(s, org.id, a.tests);
    if (!tests.length) fail('invalid');
    return [{ labs: [...s.labs, ...newLabs(s, c, me, tests, { orgId: org.id, rxId: '', doctorId: '', patientId: file.patientId, personId: '', patientName: file.name })] }, org.id, `${tests.length} tests ordered`];
  },
  'vehicle.save': (s, { vehicle: v }, me, c) => {
    const { org, post } = need(s, me, 'ambulance');
    if (post.job === 'driver') fail('forbidden');
    const old = v.id ? ofOrg(s.vehicles, v.id, org.id) : undefined;
    if (v.driverId && !s.staff.some((x) => x.id === v.driverId && x.orgId === org.id && x.job === 'driver')) fail('invalid');
    const next = { id: old?.id ?? c.id(), orgId: org.id, plate: text(v.plate, 30), kind: oneOf(v.kind, Object.keys(VEHICLES) as (keyof typeof VEHICLES)[]), driverId: v.driverId || '', on: v.on === true, model: maybe(v.model, 60), gear: maybe(v.gear, 200), licence: maybe(v.licence, 40), phone: v.phone ? phoneOf(v.phone) : '' };
    return [{ vehicles: put(s.vehicles, next) }, org.id, `Ambulance ${next.plate}`];
  },
  'ward.save': (s, { ward: w }, me, c) => {
    const { org } = need(s, me, 'setup');
    if (!org.modules.includes('wards')) fail('plan_limit');
    const old = w.id ? ofOrg(s.wards, w.id, org.id) : undefined;
    const beds = count(w.beds, 500) || fail('invalid');
    if (old && s.stays.some((x) => x.wardId === old.id && x.bed > beds)) fail('invalid');
    const next = { id: old?.id ?? c.id(), orgId: org.id, name: text(w.name, 60), kind: oneOf(w.kind, ['icu', 'ward', 'cabin'] as const), beds, price: count(w.price, 500_000) };
    const priceLog = old && old.price !== next.price ? [{ id: c.id(), orgId: org.id, what: `${next.name}, one day`, was: old.price, now: next.price, by: me.name, at: c.now }, ...s.priceLog] : s.priceLog;
    return [{ wards: put(s.wards, next), priceLog }, org.id, `Ward ${next.name}`];
  },
  'org.save': (s, { patch: p }, me, c) => {
    const { org } = p.modules || p.overrideBeds !== undefined ? needMain(s, me) : need(s, me, 'setup');
    const names = (v: unknown) => [...new Set(some(v, 60, (x) => text(x, 60)))];
    const modules = p.modules ? [...new Set(some(p.modules, 4, (m) => oneOf(m, MODULE_IDS)))] : org.modules;
    if (p.modules && !PLANS[org.plan].modules) fail('plan_limit');
    const next: Org = {
      ...org, modules,
      name: p.name === undefined ? org.name : text(p.name, 80),
      tagline: p.tagline === undefined ? org.tagline : maybe(p.tagline, 120),
      tone: p.tone === undefined ? org.tone : oneOf(p.tone, Object.keys(ORG_TONES)),
      departments: p.departments ? names(p.departments) : org.departments,
      rooms: p.rooms ? names(p.rooms) : org.rooms,
      services: p.services ? some(p.services, 100, (x) => { const l = x as Org['services'][number]; return { id: text(l?.id, 60), name: text(l?.name, 80), price: count(l?.price, 1_000_000) }; }) : org.services,
      phone: p.phone === undefined ? org.phone : p.phone ? phoneOf(p.phone) : '', overrideBeds: p.overrideBeds === undefined ? org.overrideBeds : p.overrideBeds === true,
    };
    const changed = next.services.flatMap((x) => { const was = org.services.find((o) => o.id === x.id); return was && was.price !== x.price ? [{ id: c.id(), orgId: org.id, what: x.name, was: was.price, now: x.price, by: me.name, at: c.now }] : []; });
    // A part that is switched off takes its people's rooms with it, not their records.
    return [{ orgs: put(s.orgs, next), priceLog: [...changed, ...s.priceLog] }, org.id, p.modules ? `Parts: ${modules.join(', ') || 'none'}` : 'Settings changed'];
  },
  'org.plan': (s, a, me) => {
    const { org } = needMain(s, me);
    const plan = oneOf(a.plan, Object.keys(PLANS) as Org['plan'][]);
    if (!PLANS_FOR[org.kind].includes(plan)) fail('plan_limit');
    const cap = PLANS[plan];
    if (org.doctors.length > cap.doctors || s.staff.filter((x) => x.orgId === org.id && x.active).length > cap.staff || (org.modules.length && !cap.modules && org.kind === 'clinic')) fail('plan_limit');
    return [{ orgs: put(s.orgs, { ...org, plan }) }, org.id, `Plan: ${plan}`];
  },
  'org.clinic': (s, a, me, c) => {
    doctorOnly(me);
    if (s.orgs.some((o) => o.ownerId === me.id)) fail('already_booked');
    const org = newOrg(c, s, { name: a.name, kind: 'clinic', area: a.area, regNo: a.regNo, ownerId: me.id });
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
    if (!a.yes) return [{ orgs: put(s.orgs, { ...org, invites, past: [{ doctorId: me.id, how: 'declined', at: c.now }, ...(org.past ?? [])] }) }, org.id, `${me.name} declined`];
    return [{ orgs: put(s.orgs, { ...org, invites, doctors: [...org.doctors, me.id] }), chambers: s.chambers.some((x) => x.orgId === org.id && x.doctorId === me.id) ? s.chambers : [...s.chambers, { ...chamberAt(org, me.id, c), open: false }] }, org.id, `${me.name} joined`];
  },
  'org.drop': (s, a, me, c) => {
    const { org } = need(s, me, 'setup');
    if (org.ownerId === a.doctorId) fail('forbidden');
    return [{
      orgs: put(s.orgs, { ...org, doctors: org.doctors.filter((d) => d !== a.doctorId), invites: org.invites.filter((d) => d !== a.doctorId), past: org.doctors.includes(a.doctorId) ? [{ doctorId: a.doctorId, how: 'removed', at: c.now }, ...(org.past ?? [])] : org.past }),
      chambers: s.chambers.map((x) => (x.orgId === org.id && x.doctorId === a.doctorId ? { ...x, open: false, room: '' } : x)),
    }, org.id, `Removed ${careDoctor(a.doctorId)?.name[0] ?? 'doctor'}`];
  },
  'staff.add': (s, a, me, c) => {
    const { org, post } = need(s, me, 'setup');
    if (s.staff.filter((x) => x.orgId === org.id && x.active).length >= PLANS[org.plan].staff) fail('plan_limit');
    const job = oneOf(a.job, Object.keys(JOBS) as (keyof typeof JOBS)[]);
    if (job === 'admin' && !post.main) fail('main_only');
    if (JOBS[job].areas.every((x) => isOff(org, x))) fail('plan_limit');
    const mayGive = rawPost(s, me)!.areas;
    // The part before the @ is theirs to choose; the rest is the clinic's.
    const local = text(a.username, 30).toLowerCase();
    if (!/^[a-z][a-z0-9._-]*$/.test(local)) fail('invalid');
    const username = `${local}@${org.domain}`;
    if (s.staff.some((x) => x.username === username)) fail('name_used');
    return [{ staff: [...s.staff, { id: c.id(), orgId: org.id, name: text(a.name, 60), job, areas: JOBS[job].areas.filter((x) => mayGive.includes(x)), active: true, username, phone: a.phone ? phoneOf(a.phone) : '' }] }, org.id, `Added ${JOBS[job].name[0].toLowerCase()}`];
  },
  'staff.set': (s, a, me) => {
    const { org, post } = need(s, me, 'setup');
    const x = ofOrg(s.staff, a.id, org.id);
    if (x.id === me.id || x.main) fail('forbidden');
    if ((x.job === 'admin' || a.job === 'admin') && !post.main) fail('main_only');
    const job = a.job ? oneOf(a.job, Object.keys(JOBS) as (keyof typeof JOBS)[]) : x.job;
    const areas = [...new Set(some(a.areas, 12, (v) => oneOf(v, JOBS.admin.areas)))];
    // Access to a part that is switched off is kept, unseen, until it is back.
    const asleep = x.areas.filter((v) => isOff(org, v));
    // Nobody hands out more than they hold.
    if (areas.some((v) => !post.areas.includes(v) && !x.areas.includes(v))) fail('forbidden');
    const limits = Object.fromEntries(Object.entries(a.limits ?? x.limits ?? {}).filter(([k]) => areas.includes(k as Area)).map(([k, v]) => [oneOf(k, JOBS.admin.areas), [...new Set(some(v, 3, (y) => oneOf(y, ['create', 'edit', 'delete'] as const)))]]));
    const active = a.active === true;
    if (active && !x.active && s.staff.filter((y) => y.orgId === org.id && y.active).length >= PLANS[org.plan].staff) fail('plan_limit');
    return [{ staff: put(s.staff, { ...x, job, active, areas: [...new Set([...areas, ...asleep])], limits }) }, org.id, `${x.name}: ${active ? 'access changed' : 'access removed'}`];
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
  if (!allows(postOf(s, me), a.type)) fail('forbidden');
  const out = (HANDLERS[a.type] as Do<typeof a.type>)(s, a as never, me, c);
  if (!Array.isArray(out)) return out;
  const [patch, orgId, about] = out;
  return { ...patch, audit: [{ id: c.id(), orgId, who: me.name, what: a.type, about, at: c.now }, ...s.audit].slice(0, AUDIT_KEEP) };
};
