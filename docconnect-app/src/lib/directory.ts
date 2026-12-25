import type { Pair } from '../data/careData.ts';
import type { Focus, PlaceKind } from './places.ts';

/** The public directory: real places and doctors collected from open sources.
 *  A listing is not an account. Nothing in it is filled in by guesswork, so a
 *  field nobody published stays empty. */

export const LISTING_TYPES = ['hospital', 'clinic', 'dental', 'diagnostic', 'chamber'] as const;
export type ListingType = (typeof LISTING_TYPES)[number];
export const TYPE_NAME: Record<ListingType, Pair> = {
  hospital: ['Hospital', 'হাসপাতাল'], clinic: ['Clinic', 'ক্লিনিক'], dental: ['Dental clinic', 'ডেন্টাল ক্লিনিক'], diagnostic: ['Diagnostic centre', 'ডায়াগনস্টিক সেন্টার'], chamber: ['Doctor’s chamber', 'ডাক্তারের চেম্বার'],
};
export const TYPE_PLURAL: Record<ListingType, Pair> = {
  hospital: ['Hospitals', 'হাসপাতাল'], clinic: ['Clinics', 'ক্লিনিক'], dental: ['Dental', 'ডেন্টাল'], diagnostic: ['Diagnostic', 'ডায়াগনস্টিক'], chamber: ['Chambers', 'চেম্বার'],
};

export const DOCTOR_FIELDS = {
  medicine: ['Medicine', 'মেডিসিন'], heart: ['Heart', 'হৃদরোগ'], child: ['Child health', 'শিশুরোগ'], gynae: ['Women’s health', 'স্ত্রীরোগ ও প্রসূতি'], skin: ['Skin', 'চর্মরোগ'], bone: ['Bones and joints', 'হাড় ও জোড়া'], brain: ['Brain and nerves', 'মস্তিষ্ক ও স্নায়ু'],
  stomach: ['Stomach', 'পরিপাকতন্ত্র'], liver: ['Liver', 'লিভার'], chest: ['Lungs', 'বক্ষব্যাধি'], ent: ['Ear, nose, throat', 'নাক কান গলা'], eye: ['Eyes', 'চক্ষু'], mind: ['Mental health', 'মানসিক স্বাস্থ্য'], hormone: ['Diabetes and hormones', 'ডায়াবেটিস ও হরমোন'],
  kidney: ['Kidney', 'কিডনি'], urology: ['Urology', 'ইউরোলজি'], dental: ['Teeth', 'দন্ত'], blood: ['Blood', 'রক্তরোগ'], cancer: ['Cancer', 'ক্যান্সার'], rehab: ['Physical medicine', 'ফিজিক্যাল মেডিসিন'], anaesthesia: ['Anaesthesia', 'অ্যানেসথেসিয়া'],
  imaging: ['Radiology', 'রেডিওলজি'], surgery: ['Surgery', 'সার্জারি'], lab: ['Laboratory medicine', 'ল্যাবরেটরি মেডিসিন'],
} as const satisfies Record<string, Pair>;
export type DoctorField = keyof typeof DOCTOR_FIELDS;
export const fieldName = (id: string): Pair => (id in DOCTOR_FIELDS ? (DOCTOR_FIELDS[id as DoctorField] as unknown as Pair) : ['Not listed', 'তালিকায় নেই']);

export const SOURCES: Record<string, { name: string; url: string; note: string }> = {
  osm: { name: 'OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright', note: 'ODbL' },
  govuk: { name: 'GOV.UK list of medical facilities in Bangladesh', url: 'https://www.gov.uk/government/publications/bangladesh-list-of-medical-facilities', note: 'Open Government Licence v3' },
  bmu: { name: 'Bangladesh Medical University department pages', url: 'https://www.bmu.ac.bd', note: 'Public staff pages; names and posts only' },
  nitor: { name: 'NITOR official website', url: 'https://nitor.gov.bd', note: 'Public staff pages; names and posts only' },
  dmch: { name: 'Dhaka Medical College Hospital official website', url: 'https://dmch.gov.bd', note: 'Public department pages; names only' },
  owner: { name: 'Given by the owner', url: '', note: '' }, admin: { name: 'Added by DocConnect', url: '', note: '' },
};

export interface ListingSeed {
  id: string; slug: string; name: string; nameBn: string; type: ListingType; kind: PlaceKind; focus: Focus[];
  district: string; upazila: string; address: string; lat: number; lng: number;
  phones: string[]; phoneSource: 'none' | 'map' | 'list'; website: string; hours: string; isPublic: boolean; hasEmergency: boolean;
  source: string; sourceUrl: string; collected: string;
}
export interface DoctorSeed {
  id: string; slug: string; name: string; nameBn: string; specialty: string; department: string; post: string; degrees: string; bmdc: string;
  /** Ids of listings where the source says this doctor works. */
  places: string[];
  source: string; sourceUrl: string; collected: string;
}
export type Standing = 'unverified' | 'verified';
export interface Listing extends ListingSeed { status: Standing; claimedBy: string; isHidden: boolean; updated: number; /** Fields a person changed; an import leaves them alone. */ edited: string[] }
export interface DirectoryDoctor extends DoctorSeed { status: Standing; claimedBy: string; isHidden: boolean; updated: number; edited: string[] }

