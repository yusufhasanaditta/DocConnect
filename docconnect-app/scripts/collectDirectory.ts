/** Builds public/data/directory.json, the seed of the public directory.
 *  Run: npm run directory:collect          (uses the downloads already on disk)
 *       npm run directory:collect -- --fresh   (downloads everything again)
 *  Ids and web addresses of places already in the file are kept. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DISTRICTS, DISTRICT_TODAY, cleanPhone, osmUrl, pack, plainName, slugify, unpack, type DirectoryFile, type DoctorSeed, type ListingSeed, type ListingType } from '../src/lib/directory.ts';
import { roadKm } from '../src/lib/geo.ts';
import type { Focus, PlaceKind } from '../src/lib/places.ts';
import { OVERPASS, QUERY, RAW, bmuDoctors, cleanDoctor, dmchDoctors, fetchOnce, nitorDoctors, outline } from './directorySources.ts';

const OUT = new URL('../public/data/directory.json', import.meta.url);
const REPORT = new URL('../src/data/directoryReport.json', import.meta.url);
mkdirSync(RAW, { recursive: true });

/* Which district and upazila a point is in ---------------------------------- */
type Ring = [number, number][];
interface Area { name: string; box: [number, number, number, number]; polys: Ring[][] }
const areas = (text: string): Area[] => (JSON.parse(text) as { features: { properties: { shapeName: string }; geometry: { type: string; coordinates: unknown } }[] }).features.map((f) => {
  const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as Ring[][];
  const all = polys.flatMap((p) => p[0]);
  return { name: f.properties.shapeName, polys, box: [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1]))] };
});
const inRing = (x: number, y: number, ring: Ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[xi, yi], [xj, yj]] = [ring[i], ring[j]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const inside = (list: Area[], lat: number, lng: number) => list.find((a) => lng >= a.box[0] && lng <= a.box[2] && lat >= a.box[1] && lat <= a.box[3] && a.polys.some((p) => inRing(lng, lat, p[0]) && !p.slice(1).some((hole) => inRing(lng, lat, hole))));
/** Simplified outlines leave slivers at the edges; the nearest border decides. */
const nearest = (list: Area[], lat: number, lng: number) => {
  let best = { name: '', d: Infinity };
  for (const a of list) for (const p of a.polys) for (const [x, y] of p[0]) { const d = (x - lng) ** 2 + (y - lat) ** 2; if (d < best.d) best = { name: a.name, d }; }
  return best.d < 0.05 ** 2 ? best.name : '';
};

/* Reading one place from the map -------------------------------------------- */
interface Element { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; timestamp?: string; tags: Record<string, string> }
const hasBangla = (s: string) => /[\u0980-\u09ff]/.test(s);
const NOT_PEOPLE = /veterinar|agro ?vet|college of physicians|^late |animal|livestock|\bpet\b|পশু|প্রাণি|হোমিও|hom[oei]+o|ayurved|আয়ুর্বেদ|হারবাল|herbal|unani|kabiraj|কবিরাজ/i;
const SHOP = /pharma|ফার্মেসি|ফার্মেসী|drug (house|store)|medicine (corner|shop|store|centre|center)|medical hall|medical store/i;
const NAMELESS = /^(hospital|clinic|dental|dentist|doctor|doctors|medical|health|চেম্বার|হাসপাতাল|ক্লিনিক|unnamed.*|chamber|test.*)$/i;
const typeOf = (t: Record<string, string>, name: string): ListingType | undefined => {
  const [a, h] = [t.amenity ?? '', t.healthcare ?? ''];
  if (a === 'pharmacy' || h === 'pharmacy' || /alternative|blood_donation|midwife/.test(h) || NOT_PEOPLE.test(`${name} ${t['healthcare:speciality'] ?? ''} ${t['name:en'] ?? ''}`)) return undefined;
  if (a && !/hospital|clinic|doctors|dentist/.test(a)) return undefined;
  const isHospital = /hospital|হাসপাতাল|হসপিটাল|medical college/i.test(name);
  if (SHOP.test(name) && !isHospital) return undefined;
  if (a === 'dentist' || h === 'dentist' || /dental|dentist|ডেন্টাল|দন্ত/i.test(name)) return /college/i.test(name) ? 'hospital' : 'dental';
  if (isHospital) return /chamber/i.test(name) ? 'chamber' : 'hospital';
  if (/diagnos|ডায়াগন|patholog|imaging|\blab\b|laborator|x-?ray/i.test(name) || h === 'laboratory') return 'diagnostic';
  if (/chamber|চেম্বার/i.test(name) || (/^(prof|dr|ডা)[\s.:ঃ]/i.test(name) && !/clinic|centre|center/i.test(name))) return 'chamber';
  if (a === 'hospital' || h === 'hospital') return 'hospital';
  return 'clinic';
};
const FOCUS_WORDS: [Focus, RegExp][] = [
  ['eye', /\beye\b|চক্ষু|ophthal|optom/i], ['heart', /heart|cardi|হার্ট|হৃদ/i], ['child', /child|shishu|শিশু|paediat|pediat/i], ['women', /matern|mother|মাতৃ|gyn|obstet|women/i], ['cancer', /cancer|oncolog|ক্যান্সার/i], ['kidney', /kidney|nephro|কিডনি|dialysis/i], ['diabetes', /diabet|ডায়াবেট/i],
  ['bone', /ortho|trauma|পঙ্গু|physio|bone/i], ['mind', /mental|psychiat|মানসিক/i], ['nerve', /neuro/i], ['chest', /chest|\btb\b|বক্ষ|asthma|pulmon/i], ['ent', /\bent\b|nose/i], ['skin', /skin|dermat|চর্ম/i], ['burn', /\bburn\b|বার্ন/i], ['infection', /infect|সংক্রামক/i],
];
const kindOf = (type: ListingType, name: string, focus: Focus[]): PlaceKind => {
  if (/medical college/i.test(name) && type === 'hospital') return 'college';
  if (/upazila health|upazilla health|উপজেলা স্বাস্থ্য/i.test(name)) return 'upazila';
  if (/(sadar|district) hospital|জেলা.*হাসপাতাল|সদর হাসপাতাল/i.test(name)) return 'district';
  if (type === 'diagnostic') return 'diagnostic';
  if (type === 'hospital') return focus.length ? 'special' : 'general';
  return /health (cent|complex|post)|community clinic|কমিউনিটি ক্লিনিক|স্বাস্থ্য কেন্দ্র/i.test(name) ? 'centre' : 'clinic';
};
const known = JSON.parse(readFileSync(new URL('./data/hospitals-base.json', import.meta.url), 'utf8')) as { districts: string[]; upazilas: string[]; kinds: PlaceKind[]; specs: Focus[]; rows: [string, string, string, number, number, string, number, number, number, number, number[], string[], number, number][] };
const knownRow = new Map(known.rows.map((r) => [r[0], r]));

const old = existsSync(OUT) ? unpack(JSON.parse(readFileSync(OUT, 'utf8')) as DirectoryFile) : { places: [], doctors: [] };
const oldSlug = new Map([...old.places, ...old.doctors].map((x) => [x.id, x.slug]));
const used = new Set(oldSlug.values());
const slugFor = (id: string, ...parts: string[]) => {
  const kept = oldSlug.get(id);
  if (kept) return kept;
  const base = slugify(...parts) || slugify(id);
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  used.add(slug);
  return slug;
};
const webAddress = (raw = '') => { const s = raw.trim().split(/[;\s]/)[0]; const url = /^https?:\/\//i.test(s) ? s : s && /^[\w.-]+\.[a-z]{2,}/i.test(s) ? `http://${s}` : ''; return URL.canParse(url) && url.length < 150 ? url : ''; };

const [districts, upazilas] = [areas(await outline('ADM2')), areas(await outline('ADM3'))];
const map = JSON.parse(await fetchOnce('osm.json', OVERPASS, `data=${encodeURIComponent(QUERY)}`)) as { osm3s: { timestamp_osm_base: string }; elements: Element[] };
const asOf = map.osm3s.timestamp_osm_base.slice(0, 10);
const skipped = { unnamed: 0, 'not a clinic, hospital, dentist or doctor': 0, 'outside the 64 districts': 0, 'same place twice': 0 };
const places: ListingSeed[] = [];
const grid = new Map<string, ListingSeed[]>();
const doctorsOnMap: Omit<DoctorSeed, 'slug'>[] = [];

for (const e of map.elements.sort((a, b) => Number(b.type === 'way') - Number(a.type === 'way') || a.id - b.id)) {
  const t = e.tags;
  const both = (t['name:en'] || t.name || t['official_name:en'] || t['name:bn'] || '').replace(/\s+/g, ' ').trim();
  const at = { lat: e.lat ?? e.center?.lat ?? 0, lng: e.lon ?? e.center?.lon ?? 0 };
  // Three or four small letters is somebody testing the map, not a name.
  if (!both || NAMELESS.test(both) || both.length < 3 || /^[a-z]{3,4}$/.test(both)) { skipped.unnamed++; continue; }
  const type = typeOf(t, both);
  if (!type) { skipped['not a clinic, hospital, dentist or doctor']++; continue; }
  const area = inside(districts, at.lat, at.lng)?.name ?? nearest(districts, at.lat, at.lng);
  const district = DISTRICT_TODAY[area] ?? area;
  if (!DISTRICTS.includes(district)) { skipped['outside the 64 districts']++; continue; }
  const upazila = (inside(upazilas, at.lat, at.lng)?.name ?? '').replace(/\s*\(.*\)/, '');
  const id = `${e.type[0]}${e.id}`;
  const base = knownRow.get(id);
  // "Name(বাংলা নাম)" is one name written twice.
  const pair = both.match(/^([^(]+?)\s*\(([^)]*[\u0980-\u09ff][^)]*)\)$/);
  const mixed = pair ?? both.match(/^([A-Za-z][^\u0980-\u09ff]{5,}?)[\s,|/-]+([\u0980-\u09ff][^A-Za-z]{4,})$/);
  const name = (mixed ? mixed[1] : both).replace(/,\s*(hospital|clinic|doctors?|dentist)$/i, '').slice(0, 120);
  const nameBn = (t['name:bn'] || mixed?.[2] || (hasBangla(t.name ?? '') ? t.name : '') || base?.[2] || '').slice(0, 120);
  const phones = [...new Set([...(base?.[11] ?? []), ...[t.phone, t['contact:phone'], t['contact:mobile'], t.mobile].filter(Boolean).flatMap((x) => x.split(/[;,/]/))].map(cleanPhone).filter(Boolean))].slice(0, 4);
  const said = `${both} ${t['healthcare:speciality'] ?? ''}`;
  const focus = [...new Set([...(base?.[10].map((i) => known.specs[i]) ?? []), ...FOCUS_WORDS.filter(([, re]) => re.test(said)).map(([f]) => f)])];
  const address = (base?.[5] || [t['addr:housenumber'], t['addr:street'], t['addr:suburb'] ?? t['addr:place'], t['addr:city']].filter(Boolean).join(', ') || t['addr:full'] || '').slice(0, 160);
  const place: ListingSeed = {
    id, slug: '', name, nameBn: nameBn === name ? '' : nameBn, type, kind: base && type === 'hospital' ? known.kinds[base[8]] : kindOf(type, both, focus), focus, district, upazila, address, lat: Math.round(at.lat * 1e5) / 1e5, lng: Math.round(at.lng * 1e5) / 1e5, phones,
    phoneSource: phones.length ? (base?.[12] === 2 ? 'list' : 'map') : 'none', website: webAddress(t.website ?? t['contact:website']), hours: (t.opening_hours ?? '').slice(0, 80),
    isPublic: base?.[9] === 1 || /government|public/i.test(t['operator:type'] ?? '') || /upazil+a health|\bsadar hospital|community clinic|\bgovt\b|government|সরকারি/i.test(both), hasEmergency: base?.[13] === 1 || t.emergency === 'yes', source: 'osm', sourceUrl: osmUrl(id), collected: asOf,
  };
  const key = `${plainName(name)}|${district}`;
  const twin = grid.get(key)?.find((x) => (x.phones.some((p) => place.phones.includes(p)) || roadKm(x, place) < 0.5));
  if (twin) {
    skipped['same place twice']++;
    twin.phones = [...new Set([...twin.phones, ...place.phones])].slice(0, 4);
    if (twin.phones.length && twin.phoneSource === 'none') twin.phoneSource = 'map';
    twin.address ||= place.address; twin.nameBn ||= place.nameBn; twin.website ||= place.website; twin.hours ||= place.hours;
    continue;
  }
  grid.set(key, [...(grid.get(key) ?? []), place]);
  places.push(place);
  if (type === 'chamber') {
    const person = cleanDoctor(name.replace(/^chamber of\s*/i, '').replace(/\s*\(.*?\)/g, '').replace(/\s*[-,]?\s*\b(doctor'?s? )?(chamber|chembar|chember)\b.*$/i, ''));
    if (person && !/hospital|clinic|cent(er|re)|care|hall|foundation|medical|house|bari\b|&|heal|store/i.test(person)) doctorsOnMap.push({ id: `osm-${id}`, name: person, nameBn: '', specialty: '', department: '', post: '', degrees: '', bmdc: '', places: [id], source: 'osm', sourceUrl: osmUrl(id), collected: asOf });
  }
}
// The map only has this university hospital's outdoor building, so the place
// itself comes from its own website, at the position of that building.
const shahbagh = places.find((x) => x.id === 'n11828200183');
if (shahbagh) places.push({ ...shahbagh, id: 'bmu-hospital', name: 'Bangladesh Medical University Hospital (formerly BSMMU)', nameBn: 'বাংলাদেশ মেডিক্যাল বিশ্ববিদ্যালয় হাসপাতাল', kind: 'college', focus: [], address: 'Shahbag, Dhaka 1000', phones: ['0255165761', '01958625010'], phoneSource: 'list', website: 'https://www.bmu.ac.bd', hours: '', isPublic: true, source: 'bmu', sourceUrl: 'https://www.bmu.ac.bd/contact' });
for (const x of places) x.slug = slugFor(x.id, x.name, x.upazila && plainName(x.name).includes(plainName(x.upazila)) ? '' : x.upazila, plainName(x.name).includes(plainName(x.district)) || x.upazila.includes(x.district) ? '' : x.district);

/* Doctors ------------------------------------------------------------------- */
const failed: string[] = [];
const [bmu, nitor, dmch] = await Promise.all([bmuDoctors(failed), nitorDoctors(failed), dmchDoctors(failed)]);
const findPlace = (re: RegExp) => places.filter((x) => x.district === 'Dhaka' && re.test(x.name)).sort((a, b) => Number(b.kind === 'college') - Number(a.kind === 'college') || b.phones.length - a.phones.length || a.name.length - b.name.length)[0]?.id;
const HOME: Record<string, string | undefined> = {
  BMU: places.find((x) => x.id === 'bmu-hospital')?.id, NITOR: findPlace(/NITOR|traumatology|pongu/i), DMCH: findPlace(/^dhaka medical college/i),
};
const doctors: DoctorSeed[] = [];
const seen = new Map<string, DoctorSeed>();
for (const x of [...bmu, ...nitor, ...dmch]) {
  const bare = plainName(x.name.replace(/^(Prof\. )?Dr\. /, ''));
  const key = `${x.source}|${bare}`;
  const twin = seen.get(key);
  // One person listed by two departments, or on a unit page and a page of their own.
  if (twin) { twin.post ||= x.post; if (/\/(member|doctor)\//.test(x.sourceUrl) && !/\/(member|doctor)\//.test(twin.sourceUrl)) twin.sourceUrl = x.sourceUrl; continue; }
  const home = HOME[x.places[0]];
  const id = `${x.source}-${slugify(x.name.replace(/^(Prof\. )?Dr\. /, ''))}`;
  const doctor: DoctorSeed = { ...x, id, slug: slugFor(id, x.name, x.department), places: home ? [home] : [], collected: asOf };
  seen.set(key, doctor);
  doctors.push(doctor);
}
for (const x of doctorsOnMap) doctors.push({ ...x, slug: slugFor(x.id, x.name, places.find((p) => p.id === x.places[0])!.district) });

const count = <T,>(list: T[], of: (x: T) => string) => Object.fromEntries([...list.reduce((m, x) => m.set(of(x), (m.get(of(x)) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]));
const report = {
  asOf, places: places.length, doctors: doctors.length, byType: count(places, (x) => x.type), byDistrict: count(places, (x) => x.district), doctorsBySource: count(doctors, (x) => x.source), doctorsBySpecialty: count(doctors, (x) => x.specialty || 'not listed'),
  withPhone: places.filter((x) => x.phones.length).length, withAddress: places.filter((x) => x.address).length, withBangla: places.filter((x) => x.nameBn || hasBangla(x.name)).length, skipped, failed, homes: Object.fromEntries(Object.entries(HOME).map(([k, id]) => [k, `${id} ${places.find((p) => p.id === id)?.name}`])),
};
if (failed.length > 5) { console.error('Too many sources failed, nothing was written:', failed); process.exit(1); }
writeFileSync(OUT, JSON.stringify(pack(places, doctors, asOf)));
writeFileSync(REPORT, `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify(report, null, 1));
