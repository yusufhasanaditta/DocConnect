import type { Pair, SpecialtyId } from '../data/careData.ts';
import { unpack, type DirectoryFile, type ListingType, type PublicDoctor } from './directory.ts';
import type { Spot } from './geo.ts';

/** Real hospitals, clinics and pharmacies from open sources, kept apart from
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
  /** Only places of the directory have a page of their own. */
  slug: string;
  type: ListingType | 'pharmacy';
  website: string;
  hours: string;
  isVerified: boolean;
  isClaimed: boolean;
  /** Where the entry itself came from, and when it was read. */
  from: string;
  fromUrl: string;
  collected: string;
}

interface PharmacyFile { rows: [string, string, string, number, number, string[], number][] }

const PHARMACIES_AS_OF = '2026-12-23';
const get = async <T>(name: string) => {
  const res = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`);
  if (!res.ok) throw new Error(name);
  return (await res.json()) as T;
};

/** The live list when a server is there, or the one built into the site. */
const fetchDirectory = async (): Promise<DirectoryFile> => {
  const res = await fetch('/api/public/places').catch(() => undefined);
  if (res?.ok && res.headers.get('content-type')?.includes('application/json')) return (await res.json()) as DirectoryFile;
  return get<DirectoryFile>('directory');
};
export interface PublicDirectory { asOf: string; places: Place[]; doctors: PublicDoctor[] }
const read = (file: DirectoryFile): PublicDirectory => {
  const { places, doctors } = unpack(file);
  return { asOf: file.asOf, doctors, places: places.map(({ phoneSource, source, sourceUrl, ...x }): Place => ({ ...x, source: phoneSource, from: source, fromUrl: sourceUrl, isOpenAlways: /24\s*\/\s*7/.test(x.hours) })) };
};
let directory: Promise<PublicDirectory> | undefined;
/** Asked for once a visit. A failed try is forgotten, so it can run again. */
export const loadDirectory = () => {
  if (directory) return directory;
  const loading = fetchDirectory().then(read);
  directory = loading;
  loading.catch(() => { directory = undefined; });
  return loading;
};
/** One page's worth, so a phone that opened a link does not fetch the whole
 *  country. Undefined when nothing is there. */
export const loadOne = async (path: string): Promise<PublicDirectory | undefined> => {
  if (directory) return directory;
  const res = await fetch(`/api/public/one?path=${encodeURIComponent(path)}`).catch(() => undefined);
  if (res?.headers.get('content-type')?.includes('application/json')) return res.ok ? read((await res.json()) as DirectoryFile) : undefined;
  return loadDirectory();
};
const loadPharmacies = async (): Promise<Place[]> => {
  const f = await get<PharmacyFile>('pharmacies');
  return f.rows.map(([id, name, address, lat, lng, phones, always]) => ({
    id, name, nameBn: '', district: 'Dhaka', upazila: '', address, lat, lng, kind: 'pharmacy' as const, isPublic: false, focus: [], phones, source: phones.length ? 'map' : 'none', hasEmergency: false, isOpenAlways: always === 1,
    slug: '', type: 'pharmacy' as const, website: '', hours: '', isVerified: false, isClaimed: false, from: 'osm', fromUrl: '', collected: PHARMACIES_AS_OF,
  }));
};
const LOADERS = { hospitals: async () => (await loadDirectory()).places, pharmacies: loadPharmacies };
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
export const mapLink = (x: Place) => x.fromUrl || `https://www.openstreetmap.org/${{ n: 'node', w: 'way', r: 'relation' }[x.id[0]] ?? 'node'}/${x.id.slice(1)}`;
