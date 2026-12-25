import type { Shift, Trip } from './clinicTypes';
import { roadKm, travelMinutes, type Spot } from './geo';

/** Where the ambulance should be by now. A driver who shares their position
 *  gives the start of the drive; the rest is worked out from the road and the
 *  clock, so every screen calls this an estimate. */
export const tripPosition = (trip: Pick<Trip, 'lat' | 'lng' | 'toLat' | 'toLng' | 'status' | 'since'>, org: Spot | undefined, now: number, shift?: Pick<Shift, 'lat' | 'lng'>): { spot: Spot; minutesLeft: number } => {
  const pickup = { lat: trip.lat, lng: trip.lng };
  const base = shift ? { lat: shift.lat, lng: shift.lng } : org ? { lat: org.lat, lng: org.lng } : pickup;
  const goal = { lat: trip.toLat, lng: trip.toLng };
  const [from, to] = trip.status === 'coming' ? [base, pickup] : [pickup, goal];
  if (trip.status !== 'coming' && trip.status !== 'riding') return { spot: trip.status === 'done' ? goal : trip.status === 'arrived' ? pickup : base, minutesLeft: 0 };
  const minutes = travelMinutes(roadKm(from, to));
  const passed = Math.min(0.95, Math.max(0, (now - trip.since) / 60_000 / minutes));
  return { spot: { lat: from.lat + (to.lat - from.lat) * passed, lng: from.lng + (to.lng - from.lng) * passed }, minutesLeft: Math.max(1, Math.round(minutes * (1 - passed))) };
};
