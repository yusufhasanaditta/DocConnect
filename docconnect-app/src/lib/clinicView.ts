import { postOf } from './clinicEngine.ts';
import { dhakaDate } from './careSlots.ts';
import type { Actor, CareState, Visit } from './careTypes.ts';
import type { Area, Chamber, ClinicView, LabJob, Org, Rx } from './clinicTypes.ts';
import { DEFAULT_TIMES } from './medicine.ts';

/** What each person may read of the clinic records. Everything not let through
 *  here never leaves the server. */

const AUDIT_SHOWN = 300;
/** Results are a draft until a pathologist signs them. */
const unsigned = (l: LabJob): LabJob => (l.status === 'ready' ? l : { ...l, values: [], note: '' });
const noResults = (l: LabJob): LabJob => ({ ...l, values: [], note: '' });
/** A pharmacist needs the medicines, not the reason for them. */
const forPharmacy = (r: Rx): Rx => ({ ...r, vitals: {}, complaints: '', findings: '', diagnosis: '', advice: '', tests: [] });
const asOutsider = (o: Org, me: string): Org => ({ ...o, invites: o.invites.filter((d) => d === me), rooms: [], services: [] });

export const personKey = (v: { patientId: string; personId: string }) => v.personId || `self:${v.patientId}`;
export const isOpenTo = (s: CareState, c: Chamber) => !c.orgId || s.orgs.find((o) => o.id === c.orgId)?.state === 'active';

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
  const seesTrip = (t: { orgId: string; vehicleId: string }) => ours(t) && can('ambulance') && (post!.job !== 'driver' || myVehicles.has(t.vehicleId));
  const billArea = { desk: 'money', pharmacy: 'pharmacy', ambulance: 'ambulance' } as const;
  const myDonor = new Set(s.donors.filter((d) => d.userId === me.id).map((d) => d.id));

  return {
    post,
    orgs: s.orgs.filter((o) => o.state === 'active' || o.id === post?.orgId || o.invites.includes(me.id) || o.doctors.includes(me.id)).map((o) => (o.id === post?.orgId ? o : asOutsider(o, me.id))),
    staff: s.staff.filter((x) => ours(x) && (can('setup') || x.id === me.id || (x.job === 'driver' && can('ambulance') && post!.job !== 'driver'))),
    chambers: s.chambers.filter((c) => c.doctorId === me.id || ours(c) || (c.open && isOpenTo(s, c))),
    persons: s.persons.filter((p) => p.ownerId === me.id || shared.has(p.id)).map((p) => (p.ownerId === me.id ? p : { ...p, contactPhone: '', contactName: '' })),
    files: s.files.flatMap((f) => {
      if (ours(f) && can('desk', 'care', 'money')) return [f];
      // The code opens the record, so nobody outside the desk sees it.
      return own(f) || myPatients.has(f.patientId) ? [{ ...f, code: '', phone: own(f) ? f.phone : '' }] : [];
    }),
    rxs: s.rxs.flatMap((r) => {
      if (own(r) || (isDoctor && r.doctorId === me.id)) return [r];
      if (isDoctor && shared.has(personKey(r))) return [{ ...r, code: '' }];
      return post && can('pharmacy') && r.openTo.includes(post.orgId) ? [forPharmacy(r)] : [];
    }),
    labs: s.labs.flatMap((l) => {
      if (ours(l) && can('lab', 'sign')) return [l];
      if (own(l) || (isDoctor && l.doctorId === me.id)) return [unsigned(l)];
      return ours(l) && can('desk', 'money') ? [noResults(l)] : [];
    }),
    stock: s.stock.filter((x) => ours(x) && can('pharmacy')),
    bills: s.bills.filter((b) => own(b) || (ours(b) && (can('money') || (can(billArea[b.kind]) && post!.job !== 'driver')))),
    orders: s.orders.filter((o) => own(o) || (ours(o) && can('pharmacy'))),
    vehicles: s.vehicles.filter((v) => can('ambulance') && myVehicles.has(v.id)),
    trips: s.trips.filter((t) => own(t) || seesTrip(t)),
    wards: s.wards.filter((w) => ours(w) && can('care', 'setup', 'desk')),
    stays: s.stays.filter((x) => ours(x) && can('care')),
    doses: s.doses.filter((d) => d.ownerId === me.id),
    donors: me.role === 'patient' ? s.donors.filter((d) => d.on || d.userId === me.id).map((d) => (d.userId === me.id ? d : { ...d, phone: '', userId: '' })) : [],
    bloodAsks: s.bloodAsks.filter((b) => b.fromId === me.id || myDonor.has(b.donorId)),
    audit: can('setup') ? s.audit.filter(ours).slice(0, AUDIT_SHOWN) : [],
    times: s.doseTimes.find((t) => t.ownerId === me.id)?.times ?? DEFAULT_TIMES,
    tenants: me.role !== 'super' ? [] : s.orgs.map((o) => ({
      id: o.id, name: o.name, kind: o.kind, area: o.area, plan: o.plan, state: o.state, since: o.since, doctors: o.doctors.length,
      staff: s.staff.filter((x) => x.orgId === o.id && x.active).length, visits: s.visits.filter((v) => v.orgId === o.id).length,
    })),
  };
};

/** Visits a clinic's own people handle. */
export const seesVisit = (s: CareState, me: Actor) => {
  const post = postOf(s, me);
  return (v: Visit) => Boolean(post && v.orgId === post.orgId && post.areas.some((a) => a === 'desk' || a === 'care' || a === 'money'));
};
