import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { formOf, genericKey, type MedicineFile } from '../src/lib/medicineList.ts';
import { SOURCES, type RawMedicine } from './medicineSources.ts';

/** Builds public/data/medicines.json from the files in data/medicines.
 *  Run: npm run medicines. The same files always give the same list. */

const clean = (v: string) => v.replaceAll('\u00ad', '').replace(/\s+/g, ' ').trim();
const flat = (v: string) => clean(v).toLowerCase().replace(/[^a-z0-9.%+/]/g, '');
const MAKER_WORDS = /\b(ltd|limited|plc|pharmaceuticals?|pharma|laboratories|laboratory|labs?|bangladesh|company|co|inc|the|industries|private|pvt)\b/g;
/** One company with two plants is one maker: "Square ..., Gazipur" and "..., Pabna". */
const makerKey = (v: string) => clean(v).split(/[,(]/)[0].toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(MAKER_WORDS, '').replace(/ /g, '');
/** "500 mg + 65 mg" and "65 mg+500 mg" are one strength. */
const strengthKey = (v: string) => flat(v).split('+').sort().join('+');
/** Some lists write the strength into the name: "Napa 500", 500 mg. */
const brandKey = (brand: string, strength: string) => {
  const first = /^[\d.]+/.exec(flat(strength))?.[0];
  return flat(first ? clean(brand).replace(new RegExp(`\\s*${first.replace('.', '\\.')}(\\s*(mg|ml|mcg|iu))?$`, 'i'), '') : brand);
};
const keyOf = (r: RawMedicine) => [brandKey(r.brand, r.strength), strengthKey(r.strength), formOf(r.form), makerKey(r.maker)].join('|');

export const build = (dir: string, read = SOURCES) => {
  const rows = new Map<string, RawMedicine & { id: string; source: number; prices: number[] }>();
  const uses = new Map<string, string>();
  const counts: { read: number; added: number; joined: number }[] = [];
  read.forEach((source, at) => {
    const raw = source.read(dir);
    const count = { read: raw?.length ?? 0, added: 0, joined: 0 };
    for (const r of raw ?? []) {
      const row = { ...r, brand: clean(r.brand), generic: clean(r.generic), strength: clean(r.strength), form: clean(r.form), maker: clean(r.maker), use: clean(r.use) };
      if (!row.brand || !row.generic) continue;
      if (row.use && !uses.has(genericKey(row.generic))) uses.set(genericKey(row.generic), row.use);
      const key = keyOf(row);
      const old = rows.get(key);
      if (old) { old.prices[at] ||= row.price; count.joined++; continue; }
      const prices: number[] = [];
      prices[at] = row.price;
      rows.set(key, { ...row, id: r.id ?? `d${createHash('sha1').update(key).digest('hex').slice(0, 9)}`, source: at, prices });
      count.added++;
    }
    counts.push(count);
  });
  const table = () => { const at = new Map<string, number>(); return { list: at, add: (v: string) => at.get(v) ?? (at.set(v, at.size), at.size - 1) }; };
  const [generics, forms, makers] = [table(), table(), table()];
  const list = [...rows.values()].sort((a, b) => a.brand.localeCompare(b.brand, 'en') || a.id.localeCompare(b.id));
  const file: MedicineFile = {
    sources: read.map(({ id, name, date, licence, url }) => ({ id, name, date, licence, url })),
    rows: list.map((r) => [r.id, r.brand, generics.add(r.generic), r.strength, forms.add(r.form), makers.add(r.maker), r.source, read.map((_, i) => r.prices[i] || 0), r.pack]),
    generics: [], forms: [], makers: [],
  };
  file.generics = [...generics.list.keys()].map((name) => [name, uses.get(genericKey(name)) ?? '']);
  file.forms = [...forms.list.keys()];
  file.makers = [...makers.list.keys()];
  return { file, counts };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  const { file, counts } = build(here('../data/medicines'));
  if (!file.rows.length) { console.error('No files found in data/medicines. See docs/FREE_STACK.md'); process.exit(1); }
  writeFileSync(here('../public/data/medicines.json'), JSON.stringify(file));
  SOURCES.forEach((s, i) => console.log(`${s.id}: read ${counts[i].read}, new ${counts[i].added}, already there ${counts[i].joined}`));
  console.log(`${file.rows.length} medicines, ${file.generics.length} generic names, ${file.makers.length} makers, ${file.generics.filter((g) => g[1]).length} generics with a use`);
}
