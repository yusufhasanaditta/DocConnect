import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import { CareError } from '../../src/lib/careEngine.ts';
import { LISTING_TYPES, DISTRICTS, cleanPhone, pack, plainName, slugify, unpack, DOCTOR_FIELDS, type DirectoryDoctor, type DirectoryFile, type DoctorSeed, type Listing, type ListingSeed } from '../../src/lib/directory.ts';
import { roadKm } from '../../src/lib/geo.ts';
import type { ImportRun } from '../../src/lib/siteTypes.ts';
import { bump, together, versionOf } from './tables.ts';

const LISTS = new Set(['focus', 'phones', 'edited', 'places']);
const FLAGS = new Set(['isPublic', 'hasEmergency', 'isHidden']);
const PLACE_KEYS = ['slug', 'name', 'nameBn', 'type', 'kind', 'focus', 'district', 'upazila', 'address', 'lat', 'lng', 'phones', 'phoneSource', 'website', 'hours', 'isPublic', 'hasEmergency', 'source', 'sourceUrl', 'collected'] as const;
const DOCTOR_KEYS = ['slug', 'name', 'nameBn', 'specialty', 'department', 'post', 'degrees', 'bmdc', 'places', 'source', 'sourceUrl', 'collected'] as const;
const OWN_KEYS = ['id', 'status', 'claimedBy', 'isHidden', 'updated', 'edited'] as const;
type Row = Record<string, string | number>;
const read = <T>(row: Row): T => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, LISTS.has(k) ? JSON.parse(String(v)) : FLAGS.has(k) ? v === 1 : v])) as T;
const value = (k: string, v: unknown) => (LISTS.has(k) ? JSON.stringify(v) : FLAGS.has(k) ? Number(v) : v) as string | number;

/** Two entries this close with one name are one place. */
const SAME_KM = 0.5;
export const isSamePlace = (a: ListingSeed, b: ListingSeed) => a.district === b.district && plainName(a.name) === plainName(b.name) && (a.phones.some((x) => b.phones.includes(x)) || roadKm(a, b) < SAME_KM);

/** The collected file, as it was built into the site. */
const FILES = ['../../public', '../../dist', '../public'].map((dir) => new URL(`${dir}/data/directory.json`, import.meta.url));
export const collectedFile = (paths: (URL | string)[] = FILES): DirectoryFile => {
  const at = paths.find((f) => existsSync(f));
  return at ? (JSON.parse(readFileSync(at, 'utf8')) as DirectoryFile) : { asOf: '', words: { districts: [], upazilas: [], kinds: [], focus: [] }, places: [], doctors: [] };
};

