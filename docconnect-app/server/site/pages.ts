import { FAQ } from '../../src/data/landing.ts';
import { DISTRICTS, LISTING_TYPES, SOURCES, TYPE_NAME, TYPE_PLURAL, districtName, fieldName, slugify, type DirectoryDoctor, type Listing } from '../../src/lib/directory.ts';
import { FOCUS_NAME, KIND_NAME } from '../../src/lib/places.ts';
import type { SeoPage } from '../../src/lib/siteTypes.ts';
import type { Directory } from './directory.ts';

/** Every public page as plain facts. The words in the page's HTML, the
 *  Markdown copy, the title and the structured data are all made from this one
 *  object, so people, search engines and AI readers are told the same. */

export interface Item { text: string; href?: string }
export interface Block { h?: string; p?: string; facts?: [string, Item][]; list?: Item[] }
export interface PublicPage { path: string; name: string; group: SeoPage['group']; title: string; description: string; keywords: string; updated: number; types: string[]; jsonLd: object[]; blocks: Block[]; sources: Item[] }

const BRAND = 'DocConnect';
export const districtPath = (d: string) => `/places/${slugify(d)}`;
const BY_SLUG = new Map(DISTRICTS.map((d) => [slugify(d), d]));
const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`;
const clip = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\s,.;:]+\S*$/, '')}…`);
const SCHEMA: Record<Listing['type'], string> = { hospital: 'Hospital', clinic: 'MedicalClinic', dental: 'Dentist', diagnostic: 'DiagnosticLab', chamber: 'MedicalClinic' };
const sourceItem = (x: { source: string; sourceUrl: string }): Item => ({ text: `${SOURCES[x.source]?.name ?? x.source}${SOURCES[x.source]?.note ? ` (${SOURCES[x.source].note})` : ''}`, href: x.sourceUrl || SOURCES[x.source]?.url || undefined });
const crumbs = (site: string, trail: [string, string][]) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site}${path}` })) });
const kindOf = (x: Listing) => (x.type === 'hospital' ? KIND_NAME[x.kind][0] : TYPE_NAME[x.type][0]);
const placeText = (x: Listing) => [...new Set([x.upazila, x.district])].filter(Boolean).join(', ');
const standing = (x: { status: string; claimedBy: string }) => (x.claimedBy ? 'Verified. The owner keeps these details.' : x.status === 'verified' ? 'Checked by DocConnect.' : 'Not verified and not claimed. Call before you travel.');

export const createPages = (directory: Directory, site: string) => {
  let kept: { version: number; titles: Map<string, string> } | undefined;
  /** One title per page: a name used twice in a town gets its address too. */
  const titles = () => {
    const { version } = directory.all();
    if (kept?.version === version) return kept.titles;
    const rows = [...directory.visible().map((x) => ({ key: `/place/${x.slug}`, tries: [`${both(x)}, ${placeText(x)}`, `${both(x)}, ${x.address || x.type}, ${placeText(x)}`] })), ...directory.visibleDoctors().map((x) => ({ key: `/doctor/${x.slug}`, tries: [`${both(x)}${x.specialty ? `, ${fieldName(x.specialty)[0]}` : ''}`, `${both(x)}, ${[x.post, x.department].filter(Boolean).join(', ') || 'doctor'}`] }))];
    const times = new Map<string, number>();
    for (const { tries } of rows) times.set(tries[0], (times.get(tries[0]) ?? 0) + 1);
    const used = new Set<string>();
    const out = new Map<string, string>();
    for (const { key, tries } of rows) {
      let title = times.get(tries[0]) === 1 ? tries[0] : tries[1];
      for (let i = 2; used.has(title); i++) title = `${tries[1]} (${i})`;
      used.add(title);
      out.set(key, `${title} | ${BRAND}`);
    }
    kept = { version, titles: out };
    return out;
  };
  let staff: { version: number; at: Map<string, DirectoryDoctor[]> } | undefined;
  const staffOf = (id: string) => {
    const { version } = directory.all();
    if (staff?.version !== version) {
      const at = new Map<string, DirectoryDoctor[]>();
      for (const d of directory.visibleDoctors()) for (const p of d.places) at.set(p, [...(at.get(p) ?? []), d]);
      staff = { version, at };
    }
    return staff.at.get(id) ?? [];
  };
  const both = (x: { name: string; nameBn: string }) => (x.nameBn && x.nameBn !== x.name ? `${x.name} (${x.nameBn})` : x.name);

  const place = (x: Listing): PublicPage => {
    const path = `/place/${x.slug}`;
    const doctors = staffOf(x.id);
    const known = x.focus.map((f) => FOCUS_NAME[f][0]).join(', ');
    const kind = `${x.isPublic ? 'Government ' : ''}${x.isPublic ? kindOf(x).toLowerCase() : kindOf(x)}`;
    const facts: [string, Item][] = [['Type', { text: kind }], ['District', { text: `${x.district} (${districtName(x.district)[1]})`, href: districtPath(x.district) }]];
    if (x.upazila) facts.push(['Area', { text: x.upazila }]);
    if (x.address) facts.push(['Address', { text: x.address }]);
    facts.push(['Phone', x.phones.length ? { text: x.phones.join(', '), href: `tel:${x.phones[0]}` } : { text: 'No public number found' }]);
    if (x.hours) facts.push(['Hours', { text: x.hours }]);
    if (x.website) facts.push(['Website', { text: x.website, href: x.website }]);
    if (known) facts.push(['Known for', { text: known }]);
    if (x.hasEmergency) facts.push(['Emergency', { text: 'Has an emergency department' }]);
    facts.push(['Map position', { text: `${x.lat}, ${x.lng}`, href: `https://www.openstreetmap.org/?mlat=${x.lat}&mlon=${x.lng}#map=17/${x.lat}/${x.lng}` }], ['Status', { text: standing(x) }], ['Collected on', { text: x.collected }]);
    return {
      path, name: x.name, group: 'place', updated: x.updated, title: titles().get(path)!, types: [SCHEMA[x.type], 'BreadcrumbList'], sources: [sourceItem(x)],
      description: clip(`${x.name} is a ${kind.toLowerCase()} in ${placeText(x)}, Bangladesh.${x.address ? ` Address: ${x.address}.` : ''}${x.phones[0] ? ` Phone: ${x.phones[0]}.` : ''}${known ? ` Known for: ${known}.` : ''} Map and directions.`, 165),
      keywords: [...new Set([x.name, x.nameBn, kindOf(x), x.upazila, x.district, districtName(x.district)[1]])].filter(Boolean).join(', '),
      jsonLd: [{ '@context': 'https://schema.org', '@type': SCHEMA[x.type], '@id': `${site}${path}`, name: x.name, ...(x.nameBn ? { alternateName: x.nameBn } : {}), url: `${site}${path}`, address: { '@type': 'PostalAddress', ...(x.address ? { streetAddress: x.address } : {}), addressLocality: x.upazila || x.district, addressRegion: x.district, addressCountry: 'BD' }, geo: { '@type': 'GeoCoordinates', latitude: x.lat, longitude: x.lng }, ...(x.phones[0] ? { telephone: `+88${x.phones[0]}` } : {}), ...(x.website ? { sameAs: [x.website] } : {}) }, crumbs(site, [[BRAND, '/'], ['Places', '/places'], [x.district, districtPath(x.district)], [x.name, path]])],
      blocks: [{ facts }, ...(doctors.length ? [{ h: `Doctors listed here (${doctors.length})`, p: 'From the hospital’s own public pages. Ask the hospital who sits when.', list: doctors.map((d) => ({ text: [d.name, d.post, d.department].filter(Boolean).join(', '), href: `/doctor/${d.slug}` })) }] : []), ...(x.claimedBy ? [] : [{ h: 'Is this your facility?', p: 'Nobody has claimed this page yet.', list: [{ text: 'Claim it', href: `/claim?place=${x.slug}` }] }])],
    };
  };

  const doctor = (x: DirectoryDoctor): PublicPage => {
    const path = `/doctor/${x.slug}`;
    const places = x.places.map((id) => directory.all().byId.get(id)).filter((p): p is Listing => Boolean(p && !p.isHidden));
    const field = x.specialty ? fieldName(x.specialty)[0] : '';
    const facts: [string, Item][] = [];
    if (field) facts.push(['Field', { text: field }]);
    if (x.post) facts.push(['Post', { text: x.post }]);
    if (x.department) facts.push(['Department', { text: x.department }]);
    if (x.degrees) facts.push(['Degrees', { text: x.degrees }]);
    facts.push(['BMDC number', { text: x.bmdc || 'Not published by the source' }]);
    facts.push(...places.map((p): [string, Item] => ['Works at', { text: `${p.name}, ${placeText(p)}`, href: `/place/${p.slug}` }]), ['Status', { text: x.claimedBy ? 'Verified. The doctor keeps these details.' : 'Not verified and not claimed. DocConnect takes no bookings for this doctor.' }], ['Collected on', { text: x.collected }]);
    return {
      path, name: x.name, group: 'doctor', updated: x.updated, title: titles().get(path)!, types: ['Physician', 'BreadcrumbList'], sources: [sourceItem(x)],
      description: clip(`${x.name}${x.post ? `, ${x.post}` : ''}${x.department ? `, ${x.department}` : ''}${places[0] ? `, ${places[0].name}, ${places[0].district}` : ''}. From the official staff list; not a booking page.`, 165),
      keywords: [...new Set([x.name, x.nameBn, field, x.department, places[0]?.name, places[0]?.district])].filter(Boolean).join(', '),
      jsonLd: [{ '@context': 'https://schema.org', '@type': 'Physician', '@id': `${site}${path}`, name: x.name, ...(x.nameBn ? { alternateName: x.nameBn } : {}), url: `${site}${path}`, ...(field ? { medicalSpecialty: field } : {}), ...(places.length ? { hospitalAffiliation: places.map((p) => ({ '@type': 'Hospital', '@id': `${site}/place/${p.slug}`, name: p.name })) } : {}) }, crumbs(site, [[BRAND, '/'], ['Places', '/places'], ...places.slice(0, 1).map((p): [string, string] => [p.name, `/place/${p.slug}`]), [x.name, path]])],
      blocks: [{ facts }, { h: 'Is this you?', p: 'You can take over this page, or ask for it to be removed.', list: [{ text: 'Claim this page', href: `/claim?doctor=${x.slug}` }, { text: 'Remove this page', href: `/claim?doctor=${x.slug}&remove=1` }] }],
    };
  };

  const district = (d: string): PublicPage => {
    const path = districtPath(d);
    const list = directory.visible().filter((x) => x.district === d);
    const counts = LISTING_TYPES.map((t) => [t, list.filter((x) => x.type === t)] as const).filter(([, l]) => l.length);
    const summary = counts.map(([t, l]) => plural(l.length, TYPE_NAME[t][0].toLowerCase())).join(', ');
    return {
      path, name: d, group: 'district', updated: Math.max(0, ...list.map((x) => x.updated)), title: `Hospitals and clinics in ${d} (${districtName(d)[1]}) | ${BRAND}`, types: ['CollectionPage', 'BreadcrumbList'], sources: [sourceItem({ source: 'osm', sourceUrl: '' })],
      description: clip(`${list.length ? `${summary} in ${d} district, Bangladesh` : `Health facilities in ${d} district, Bangladesh`}, with address, phone where one is public, and a map.`, 165), keywords: `hospital in ${d}, clinic in ${d}, dental clinic in ${d}, ${districtName(d)[1]} হাসপাতাল`,
      jsonLd: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: `Hospitals and clinics in ${d}`, url: `${site}${path}`, about: { '@type': 'AdministrativeArea', name: `${d} District, Bangladesh` } }, crumbs(site, [[BRAND, '/'], ['Places', '/places'], [d, path]])],
      blocks: [{ p: `${plural(list.length, 'place')} in ${d} from open public sources. The list is not complete, and most places are not verified, so call before you travel.` }, ...counts.map(([t, l]) => ({ h: `${TYPE_PLURAL[t][0]} (${l.length})`, list: l.map((x) => ({ text: [x.name, x.upazila, x.phones[0]].filter(Boolean).join(', '), href: `/place/${x.slug}` })) }))],
    };
  };

  const fixed = (path: string): PublicPage | undefined => {
    const list = directory.visible();
    const by = new Map(DISTRICTS.map((d) => [d, 0]));
    for (const x of list) by.set(x.district, (by.get(x.district) ?? 0) + 1);
    const web = { '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, url: `${site}/`, inLanguage: ['en', 'bn'] };
    const base = { path, group: 'page' as const, updated: Math.max(0, ...list.map((x) => x.updated)), sources: [] as Item[] };
    const districts = { h: 'By district', list: DISTRICTS.map((d) => ({ text: `${d} (${districtName(d)[1]}): ${plural(by.get(d)!, 'place')}`, href: districtPath(d) })) };
    if (path === '/') {
      return { ...base, name: 'Home', title: 'DocConnect: doctors, serials and clinics in one place', description: 'Find hospitals, clinics and doctors near you in Bangladesh, take a serial and follow it live. One system for patients, doctors, clinics, labs and pharmacies.', keywords: 'doctor serial Bangladesh, hospital near me, clinic software Bangladesh, ডাক্তার সিরিয়াল, কাছের হাসপাতাল', types: ['WebSite', 'Organization'], jsonLd: [web, { '@context': 'https://schema.org', '@type': 'Organization', name: BRAND, url: `${site}/`, logo: `${site}/icons/icon-512.png`, areaServed: 'BD' }],
        blocks: [{ p: 'DocConnect is one system for patients, doctors, clinics, labs, pharmacies and ambulances in Bangladesh, in Bangla and English.' }, { p: `The map holds ${plural(list.length, 'real place')} from open public sources. The doctors, partner clinics and prices in the sample are invented. In an emergency, call 999.` }, { h: 'Start here', list: [{ text: 'Find care on the map', href: '/nearby' }, { text: 'Hospitals and clinics by district', href: '/places' }, { text: 'Get the app', href: '/download' }, { text: 'Questions', href: '/faq' }, { text: 'Claim your hospital or join as a doctor', href: '/claim' }] }] };
    }
    if (path === '/nearby') return { ...base, name: 'Find care on the map', title: 'Hospitals, clinics and dentists near you | DocConnect', description: 'A map of hospitals, clinics, dental clinics and pharmacies in all 64 districts of Bangladesh, nearest first. No account needed.', keywords: 'hospital near me, clinic near me, dentist near me, কাছের হাসপাতাল', types: ['WebPage'], jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Find care near you', url: `${site}/nearby` }], sources: [sourceItem({ source: 'osm', sourceUrl: '' })], blocks: [{ p: 'Search by name, area or district, or use your location to see the nearest first.' }, districts] };
    if (path === '/places') return { ...base, name: 'All districts', title: 'Hospitals and clinics in Bangladesh by district | DocConnect', description: `${plural(list.length, 'hospital, clinic and dental clinic', 'hospitals, clinics and dental clinics')} in all 64 districts of Bangladesh, from open public sources.`, keywords: 'hospital list Bangladesh, clinic list Bangladesh, বাংলাদেশের হাসপাতালের তালিকা', types: ['CollectionPage', 'BreadcrumbList'], jsonLd: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Hospitals and clinics in Bangladesh', url: `${site}/places` }, crumbs(site, [[BRAND, '/'], ['Places', '/places']])], sources: [sourceItem({ source: 'osm', sourceUrl: '' })], blocks: [{ p: `${plural(list.length, 'place')} from open public sources. Not every hospital or clinic in the country is listed yet.` }, districts] };
    if (path === '/download') return { ...base, name: 'Get the app', title: 'Get the DocConnect app on your phone | DocConnect', description: 'Put DocConnect on an Android phone, iPhone or computer from the browser. It is free and takes almost no space. There is no app store version yet.', keywords: 'DocConnect app, DocConnect download, ডককানেক্ট অ্যাপ', types: ['WebApplication'], jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: BRAND, url: `${site}/download`, applicationCategory: 'HealthApplication', operatingSystem: 'Android, iOS, Windows, macOS', offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' } }], blocks: [{ p: 'DocConnect installs from the browser. It is not in the Play Store or the App Store yet.' }, { h: 'Android', p: 'Open the site in Chrome, open the menu and choose Add to Home screen.' }, { h: 'iPhone', p: 'Open the site in Safari, press Share and choose Add to Home Screen.' }, { h: 'Computer', p: 'In Chrome or Edge, press the install button at the end of the address bar.' }] };
    if (path === '/faq') return { ...base, name: 'Questions', title: 'Questions about DocConnect | DocConnect', description: 'Accounts, who can see your health records, clinics, Bangla, and what is real on DocConnect today.', keywords: 'DocConnect help, DocConnect questions', types: ['FAQPage'], jsonLd: [{ '@context': 'https://schema.org', '@type': 'FAQPage', url: `${site}/faq`, mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: a[0] } })) }], blocks: FAQ.flatMap(({ q, a }) => [{ h: q[0], p: a[0] }, { h: q[1], p: a[1] }]) };
    if (path === '/claim') return { ...base, name: 'Claim or apply', title: 'Claim your hospital or clinic, or join as a doctor | DocConnect', description: 'Take over the page of your hospital, clinic or chamber, join as a doctor, or ask for a page to be removed. Free. A person checks every request.', keywords: 'claim hospital listing, join as doctor', types: ['WebPage'], jsonLd: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Claim or apply', url: `${site}/claim` }], blocks: [{ p: 'Owners can take over their page, and doctors can join with their BMDC number. A person at DocConnect checks every request before anything changes. It is free.' }] };
    return undefined;
  };

  const FIXED = ['/', '/nearby', '/places', '/download', '/faq', '/claim'];
  /** The page behind an address. A joined entry answers with its new address. */
  const find = (path: string): PublicPage | undefined => {
    const [, first, second, extra] = path.split('/');
    if (extra !== undefined) return undefined;
    if (first === 'place' && second) { const x = directory.bySlug(second); return x && place(x); }
    if (first === 'doctor' && second) { const x = directory.doctorBySlug(second); return x && doctor(x); }
    if (first === 'places' && second) { const d = BY_SLUG.get(second); return d ? district(d) : undefined; }
    return fixed(path);
  };
  const paths = () => [...FIXED, ...DISTRICTS.map(districtPath), ...directory.visible().map((x) => `/place/${x.slug}`), ...directory.visibleDoctors().map((x) => `/doctor/${x.slug}`)];
  return { find, paths, slugOf: slugify };
};
export type Pages = ReturnType<typeof createPages>;
