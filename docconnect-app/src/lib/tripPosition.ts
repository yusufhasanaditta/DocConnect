import type { Org, Trip } from './clinicTypes';
import { roadKm, travelMinutes, type Spot } from './geo';

/** Where the ambulance should be by now, from when it set off. There is no
 *  tracker in the vehicle, so every screen calls this an estimate. */
export const tripPosition = (trip: Trip, org: Org, now: number): { spot: Spot; minutesLeft: number } => {
  const minutes = travelMinutes(roadKm(trip, org));
  const passed = Math.min(0.95, Math.max(0, (now - trip.since) / 60_000 / minutes));
  const mix = (from: Spot, to: Spot): Spot => ({ lat: from.lat + (to.lat - from.lat) * passed, lng: from.lng + (to.lng - from.lng) * passed });
  if (trip.status === 'coming') return { spot: mix(org, trip), minutesLeft: Math.max(1, Math.round(minutes * (1 - passed))) };
  if (trip.status === 'riding') return { spot: mix(trip, org), minutesLeft: Math.max(1, Math.round(minutes * (1 - passed))) };
  return { spot: trip.status === 'done' ? org : trip.status === 'arrived' ? trip : org, minutesLeft: 0 };
};
