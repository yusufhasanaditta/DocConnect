import type { Pair, SpecialtyId } from '../data/careData';
import type { Spot } from './geo';

/** Real hospitals, clinics and pharmacies from OpenStreetMap, kept apart from
 *  the invented partner hospitals of the demo. Nothing here is filled in by
 *  guesswork: a place without a number simply has none. */
export type PlaceKind = 'college' | 'special' | 'district' | 'general' | 'upazila' | 'diagnostic' | 'clinic' | 'centre' | 'pharmacy';
export type Focus = 'eye' | 'heart' | 'child' | 'women' | 'cancer' | 'kidney' | 'diabetes' | 'bone' | 'mind' | 'nerve' | 'chest' | 'ent' | 'skin' | 'burn' | 'infection';
export interface Place extends Spot {
  id: string;
  name: string;
  nameBn: string;
  district: string;
  upazila: string;
  address: string;
  kind: PlaceKind;
  isPublic: boolean;
  focus: Focus[];
  phones: string[];
  /** Where the number came from. Nobody at DocConnect has called to check. */
  source: 'none' | 'map' | 'list';
  hasEmergency: boolean;
  isOpenAlways: boolean;
}

type HospitalRow = [string, string, string, number, number, string, number, number, number, number, number[], string[], number, number];
interface HospitalFile { districts: string[]; upazilas: string[]; kinds: PlaceKind[]; specs: Focus[]; rows: HospitalRow[] }
interface PharmacyFile { rows: [string, string, string, number, number, string[], number][] }

export const PLACES_AS_OF = '2026-12-23';
const SOURCES = ['none', 'map', 'list'] as const;
const get = async <T>(name: string) => {
  const res = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`);
  if (!res.ok) throw new Error(name);
  return (await res.json()) as T;
};

const loadHospitals = async (): Promise<Place[]> => {
  const f = await get<HospitalFile>('hospitals');
  return f.rows.map(([id, name, nameBn, d, u, address, lat, lng, k, isPublic, focus, phones, source, sos]) => ({
    id, name, nameBn, district: f.districts[d], upazila: f.upazilas[u], address, lat, lng, kind: f.kinds[k], isPublic: isPublic === 1, focus: focus.map((x) => f.specs[x]), phones, source: SOURCES[source], hasEmergency: sos === 1, isOpenAlways: false,
  }));
};
const loadPharmacies = async (): Promise<Place[]> => {
  const f = await get<PharmacyFile>('pharmacies');
  return f.rows.map(([id, name, address, lat, lng, phones, always]) => ({
    id, name, nameBn: '', district: 'Dhaka', upazila: '', address, lat, lng, kind: 'pharmacy' as const, isPublic: false, focus: [], phones, source: phones.length ? 'map' : 'none', hasEmergency: false, isOpenAlways: always === 1,
  }));
};
const LOADERS = { hospitals: loadHospitals, pharmacies: loadPharmacies };
export type PlaceSet = keyof typeof LOADERS;
const cache = new Map<PlaceSet, Promise<Place[]>>();
/** Asked for once a visit. A failed try is forgotten, so it can run again. */
export const loadPlaces = (set: PlaceSet) => {
  const known = cache.get(set);
  if (known) return known;
  const loading = LOADERS[set]();
  cache.set(set, loading);
  loading.catch(() => cache.delete(set));
  return loading;
};

export const KIND_NAME: Record<PlaceKind, Pair> = {
  college: ['Medical college hospital', 'মেডিকেল কলেজ হাসপাতাল'], special: ['Specialist hospital', 'বিশেষায়িত হাসপাতাল'], district: ['District hospital', 'জেলা হাসপাতাল'], general: ['General hospital', 'জেনারেল হাসপাতাল'],
  upazila: ['Upazila health complex', 'উপজেলা স্বাস্থ্য কমপ্লেক্স'], diagnostic: ['Diagnostic centre', 'ডায়াগনস্টিক সেন্টার'], clinic: ['Clinic', 'ক্লিনিক'], centre: ['Health centre', 'স্বাস্থ্য কেন্দ্র'], pharmacy: ['Pharmacy', 'ফার্মেসি'],
};
export const FOCUS_NAME: Record<Focus, Pair> = {
  eye: ['Eye', 'চোখ'], heart: ['Heart', 'হৃদরোগ'], child: ['Children', 'শিশু'], women: ['Mother and women', 'মা ও নারী'], cancer: ['Cancer', 'ক্যান্সার'], kidney: ['Kidney', 'কিডনি'], diabetes: ['Diabetes', 'ডায়াবেটিস'], bone: ['Bone and injury', 'হাড় ও আঘাত'],
  mind: ['Mental health', 'মানসিক স্বাস্থ্য'], nerve: ['Brain and nerves', 'মস্তিষ্ক ও স্নায়ু'], chest: ['Chest', 'বক্ষব্যাধি'], ent: ['Ear, nose, throat', 'নাক, কান, গলা'], skin: ['Skin', 'চর্ম'], burn: ['Burns', 'পোড়া'], infection: ['Infection', 'সংক্রামক রোগ'],
};
export const FOCUS_FOR: Partial<Record<SpecialtyId, Focus>> = { eye: 'eye', heart: 'heart', child: 'child', gynae: 'women', kidney: 'kidney', hormone: 'diabetes', bone: 'bone', mind: 'mind', brain: 'nerve', chest: 'chest', ent: 'ent', skin: 'skin' };

/** Places likely to take somebody at any hour. */
export const takesEmergency = (x: Place) => x.hasEmergency || x.kind === 'college' || x.kind === 'district' || x.kind === 'upazila';

const plain = (s: string) => s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
export const matchesPlace = (x: Place, query: string) => {
  const words = plain(query).split(' ').filter(Boolean);
  if (!words.length) return true;
  const text = plain(`${x.name} ${x.nameBn} ${x.address} ${x.upazila} ${x.district}`);
  return words.every((w) => text.includes(w));
};
export const middleOf = (list: Spot[]): Spot => ({ lat: list.reduce((a, x) => a + x.lat, 0) / list.length, lng: list.reduce((a, x) => a + x.lng, 0) / list.length });
export const mapLink = (x: Place) => `https://www.openstreetmap.org/${{ n: 'node', w: 'way', r: 'relation' }[x.id[0]] ?? 'node'}/${x.id.slice(1)}`;