const fail = (): never => { throw new CareError('invalid'); };
const words = (v: unknown, max: number, isNeeded = false) => { const s = typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : ''; return s.length > max || (isNeeded && s.length < 2) ? fail() : s; };
const website = (v: unknown) => { const s = words(v, 200); if (!s) return ''; const full = /^https?:\/\//i.test(s) ? s : `https://${s}`; return URL.canParse(full) && /^https?:$/.test(new URL(full).protocol) ? full : fail(); };
const phonesIn = (v: unknown) => { const list = (Array.isArray(v) ? v : String(v ?? '').split(/[,;\n]/)).map(String).map((x) => x.trim()).filter(Boolean); const clean = list.map(cleanPhone); return clean.length > 5 || clean.some((x) => !x) ? fail() : [...new Set(clean)]; };
/** Checks what a person typed. Only fields that were sent are returned. */
const placeFields = (f: Record<string, unknown>): Partial<Listing> => ({
  ...('name' in f ? { name: words(f.name, 140, true) } : {}), ...('nameBn' in f ? { nameBn: words(f.nameBn, 140) } : {}),
  ...('type' in f ? { type: LISTING_TYPES.find((t) => t === f.type) ?? fail() } : {}),
  ...('district' in f ? { district: DISTRICTS.includes(String(f.district)) ? String(f.district) : fail() } : {}),
  ...('upazila' in f ? { upazila: words(f.upazila, 60) } : {}), ...('address' in f ? { address: words(f.address, 200) } : {}), ...('hours' in f ? { hours: words(f.hours, 120) } : {}),
  ...('website' in f ? { website: website(f.website) } : {}), ...('phones' in f ? { phones: phonesIn(f.phones) } : {}),
  ...('hasEmergency' in f ? { hasEmergency: f.hasEmergency === true } : {}), ...('isPublic' in f ? { isPublic: f.isPublic === true } : {}),
  ...('lat' in f || 'lng' in f ? (() => { const [lat, lng] = [Number(f.lat), Number(f.lng)]; return lat > 20.3 && lat < 26.8 && lng > 87.9 && lng < 92.8 ? { lat, lng } : fail(); })() : {}),
});
const doctorFields = (f: Record<string, unknown>): Partial<DirectoryDoctor> => ({
  ...('name' in f ? { name: words(f.name, 100, true) } : {}), ...('nameBn' in f ? { nameBn: words(f.nameBn, 100) } : {}), ...('department' in f ? { department: words(f.department, 100) } : {}), ...('post' in f ? { post: words(f.post, 100) } : {}), ...('degrees' in f ? { degrees: words(f.degrees, 160) } : {}),
  ...('bmdc' in f ? { bmdc: /^([AD]-?)?\d{3,7}$|^$/i.test(words(f.bmdc, 12)) ? words(f.bmdc, 12) : fail() } : {}),
  ...('specialty' in f ? { specialty: f.specialty === '' || String(f.specialty) in DOCTOR_FIELDS ? String(f.specialty) : fail() } : {}),
});
/** What an owner may change. The name, type and place on the map stay with DocConnect. */
const OWNER_FIELDS = ['nameBn', 'address', 'phones', 'website', 'hours', 'hasEmergency'];

export const createDirectory = (sql: DatabaseSync) => {
  let kept: { version: number; listings: Listing[]; doctors: DirectoryDoctor[]; bySlug: Map<string, Listing>; byId: Map<string, Listing>; doctorBySlug: Map<string, DirectoryDoctor>; json?: string } | undefined;
  const all = () => {
    const version = versionOf(sql, 'directory');
    if (kept?.version === version) return kept;
    const listings = (sql.prepare('SELECT * FROM listings ORDER BY district, name').all() as Row[]).map((r) => read<Listing>(r));
    const doctors = (sql.prepare('SELECT * FROM directory_doctors ORDER BY name').all() as Row[]).map((r) => read<DirectoryDoctor>(r));
    kept = { version, listings, doctors, bySlug: new Map(listings.map((x) => [x.slug, x])), byId: new Map(listings.map((x) => [x.id, x])), doctorBySlug: new Map(doctors.map((x) => [x.slug, x])) };
    return kept;
  };
  const writer = (table: string, own: readonly string[]) => {
    const keys = [...OWN_KEYS, ...own];
    const add = sql.prepare(`INSERT INTO ${table} (${keys.join()}) VALUES (${keys.map(() => '?').join()}) ON CONFLICT (id) DO UPDATE SET ${keys.slice(1).map((k) => `${k} = excluded.${k}`).join()}`);
    return (row: object) => { add.run(...keys.map((k) => value(k, (row as Record<string, unknown>)[k]))); };
  };
  const writers = { listings: writer('listings', PLACE_KEYS), directory_doctors: writer('directory_doctors', DOCTOR_KEYS) };
  const put = (table: keyof typeof writers, row: object) => writers[table](row);
  const lastRun = () => (sql.prepare('SELECT json FROM imports ORDER BY at DESC LIMIT 1').get() as { json: string } | undefined);
  const runs = () => (sql.prepare('SELECT json FROM imports ORDER BY at DESC LIMIT 50').all() as { json: string }[]).map((r) => JSON.parse(r.json) as ImportRun);
  const listing = (id: unknown) => all().byId.get(String(id)) ?? (() => { throw new CareError('not_found'); })();
  const doctor = (id: unknown) => all().doctors.find((x) => x.id === id) ?? (() => { throw new CareError('not_found'); })();
  const freeSlug = (slug: string, taken: { has: (s: string) => boolean }) => { let s = slug || 'place'; for (let i = 2; taken.has(s); i++) s = `${slug}-${i}`; return s; };
  const saveRows = (table: 'listings' | 'directory_doctors', rows: object[]) => { for (const x of rows) put(table, x); bump(sql, 'directory'); };

  /** Brings in the collected file. Runs as often as wanted: known entries are
   *  updated, except for what a person changed, and nothing deleted comes back. */
  const load = (file: DirectoryFile, by: string, now: number): ImportRun => together(sql, () => {
    const { places, doctors } = unpack(file);
    const old = all();
    const gone = new Set((sql.prepare('SELECT id FROM gone').all() as { id: string }[]).map((r) => r.id));
    const near = new Map<string, Listing[]>();
    const keyOf = (x: ListingSeed) => `${plainName(x.name)}|${x.district}`;
    for (const x of old.listings) near.set(keyOf(x), [...(near.get(keyOf(x)) ?? []), x]);
    const run = <S extends { id: string; slug: string }, T extends S & { edited: string[]; status: string }>(table: 'listings' | 'directory_doctors', seeds: S[], known: Map<string, T>, keys: readonly string[], isTwin: (s: S) => boolean) => {
      const slugs = new Set([...known.values()].map((x) => x.slug));
      const count = { added: 0, changed: 0, same: 0, skipped: 0 };
      for (const seed of seeds) {
        const own = known.get(seed.id);
        if (gone.has(seed.id) || (!own && isTwin(seed))) { count.skipped++; continue; }
        const from = seed as unknown as Record<string, unknown>;
        if (!own) {
          const slug = freeSlug(seed.slug, slugs);
          slugs.add(slug);
          put(table, { ...Object.fromEntries(keys.map((k) => [k, from[k]])), id: seed.id, slug, status: 'unverified', claimedBy: '', isHidden: false, updated: now, edited: [] });
          count.added++;
          continue;
        }
        // The address of a page never changes once people may have linked to it.
        const next: Record<string, unknown> = { ...own };
        for (const k of keys) if (k !== 'slug' && !own.edited.includes(k)) next[k] = from[k];
        const isSame = keys.every((k) => k === 'collected' || JSON.stringify(next[k]) === JSON.stringify((own as unknown as Record<string, unknown>)[k]));
        if (isSame && next.collected === (own as unknown as Record<string, unknown>).collected) { count.same++; continue; }
        put(table, { ...next, updated: isSame ? (own as unknown as { updated: number }).updated : now });
        count[isSame ? 'same' : 'changed']++;
      }
      return count;
    };
    const done: ImportRun = {
      id: randomUUID(), at: now, by, asOf: file.asOf,
      places: run('listings', places as ListingSeed[], old.byId, PLACE_KEYS, (x) => (near.get(keyOf(x)) ?? []).some((y) => isSamePlace(x, y))),
      doctors: run('directory_doctors', doctors as DoctorSeed[], new Map(old.doctors.map((x) => [x.id, x])), DOCTOR_KEYS, () => false),
    };
    sql.prepare('INSERT INTO imports (id, at, json) VALUES (?, ?, ?)').run(done.id, now, JSON.stringify(done));
    bump(sql, 'directory');
    return done;
  });

  const edit = (id: unknown, fields: Record<string, unknown>, now: number, by: 'admin' | 'owner') => {
    const old = listing(id);
    const clean = placeFields(by === 'owner' ? Object.fromEntries(Object.entries(fields).filter(([k]) => OWNER_FIELDS.includes(k))) : fields);
    const changed = Object.keys(clean).filter((k) => JSON.stringify(clean[k as keyof Listing]) !== JSON.stringify(old[k as keyof Listing]));
    if (!changed.length) return old;
    const next: Listing = { ...old, ...clean, ...(changed.includes('phones') ? { phoneSource: clean.phones!.length ? 'list' : 'none' } : {}), edited: [...new Set([...old.edited, ...changed, ...(changed.includes('phones') ? ['phoneSource'] : [])])], updated: now };
    saveRows('listings', [next]);
    return next;
  };

  return {
    all, listing, doctor, load, runs, edit,
    isEmpty: () => !lastRun(),
    visible: () => all().listings.filter((x) => !x.isHidden),
    visibleDoctors: () => all().doctors.filter((x) => !x.isHidden),
    /** What the public map loads, kept ready between changes. */
    json: () => { const a = all(); a.json ??= JSON.stringify(pack(a.listings.filter((x) => !x.isHidden), a.doctors.filter((x) => !x.isHidden), runs()[0]?.asOf ?? '')); return a.json; },
    packed: (places: Listing[], doctors: DirectoryDoctor[]) => pack(places, doctors, runs()[0]?.asOf ?? ''),
    /** The page behind an address, or the one it was joined into. */
    bySlug: (slug: string) => {
      const own = all().bySlug.get(slug);
      if (own) return own.isHidden ? undefined : own;
      const old = sql.prepare("SELECT intoId FROM gone WHERE slug = ? AND intoId <> ''").get(slug) as { intoId: string } | undefined;
      const into = old && all().byId.get(old.intoId);
      return into && !into.isHidden ? into : undefined;
    },
    doctorBySlug: (slug: string) => { const x = all().doctorBySlug.get(slug); return x && !x.isHidden ? x : undefined; },
    claimedBy: (orgId: string) => ({ listings: all().listings.filter((x) => x.claimedBy === orgId), doctors: all().doctors.filter((x) => x.claimedBy === orgId) }),
    add: (f: Record<string, unknown>, now: number) => {
      const clean = placeFields({ nameBn: '', upazila: '', address: '', hours: '', website: '', phones: [], ...f, type: f.type, district: f.district, lat: f.lat, lng: f.lng, name: f.name }) as Listing;
      const id = `own-${randomUUID().slice(0, 13)}`;
      const row: Listing = { hasEmergency: false, isPublic: false, ...clean, id, slug: freeSlug(slugify(clean.name, clean.upazila, clean.district), all().bySlug), kind: clean.type === 'diagnostic' ? 'diagnostic' : clean.type === 'hospital' ? 'general' : 'clinic', focus: [], phoneSource: clean.phones.length ? 'list' : 'none', source: 'admin', sourceUrl: '', collected: new Date(now).toISOString().slice(0, 10), status: 'unverified', claimedBy: '', isHidden: false, updated: now, edited: [] };
      if (all().listings.some((x) => isSamePlace(x, row))) throw new CareError('already_booked');
      saveRows('listings', [row]);
      return row;
    },
    editDoctor: (id: unknown, f: Record<string, unknown>, now: number) => {
      const old = doctor(id);
      const clean = doctorFields(f);
      const changed = Object.keys(clean).filter((k) => clean[k as keyof DirectoryDoctor] !== old[k as keyof DirectoryDoctor]);
      const next: DirectoryDoctor = { ...old, ...clean, edited: [...new Set([...old.edited, ...changed])], updated: now };
      if (changed.length) saveRows('directory_doctors', [next]);
      return next;
    },
    setHidden: (ids: string[], isHidden: boolean, now: number) => saveRows('listings', ids.map((id) => ({ ...listing(id), isHidden, updated: now }))),
    setDoctorHidden: (id: string, isHidden: boolean, now: number) => saveRows('directory_doctors', [{ ...doctor(id), isHidden, updated: now }]),
    setVerified: (ids: string[], isVerified: boolean, now: number) => saveRows('listings', ids.map((id) => ({ ...listing(id), status: isVerified ? 'verified' : 'unverified', updated: now }))),
    /** Hands an entry to a real account, or takes it back. */
    give: (id: string, orgId: string, now: number) => saveRows('listings', [{ ...listing(id), claimedBy: orgId, status: orgId ? 'verified' : 'unverified', updated: now }]),
    giveDoctor: (id: string, orgId: string, now: number) => saveRows('directory_doctors', [{ ...doctor(id), claimedBy: orgId, status: orgId ? 'verified' : 'unverified', updated: now }]),
    remove: (ids: string[], now: number) => together(sql, () => {
      for (const id of ids) { const x = listing(id); sql.prepare('INSERT OR REPLACE INTO gone (id, slug, intoId, at) VALUES (?, ?, ?, ?)').run(x.id, x.slug, '', now); sql.prepare('DELETE FROM listings WHERE id = ?').run(x.id); }
      bump(sql, 'directory');
    }),
    removeDoctor: (id: string, now: number) => together(sql, () => { const x = doctor(id); sql.prepare('INSERT OR REPLACE INTO gone (id, slug, intoId, at) VALUES (?, ?, ?, ?)').run(x.id, x.slug, '', now); sql.prepare('DELETE FROM directory_doctors WHERE id = ?').run(x.id); bump(sql, 'directory'); }),
    /** The kept entry is filled up with what only the other one had. */
    merge: (keepId: string, dropId: string, now: number) => together(sql, () => {
      const [keep, drop] = [listing(keepId), listing(dropId)];
      if (keep.id === drop.id || (keep.claimedBy && drop.claimedBy && keep.claimedBy !== drop.claimedBy)) fail();
      const gaps = (['nameBn', 'upazila', 'address', 'website', 'hours'] as const).filter((k) => !keep[k] && drop[k]);
      const phones = [...new Set([...keep.phones, ...drop.phones])].slice(0, 5);
      const next: Listing = { ...keep, ...Object.fromEntries(gaps.map((k) => [k, drop[k]])), phones, phoneSource: keep.phones.length ? keep.phoneSource : drop.phoneSource, focus: [...new Set([...keep.focus, ...drop.focus])], hasEmergency: keep.hasEmergency || drop.hasEmergency, claimedBy: keep.claimedBy || drop.claimedBy, status: keep.status === 'verified' || drop.status === 'verified' ? 'verified' : 'unverified', edited: [...new Set([...keep.edited, ...gaps, 'phones', 'phoneSource', 'focus', 'hasEmergency'])], updated: now };
      put('listings', next);
      for (const d of all().doctors.filter((x) => x.places.includes(drop.id))) put('directory_doctors', { ...d, places: [...new Set(d.places.map((p) => (p === drop.id ? keep.id : p)))], edited: [...new Set([...d.edited, 'places'])] });
      sql.prepare('UPDATE gone SET intoId = ? WHERE intoId = ?').run(keep.id, drop.id);
      sql.prepare('INSERT OR REPLACE INTO gone (id, slug, intoId, at) VALUES (?, ?, ?, ?)').run(drop.id, drop.slug, keep.id, now);
      sql.prepare('DELETE FROM listings WHERE id = ?').run(drop.id);
      bump(sql, 'directory');
      return next;
    }),
    /** Pairs that carry one name in one district and may be the same place. */
    twins: (): [string, string][] => {
      const seen = new Map<string, Listing[]>();
      for (const x of all().listings) { const k = `${plainName(x.name)}|${x.district}|${x.upazila}`; seen.set(k, [...(seen.get(k) ?? []), x]); }
      return [...seen.values()].filter((g) => g.length > 1 && g.length < 6 && plainName(g[0].name).length > 9).flatMap((g) => g.slice(1).filter((x) => roadKm(g[0], x) < 5).map((x): [string, string] => [g[0].id, x.id])).slice(0, 200);
    },
  };
};
export type Directory = ReturnType<typeof createDirectory>;
