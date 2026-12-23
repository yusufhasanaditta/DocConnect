export interface Spot { lat: number; lng: number }

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Streets are longer than the crow flies, and Dhaka traffic is slow. */
const STREET_FACTOR = 1.35;
const KM_PER_MINUTE = 0.2;

/** Rough distance by road. */
export const roadKm = (a: Spot, b: Spot) => {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12_742 * Math.asin(Math.sqrt(h)) * STREET_FACTOR;
};
export const travelMinutes = (km: number) => Math.max(3, Math.round(km / KM_PER_MINUTE));
export const kmLabel = (km: number) => (km < 10 ? km.toFixed(1) : String(Math.round(km)));
export const directionsUrl = (s: Spot) => `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