/** Rows as they travel: repeated words once, places as short lists. */
export interface DirectoryFile {
  asOf: string;
  words: { districts: string[]; upazilas: string[]; kinds: PlaceKind[]; focus: Focus[] };
  places: PlaceRow[];
  doctors: DoctorRow[];
}
/** flags: 1 government, 2 emergency, 4 verified, 8 claimed. */
export type PlaceRow = [id: string, slug: string, name: string, nameBn: string, type: number, kind: number, district: number, upazila: number, address: string, lat: number, lng: number, focus: number[], phones: string[], phoneSource: number, website: string, hours: string, flags: number, sourceUrl?: string];
export type DoctorRow = [id: string, slug: string, name: string, specialty: string, department: string, post: string, places: string[], source: string, sourceUrl: string, flags: number, degrees?: string, bmdc?: string, nameBn?: string];
const PHONE_FROM = ['none', 'map', 'list'] as const;
export const osmUrl = (id: string) => `https://www.openstreetmap.org/${{ n: 'node', w: 'way', r: 'relation' }[id[0]] ?? 'node'}/${id.slice(1)}`;
const isOsm = (id: string) => /^[nwr]\d+$/.test(id);

export const pack = (places: (ListingSeed & Partial<Listing>)[], doctors: (DoctorSeed & Partial<DirectoryDoctor>)[], asOf: string): DirectoryFile => {
  const index = <T extends string>() => { const list: T[] = []; const at = new Map<T, number>(); return { list, of: (x: T) => { let i = at.get(x); if (i === undefined) { i = list.push(x) - 1; at.set(x, i); } return i; } }; };
  const [d, u, k, f] = [index<string>(), index<string>(), index<PlaceKind>(), index<Focus>()];
  return {
    asOf,
    places: places.map((x): PlaceRow => {
      const row: PlaceRow = [x.id, x.slug, x.name, x.nameBn, LISTING_TYPES.indexOf(x.type), k.of(x.kind), d.of(x.district), u.of(x.upazila), x.address, x.lat, x.lng, x.focus.map(f.of), x.phones, PHONE_FROM.indexOf(x.phoneSource), x.website, x.hours,
        Number(x.isPublic) + Number(x.hasEmergency) * 2 + Number(x.status === 'verified') * 4 + Number(Boolean(x.claimedBy)) * 8];
      return isOsm(x.id) && x.sourceUrl === osmUrl(x.id) ? row : [...row.slice(0, 17), x.sourceUrl] as unknown as PlaceRow;
    }),
    doctors: doctors.map((x): DoctorRow => [x.id, x.slug, x.name, x.specialty, x.department, x.post, x.places, x.source, x.sourceUrl, Number(x.status === 'verified') * 4 + Number(Boolean(x.claimedBy)) * 8, ...(x.degrees || x.bmdc || x.nameBn ? [x.degrees, x.bmdc, x.nameBn] as const : [])] as DoctorRow),
    words: { districts: d.list, upazilas: u.list, kinds: k.list, focus: f.list },
  };
};

/** Told from the address of the source, so it need not travel in every row. */
const sourceOf = (url = '') => Object.keys(SOURCES).find((k) => SOURCES[k].url && url.startsWith(SOURCES[k].url)) ?? 'admin';

export interface PublicPlace extends ListingSeed { isVerified: boolean; isClaimed: boolean }
export interface PublicDoctor extends DoctorSeed { isVerified: boolean; isClaimed: boolean }
export const unpack = (file: DirectoryFile): { places: PublicPlace[]; doctors: PublicDoctor[] } => ({
  places: file.places.map(([id, slug, name, nameBn, type, kind, district, upazila, address, lat, lng, focus, phones, from, website, hours, flags, url]) => ({
    id, slug, name, nameBn, type: LISTING_TYPES[type], kind: file.words.kinds[kind], district: file.words.districts[district], upazila: file.words.upazilas[upazila], address, lat, lng, focus: focus.map((i) => file.words.focus[i]), phones, phoneSource: PHONE_FROM[from], website, hours,
    isPublic: Boolean(flags & 1), hasEmergency: Boolean(flags & 2), isVerified: Boolean(flags & 4), isClaimed: Boolean(flags & 8), source: isOsm(id) ? 'osm' : sourceOf(url), sourceUrl: url ?? (isOsm(id) ? osmUrl(id) : ''), collected: file.asOf,
  })),
  doctors: file.doctors.map(([id, slug, name, specialty, department, post, places, source, sourceUrl, flags, degrees = '', bmdc = '', nameBn = '']) => ({ id, slug, name, nameBn, specialty, department, post, degrees, bmdc, places, source, sourceUrl, isVerified: Boolean(flags & 4), isClaimed: Boolean(flags & 8), collected: file.asOf })),
});

