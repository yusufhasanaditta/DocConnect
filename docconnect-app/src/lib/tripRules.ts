import { VEHICLES, fareFor } from '../data/plans.ts';
import { amount, count, fail, oneOf, phoneOf, text } from './careRules.ts';
import type { CareState } from './careTypes.ts';
import { byId, need, newBill, ofOrg, patientOnly, put, type Do, type Patch } from './clinicCore.ts';
import type { ClinicAction, TripStatus, Vehicle, VehicleKind } from './clinicTypes.ts';
import { roadKm } from './geo.ts';

/** Asking for an ambulance, taking the call, and the ride itself. */
export type TripAction = 'trip.ask' | 'trip.take' | 'trip.assign' | 'trip.step' | 'trip.rate' | 'drive.set';

export const isMoving = (status: TripStatus) => status === 'coming' || status === 'arrived' || status === 'riding';
const NEXT: Partial<Record<TripStatus, TripStatus[]>> = { asked: ['cancelled'], coming: ['arrived', 'cancelled'], arrived: ['riding', 'cancelled'], riding: ['done'] };
const KINDS = Object.keys(VEHICLES) as VehicleKind[];
const LAT = [26.7, 20.5] as const;
const LNG = [92.8, 88] as const;

/** A bigger ambulance can answer a call for a smaller one, never the reverse. */
export const canCarry = (v: Vehicle, kind: VehicleKind) => KINDS.indexOf(v.kind) >= KINDS.indexOf(kind);
export const isBusy = (s: Pick<CareState, 'trips'>, vehicleId: string) => s.trips.some((t) => t.vehicleId === vehicleId && isMoving(t.status));

export const TRIPS: { [T in Extract<ClinicAction['type'], TripAction>]: Do<T> } = {
  'trip.ask': (s, a, me, c) => {
    patientOnly(me);
    // Without a chosen service the call goes to every driver on duty.
    const org = a.orgId ? s.orgs.find((o) => o.id === a.orgId && o.state === 'active' && o.modules.includes('ambulance')) ?? fail('not_found') : undefined;
    if (s.trips.some((t) => t.patientId === me.id && t.status !== 'done' && t.status !== 'cancelled')) fail('already_booked');
    const kind = oneOf(a.kind, KINDS);
    const from = { lat: amount(a.lat, ...LAT), lng: amount(a.lng, ...LNG) };
    const to = { lat: amount(a.to?.lat, ...LAT), lng: amount(a.to?.lng, ...LNG) };
    return { trips: [{
      id: c.id(), orgId: org?.id ?? '', patientId: me.id, patientName: me.name, phone: phoneOf(a.phone), pickup: text(a.pickup, 160), ...from, kind, toName: text(a.to.name, 120), toLat: to.lat, toLng: to.lng,
      vehicleId: '', driver: '', driverId: '', plate: '', status: 'asked', fare: fareFor(kind, roadKm(from, to)), stars: 0, at: c.now, since: c.now,
    }, ...s.trips] };
  },
  'drive.set': (s, a, me, c) => {
    const { org } = need(s, me, 'ambulance');
    if (!s.vehicles.some((v) => v.driverId === me.id && v.orgId === org.id && v.on)) fail('not_found');
    const rest = s.shifts.filter((x) => x.id !== me.id);
    return { shifts: a.on ? [...rest, { id: me.id, orgId: org.id, lat: amount(a.lat, ...LAT), lng: amount(a.lng, ...LNG), since: s.shifts.find((x) => x.id === me.id)?.since ?? c.now }] : rest };
  },
  'trip.take': (s, a, me, c) => {
    const { org } = need(s, me, 'ambulance');
    if (org.state !== 'active') fail('suspended');
    const trip = byId(s.trips, a.id);
    if (trip.orgId && trip.orgId !== org.id) fail('not_found');
    if (trip.status !== 'asked') fail('slot_taken');
    const vehicle = s.vehicles.find((v) => v.driverId === me.id && v.orgId === org.id && v.on && canCarry(v, trip.kind)) ?? fail('forbidden');
    if (!s.shifts.some((x) => x.id === me.id)) fail('forbidden');
    if (isBusy(s, vehicle.id)) fail('busy_vehicle');
    return [{ trips: put(s.trips, { ...trip, orgId: org.id, vehicleId: vehicle.id, plate: vehicle.plate, driver: me.name, driverId: me.id, status: 'coming', since: c.now }) }, org.id, `Trip taken by ${vehicle.plate}`];
  },
  'trip.assign': (s, a, me, c) => {
    const { org, post } = need(s, me, 'ambulance');
    if (post.job === 'driver') fail('forbidden');
    const trip = ofOrg(s.trips, a.id, org.id);
    const vehicle = ofOrg(s.vehicles, a.vehicleId, org.id);
    if (trip.status !== 'asked') fail('invalid');
    if (!vehicle.on || isBusy(s, vehicle.id)) fail('busy_vehicle');
    const driver = s.staff.find((x) => x.id === vehicle.driverId);
    return [{ trips: put(s.trips, { ...trip, vehicleId: vehicle.id, plate: vehicle.plate, driver: driver?.name ?? '', driverId: driver?.id ?? '', status: 'coming', since: c.now }) }, org.id, `Trip given to ${vehicle.plate}`];
  },
  'trip.step': (s, a, me, c) => {
    const trip = byId(s.trips, a.id);
    const status = oneOf(a.status, ['arrived', 'riding', 'done', 'cancelled'] as const);
    if (!NEXT[trip.status]?.includes(status)) fail('invalid');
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
  },
  'trip.rate': (s, a, me) => {
    const trip = byId(s.trips, a.id);
    if (trip.patientId !== me.id || trip.status !== 'done' || trip.stars) fail('forbidden');
    return { trips: put(s.trips, { ...trip, stars: count(a.stars, 5) || fail('invalid') }) };
  },
};
