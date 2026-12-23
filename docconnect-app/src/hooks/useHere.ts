import { useSyncExternalStore } from 'react';
import { AREAS } from '../data/careData';
import { roadKm, type Spot } from '../lib/geo';
import { usePrefs } from './usePrefs';

/** The exact position stays in memory for this visit and is never stored. */
let exact: Spot | null = null;
const listeners = new Set<() => void>();
const set = (spot: Spot | null) => { exact = spot; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

const FAR_KM = 60;

export type LocateResult = 'ok' | 'denied' | 'far';
/** Doctors on DocConnect sit in Dhaka; the map of hospitals covers the country. */
export const locate = (anywhere = false) => new Promise<LocateResult>((resolve) => {
  if (!('geolocation' in navigator)) { resolve('denied'); return; }
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const spot = { lat: coords.latitude, lng: coords.longitude };
      const near = anywhere ? spot.lat > 20.5 && spot.lat < 26.7 && spot.lng > 88 && spot.lng < 92.7 : roadKm(spot, AREAS.farmgate) < FAR_KM;
      if (near) set(spot);
      resolve(near ? 'ok' : 'far');
    },
    () => resolve('denied'),
    { timeout: 10_000, maximumAge: 60_000 }
  );
});
export const forgetExact = () => set(null);

/** Where distances are measured from. */
export const useHere = () => {
  const { area } = usePrefs();
  const spot = useSyncExternalStore(subscribe, () => exact);
  return { area, isExact: spot !== null, lat: (spot ?? AREAS[area]).lat, lng: (spot ?? AREAS[area]).lng };
};