export const slugify = (...parts: string[]) => parts.join(' ').normalize('NFKD').toLowerCase().replace(/&/g, ' and ').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/, '');
/** For telling whether two names are the same place. */
export const plainName = (s: string) => s.toLowerCase().normalize('NFKC').replace(/\b(ltd|limited|pvt|private|the)\b/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, '');

/** A number as it is dialled inside Bangladesh, or nothing when it is not one. */
export const cleanPhone = (raw: string) => {
  const digits = raw.replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x9e6)).replace(/[^\d+]/g, '').replace(/^\+?(00)?880?/, '0').replace(/^00/, '0');
  if (/^01[3-9]\d{8}$/.test(digits) || /^0[2-9]\d{6,10}$/.test(digits) || /^1[06]\d{3}$/.test(digits)) return digits;
  return /^1[3-9]\d{8}$/.test(digits) ? `0${digits}` : '';
};

export const DISTRICT_BN: Record<string, string> = {
  Bagerhat: 'বাগেরহাট', Bandarban: 'বান্দরবান', Barguna: 'বরগুনা', Barishal: 'বরিশাল', Bhola: 'ভোলা', Bogura: 'বগুড়া', Brahmanbaria: 'ব্রাহ্মণবাড়িয়া', Chandpur: 'চাঁদপুর', Chattogram: 'চট্টগ্রাম', Chuadanga: 'চুয়াডাঙ্গা', Cumilla: 'কুমিল্লা', "Cox's Bazar": 'কক্সবাজার', Dhaka: 'ঢাকা', Dinajpur: 'দিনাজপুর', Faridpur: 'ফরিদপুর', Feni: 'ফেনী',
  Gaibandha: 'গাইবান্ধা', Gazipur: 'গাজীপুর', Gopalganj: 'গোপালগঞ্জ', Habiganj: 'হবিগঞ্জ', Jamalpur: 'জামালপুর', Jashore: 'যশোর', Jhalokathi: 'ঝালকাঠি', Jhenaidah: 'ঝিনাইদহ', Joypurhat: 'জয়পুরহাট', Khagrachhari: 'খাগড়াছড়ি', Khulna: 'খুলনা', Kishoreganj: 'কিশোরগঞ্জ', Kurigram: 'কুড়িগ্রাম', Kushtia: 'কুষ্টিয়া', Lakshmipur: 'লক্ষ্মীপুর', Lalmonirhat: 'লালমনিরহাট',
  Madaripur: 'মাদারীপুর', Magura: 'মাগুরা', Manikganj: 'মানিকগঞ্জ', Moulvibazar: 'মৌলভীবাজার', Meherpur: 'মেহেরপুর', Munshiganj: 'মুন্সীগঞ্জ', Mymensingh: 'ময়মনসিংহ', Naogaon: 'নওগাঁ', Narail: 'নড়াইল', Narayanganj: 'নারায়ণগঞ্জ', Narsingdi: 'নরসিংদী', Natore: 'নাটোর', 'Chapai Nawabganj': 'চাঁপাইনবাবগঞ্জ', Netrokona: 'নেত্রকোণা', Nilphamari: 'নীলফামারী', Noakhali: 'নোয়াখালী',
  Pabna: 'পাবনা', Panchagarh: 'পঞ্চগড়', Patuakhali: 'পটুয়াখালী', Pirojpur: 'পিরোজপুর', Rajbari: 'রাজবাড়ী', Rajshahi: 'রাজশাহী', Rangamati: 'রাঙ্গামাটি', Rangpur: 'রংপুর', Satkhira: 'সাতক্ষীরা', Shariatpur: 'শরীয়তপুর', Sherpur: 'শেরপুর', Sirajganj: 'সিরাজগঞ্জ', Sunamganj: 'সুনামগঞ্জ', Sylhet: 'সিলেট', Tangail: 'টাঙ্গাইল', Thakurgaon: 'ঠাকুরগাঁও',
};
/** Spellings used by the boundary file, brought to today's official ones. */
export const DISTRICT_TODAY: Record<string, string> = { Barisal: 'Barishal', Bogra: 'Bogura', Brahamanbaria: 'Brahmanbaria', Chittagong: 'Chattogram', Comilla: 'Cumilla', Jessore: 'Jashore', Jhalokati: 'Jhalokathi', Maulvibazar: 'Moulvibazar', Nawabganj: 'Chapai Nawabganj', Netrakona: 'Netrokona' };
export const DISTRICTS = Object.keys(DISTRICT_BN).sort();
export const districtName = (d: string): Pair => [d, DISTRICT_BN[d] ?? d];
