import { postOf } from './clinicEngine.ts';
import { dhakaDate } from './careSlots.ts';
import type { Actor, CareState, Visit } from './careTypes.ts';
import type { Area, Chamber, ClinicView, JobPost, LabJob, Org, Paper, Rx, Token, Trip } from './clinicTypes.ts';
import { DEFAULT_TIMES } from './medicine.ts';
import { byTurn } from './lineRules.ts';
import { relativesOf } from './linkRules.ts';
import { personKey } from './person.ts';
import { isSuspended, platformViewFor } from './platformView.ts';
import { canCarry, isBusy } from './tripRules.ts';

export { personKey };

/** What each person may read of the clinic records. Everything not let through
 *  here never leaves the server. */

const AUDIT_SHOWN = 300;
/** Results are a draft until a pathologist signs them. */
const unsigned = (l: LabJob): LabJob => (l.status === 'ready' ? { ...l, told: '' } : { ...l, values: [], note: '', fileId: '', told: '' });
const noResults = (l: LabJob): LabJob => ({ ...l, values: [], note: '', fileId: '', told: '' });
/** A pharmacist needs the medicines, not the reason for them. */
const forPharmacy = (r: Rx): Rx => ({ ...r, vitals: {}, complaints: '', findings: '', diagnosis: '', advice: '', tests: [] });
const asOutsider = (o: Org, me: string): Org => ({ ...o, invites: o.invites.filter((d) => d === me), rooms: [], services: [], regNo: '', domain: '' });

/** A suspended doctor is shown as away to everybody but the main admin. */
export const publicPresence = (s: CareState, me: Actor) => (me.role === 'super' ? s.presence : Object.fromEntries(Object.entries(s.presence).map(([id, x]) => [id, id !== me.id && isSuspended(s, id) ? { ...x, status: 'leave' as const, video: false } : x])));

/** Patients can book here: the clinic is running and the doctor is not suspended. */
export const isOpenTo = (s: CareState, c: Chamber) => !isSuspended(s, c.doctorId) && (!c.orgId || s.orgs.find((o) => o.id === c.orgId)?.state === 'active');

export const clinicViewFor = (s: CareState, me: Actor, now: number): ClinicView => {
  const post = postOf(s, me);
  const can = (...areas: Area[]) => areas.some((a) => post?.areas.includes(a));
  const ours = (x: { orgId: string }) => Boolean(post) && x.orgId === post!.orgId;
  const own = (x: { patientId: string }) => me.role === 'patient' && x.patientId === me.id;
  const isDoctor = me.role === 'doctor';
  const today = dhakaDate(now);

  // The patient's switch opens allergies and earlier prescriptions to a doctor
  // they have a visit with, and only while that visit is current.
  const current = (v: Visit) => isDoctor && v.doctorId === me.id && (v.status === 'booked' || v.status === 'serving' || (v.status === 'done' && v.date === today));
  const inCare = new Set(s.visits.filter(current).map(personKey));
  const shared = new Set(s.persons.filter((p) => p.share && inCare.has(p.id)).map((p) => p.id));
  const myPatients = new Set(isDoctor ? s.visits.filter((v) => v.doctorId === me.id).map((v) => v.patientId) : []);

  const myVehicles = new Set(s.vehicles.filter((v) => ours(v) && (post!.job !== 'driver' || v.driverId === me.id)).map((v) => v.id));
  const seesTrip = (t: Trip) => ours(t) && can('ambulance') && (post!.job !== 'driver' || myVehicles.has(t.vehicleId));
  // A driver on duty and free is offered calls, with no name or number on
  // them until the call is taken.
  const mine = s.vehicles.find((v) => v.driverId === me.id && v.on);
  const onDuty = Boolean(mine) && s.shifts.some((x) => x.id === me.id) && !isBusy(s, mine!.id);
  const offered = (t: Trip) => onDuty && t.status === 'asked' && (!t.orgId || ours(t)) && canCarry(mine!, t.kind);
  const seesPaper = (p: Paper) => own(p) || (isDoctor && shared.has(personKey(p)));
  const seesLab = (l: LabJob) => own(l) || (isDoctor && l.doctorId === me.id) || (ours(l) && can('lab', 'sign'));
  const nobody = (x: LabJob): LabJob => (x.log ? { ...x, log: [] } : x);
  const today0 = s.tokens.filter((x) => x.date === today);
  const aheadOf = (x: Token) => (x.status === 'waiting' ? today0.filter((y) => y.orgId === x.orgId && y.desk === x.desk && y.status === 'waiting' && byTurn(y, x) < 0).length : 0);
  const wardsBought = Boolean(s.orgs.find((o) => o.id === post?.orgId)?.modules.includes('wards'));
  const files = new Set([...s.applies.filter((x) => ours(x) && can('setup')).flatMap((x) => x.files.map((f) => f.id)), ...s.papers.filter(seesPaper).map((p) => p.fileId), ...s.labs.filter((l) => seesLab(l) && (l.status === 'ready' || ours(l))).map((l) => l.fileId)]);
  const billArea = { desk: 'money', pharmacy: 'pharmacy', ambulance: 'ambulance', bed: 'desk', chamber: 'money' } as const;
  const myDonor = new Set(s.donors.filter((d) => d.userId === me.id).map((d) => d.id));

  return {
    post,
    orgs: s.orgs.filter((o) => o.state === 'active' || o.id === post?.orgId || o.invites.includes(me.id) || o.doctors.includes(me.id)).map((o) => (o.id === post?.orgId ? o : asOutsider(o, me.id))),
    staff: s.staff.filter((x) => ours(x) && (can('setup') || x.id === me.id || (x.job === 'driver' && can('ambulance') && post!.job !== 'driver'))),
    chambers: s.chambers.filter((c) => c.doctorId === me.id || ours(c) || (c.open && isOpenTo(s, c))),
    persons: s.persons.filter((p) => p.ownerId === me.id || shared.has(p.id)).map((p) => (p.ownerId === me.id ? p : { ...p, contactPhone: '', contactName: '', onSos: false, onSurgery: false })),
    files: s.files.flatMap((f) => {
      if (ours(f) && can('desk', 'care', 'money')) return [f];
      // The code opens the record, so nobody outside the desk sees it.
      return own(f) || myPatients.has(f.patientId) ? [{ ...f, code: '' }] : [];
    }),
    rxs: s.rxs.flatMap((r) => {
      if (own(r) || (isDoctor && r.doctorId === me.id)) return [r];
      if (isDoctor && shared.has(personKey(r))) return [{ ...r, code: '' }];
      return post && can('pharmacy') && r.openTo.includes(post.orgId) ? [forPharmacy(r)] : [];
    }),
    labs: s.labs.flatMap((l) => {
      if (ours(l) && can('lab', 'sign')) return [l];
      if (own(l) || (isDoctor && l.doctorId === me.id)) return [nobody(unsigned(l))];
      return ours(l) && can('desk', 'money') ? [noResults(l)] : [];
    }),
    stock: s.stock.filter((x) => ours(x) && can('pharmacy')),
    bills: s.bills.filter((b) => own(b) || (isDoctor && b.doctorId === me.id && !b.orgId) || (ours(b) && (can('money', 'books') || (can(billArea[b.kind]) && post!.job !== 'driver')))),
    orders: s.orders.filter((o) => own(o) || (ours(o) && can('pharmacy'))),
    vehicles: s.vehicles.filter((v) => can('ambulance') && myVehicles.has(v.id)),
    trips: s.trips.flatMap((t) => (own(t) || seesTrip(t) ? [t] : offered(t) ? [{ ...t, patientId: '', patientName: '', phone: '' }] : [])),
    // Patients see that somebody is near, not who.
    shifts: me.role === 'patient' ? s.shifts.filter((x) => s.orgs.some((o) => o.id === x.orgId && o.modules.includes('ambulance'))).map((x) => ({ ...x, id: '', since: 0 })) : s.shifts.filter((x) => x.id === me.id || (ours(x) && can('ambulance') && post!.job !== 'driver')),
    wards: s.wards.filter((w) => (ours(w) && wardsBought && can('care', 'setup', 'desk')) || s.stays.some((x) => x.wardId === w.id && x.patientId === me.id) || s.holds.some((x) => x.wardId === w.id && x.patientId === me.id)),
    // The person in the bed sees it; the medicine chart stays with the ward.
    stays: s.stays.flatMap((x) => (ours(x) && can('care') ? [x] : ours(x) && can('desk') ? [{ ...x, chart: [] }] : x.patientId === me.id || (isDoctor && x.doctorId === me.id) ? [{ ...x, chart: [], override: '' }] : [])),
    pastStays: s.pastStays.filter((x) => (ours(x) && can('care', 'desk')) || x.patientId === me.id).map((x) => ({ ...x, chart: ours(x) && can('care') ? x.chart : [] })),
    holds: s.holds.filter((x) => (ours(x) && can('desk', 'care', 'money')) || x.patientId === me.id),
    bedMarks: s.bedMarks.filter((x) => ours(x) && can('desk', 'care')),
    labMenu: s.labMenu.filter((x) => ours(x) || s.orgs.some((o) => o.id === x.orgId && o.state === 'active' && o.modules.includes('lab'))),
    supplies: s.supplies.filter((x) => ours(x) && can('lab', 'sign')),
    purchases: s.purchases.filter((x) => ours(x) && can('pharmacy')),
    // An admin without the accounts takes attendance, but reads no salary.
    workers: s.workers.filter((x) => ours(x) && can('books', 'setup')).map((x) => (can('books') ? x : { ...x, salary: 0, note: '' })),
    priceLog: s.priceLog.filter((x) => ours(x) && can('setup', 'books')).slice(0, 300),
    closings: s.closings.filter((x) => ours(x) && (can('books') || can(x.desk === 'desk' ? 'money' : 'pharmacy'))),
    tokens: today0.flatMap((x) => (own(x) ? [{ ...x, ahead: aheadOf(x) }] : ours(x) && can('desk', 'lab', 'pharmacy', 'setup') ? [x] : [])),
    pins: s.pins.filter((x) => x.doctorId === me.id),
    rxKits: s.rxKits.filter((x) => x.doctorId === me.id),
    rxForms: s.rxForms.filter((x) => x.id === me.id),
    drafts: s.drafts.filter((x) => x.doctorId === me.id),
    safetyPlans: s.safetyPlans.filter((x) => x.id === me.id),
    vaccines: s.vaccines.filter((x) => x.ownerId === me.id),
    questions: s.questions.filter((x) => x.ownerId === me.id || (isDoctor && x.doctorId === me.id && inCare.has(x.personId || `self:${x.ownerId}`))),
    shares: s.shares.filter((x) => x.ownerId === me.id),
    jobs: isDoctor || can('setup') ? s.jobs.flatMap((j) => {
      const hires = ours(j) && can('setup');
      if (!hires && !(isDoctor && (j.state === 'Active' || s.applies.some((x) => x.jobId === j.id && x.doctorId === me.id)))) return [];
      const got = s.applies.filter((x) => x.jobId === j.id && x.stage !== 'Withdrawn');
      const tally: JobPost['tally'] = {};
      for (const x of got) { const at = hires ? x.stage : 'Applied'; tally[at] = (tally[at] ?? 0) + 1; }
      return [{ ...j, tally }];
    }) : [],
    applies: s.applies.filter((x) => x.doctorId === me.id || (ours(x) && can('setup'))),
    given: s.given.filter((x) => ours(x) && can('care')),
    wardNotes: s.wardNotes.filter((x) => ours(x) && can('care')),
    expenses: s.expenses.filter((x) => ours(x) && can('books')),
    stockMoves: s.stockMoves.filter((x) => ours(x) && can('pharmacy')).slice(0, 400),
    papers: s.papers.filter(seesPaper),
    notes: s.notes.filter((n) => n.doctorId === me.id),
    sos: s.sos.filter((x) => x.ownerId === me.id),
    uploads: s.uploads.filter((u) => u.ownerId === me.id || files.has(u.id)),
    doses: s.doses.filter((d) => d.ownerId === me.id),
    doseShifts: s.doseShifts.filter((d) => d.ownerId === me.id),
    donors: me.role === 'patient' ? s.donors.filter((d) => d.on || d.userId === me.id).map((d) => (d.userId === me.id ? d : { ...d, phone: '', userId: '' })) : [],
    bloodAsks: s.bloodAsks.filter((b) => b.fromId === me.id || myDonor.has(b.donorId)),
    medFixes: s.medFixes.filter((x) => x.status === 'yes' || x.byId === me.id || me.role === 'super').map((x) => (x.byId === me.id || me.role === 'super' ? x : { ...x, byId: '', by: '', note: '' })),
    accounts: s.accounts.filter((x) => x.id === me.id),
    sms: me.role === 'super' ? s.sms : s.sms.filter((x) => ours(x) && x.orgId && can('desk', 'setup')).slice(0, 300),
    links: s.links.filter((x) => x.fromId === me.id || x.toId === me.id || (x.kind === 'desk' && ours(x) && can('desk'))).map((x) => (x.fromId === me.id || x.toId === me.id ? x : { ...x, toId: '' })),
    vitalLogs: s.vitalLogs.filter((x) => own(x) || (isDoctor && (shared.has(personKey(x)) || s.visits.some((v) => v.doctorId === me.id && (v.id === x.visitId || (Boolean(x.orgId) && v.status !== 'cancelled' && v.orgId === x.orgId && personKey(v) === personKey(x)))))) || (ours(x) && can('care', 'desk'))),
    relatives: me.role === 'patient' ? relativesOf(s, me) : [],
    audit: can('setup') ? s.audit.filter(ours).slice(0, AUDIT_SHOWN) : [],
    times: s.doseTimes.find((t) => t.ownerId === me.id)?.times ?? DEFAULT_TIMES,
    platform: platformViewFor(s, me, now),
    tenants: me.role !== 'super' ? [] : s.orgs.map((o) => ({
      id: o.id, name: o.name, regNo: o.regNo, kind: o.kind, area: o.area, plan: o.plan, modules: o.modules, state: o.state, since: o.since, doctors: o.doctors.length,
      staff: s.staff.filter((x) => x.orgId === o.id && x.active).length, visits: s.visits.filter((v) => v.orgId === o.id).length,
    })),
  };
};

/** Visits a clinic's own people handle. */
export const seesVisit = (s: CareState, me: Actor) => {
  const post = postOf(s, me);
  return (v: Visit) => Boolean(post && v.orgId === post.orgId && post.areas.some((a) => a === 'desk' || a === 'care' || a === 'money'));
};
