import { classesFor, type Drug, type Form } from '../data/drugs.ts';

/** The real medicine list: what the built file holds, how a row becomes a
 *  medicine, and the search. The server and the browser both run this. */
export interface MedicineFile {
  sources: { id: string; name: string; date: string; licence: string; url: string }[];
  /** [name, short use] */
  generics: [string, string][];
  forms: string[];
  makers: string[];
  /** [id, brand, generic, strength, form, maker, source, price in each source, pack] */
  rows: [string, string, number, string, number, number, number, number[], string][];
}

const FORMS: [RegExp, Form][] = [
  [/inject|infusion|vaccine|\biv\b|\bim\b/i, 'injection'], [/drop|ophthalmic solution|ophthalmic suspension/i, 'drops'], [/suppositor|pessar/i, 'suppository'],
  [/inhal|nebuli|nasal spray|aerosol|cozycap|respirator/i, 'inhaler'], [/cream|ointment|gel\b|lotion|topical|shampoo|rub|scalp/i, 'cream'],
  [/tablet/i, 'tablet'], [/capsule/i, 'capsule'], [/syrup|suspension|oral solution|elixir|linctus|solution/i, 'syrup'], [/sachet|saline|powder|granule|effervescent/i, 'sachet'],
];
export const formOf = (label: string): Form => FORMS.find(([rx]) => rx.test(label))?.[1] ?? 'other';
/** "Acyclovir (Injection)" and "acyclovir" are one generic. */
export const genericKey = (name: string) => name.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9+]/g, '').split('+').sort().join('+');

/** Facts on a generic from United States labels. A reference, not local advice. */
export interface GenericInfo { name: string; usName: string; uses: string; warnings: string; stop: string; at: number; /** The service did not answer; this is the last copy. */ stale: boolean; found: boolean }
export interface MedicineAnswer { count: number; sources: MedicineFile['sources']; items: Drug[]; generics: { generic: string; use: string }[] }
export interface MedicineIndex { count: number; sources: MedicineFile['sources']; get: (id: string) => Drug | undefined; find: (query: string, limit?: number) => Drug[]; brandsOf: (generic: string, limit?: number) => Drug[]; genericsFor: (problem: string, limit?: number) => { generic: string; use: string }[] }

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9.\u0980-\u09ff]+/g, ' ').trim();
const grams = (s: string) => { const p = `  ${s} `; const out = new Set<string>(); for (let i = 0; i < p.length - 2; i++) out.add(p.slice(i, i + 3)); return out; };

/** What a doctor types, and the words a label uses for it. */
const SAME: [RegExp, string[]][] = [
  [/^(fever|pyrexia|febrile|জ্বর)$/, ['fever', 'pyrexia', 'febrile']], [/^(uti)$/, ['urinary tract']], [/^(htn|hypertension|প্রেসার|রক্তচাপ)$/, ['hypertension', 'high blood pressure']],
  [/^(dm|t2dm|diabetes|diabetic|ডায়াবেটিস)$/, ['diabetes', 'diabetic', 'glycaemic', 'glycemic']], [/^(gastric|acidity|gerd|heartburn|গ্যাস্ট্রিক|অ্যাসিডিটি)$/, ['gastric', 'reflux', 'heartburn', 'peptic', 'hyperacidity', 'duodenal ulcer', 'dyspepsia']],
  [/^(allergy|allergic|এলার্জি|অ্যালার্জি)$/, ['allergy', 'allergic', 'urticaria']], [/^(asthma|হাঁপানি)$/, ['asthma', 'bronchospasm']], [/^(cough|কাশি)$/, ['cough', 'mucolytic', 'expectorant']],
  [/^(diarrh?o?ea|loose|ডায়রিয়া|পাতলা)$/, ['diarrhea', 'diarrhoea']], [/^(vomit(ing)?|nausea|বমি)$/, ['vomiting', 'nausea', 'emesis']], [/^(typhoid|enteric|টাইফয়েড)$/, ['typhoid', 'enteric fever', 'salmonella']],
  [/^(headache|মাথাব্যথা)$/, ['headache']], [/^(migraine|মাইগ্রেন)$/, ['migraine']], [/^(pain|ব্যথা)$/, ['pain', 'analgesic']], [/^(an(a)?emia|রক্তশূন্যতা)$/, ['anemia', 'anaemia', 'iron deficiency']],
  [/^(cholesterol|dyslipid.*|কোলেস্টেরল)$/, ['cholesterol', 'dyslipid', 'hyperlipid', 'hypercholesterol']], [/^(throat|গলা)$/, ['throat', 'pharyngitis', 'tonsillitis']], [/^(pneumonia|নিউমোনিয়া)$/, ['pneumonia', 'lower respiratory']],
  [/^(depression|বিষণ্নতা)$/, ['depression', 'depressive']], [/^(sleep|insomnia|ঘুম)$/, ['insomnia', 'sleep']], [/^(worms?|কৃমি)$/, ['worm', 'helminth', 'ascari']], [/^(itch(ing)?|চুলকানি)$/, ['pruritus', 'itching', 'scabies']],
];
/** Words that say nothing about which illness it is. */
const EMPTY = new Set(['type', 'high', 'low', 'blood', 'pressure', 'with', 'and', 'the', 'for', 'infection', 'acute', 'chronic', 'viral', 'mild', 'severe', 'days', 'since', 'has', 'body', 'ache']);

export const buildIndex = (file: MedicineFile, extra: Drug[] = []): MedicineIndex => {
  const { rows, generics, forms, makers, sources } = file;
  const at = new Map(rows.map((r, i) => [r[0], i]));
  const mine = new Map(extra.map((d) => [d.id, d]));
  const make = (r: MedicineFile['rows'][number]): Drug => {
    const [id, brand, g, strength, f, maker, source, prices, pack] = r;
    // The newest source with a price speaks for the price.
    const priceFrom = prices.findLastIndex((x) => x > 0);
    const form = formOf(forms[f]);
    const all = classesFor(generics[g][0]);
    // A steroid that is breathed in stays in the lungs.
    const classes = form === 'inhaler' ? all.filter((c) => c !== 'steroid') : all;
    const cls = form === 'cream' ? 'topical' : form === 'drops' && /eye|ear|nasal|ophthal/i.test(forms[f]) ? 'eyedrop' : classes[0] ?? 'other';
    return {
      id, brand, generic: generics[g][0], strength, form, formName: forms[f], maker: makers[maker], use: generics[g][1], cls, classes,
      price: Math.max(0, prices[priceFrom] ?? 0), pack, source: sources[source].name, sourceDate: sources[source].date, priceDate: sources[priceFrom]?.date ?? '', dose: [0, 0, 0], days: 0, food: 'any',
    };
  };
  const brandWords = rows.map((r) => words(r[1]));
  const genericWords = generics.map((g) => words(g[0]));
  const byGeneric = new Map<number, number[]>();
  rows.forEach((r, i) => { const list = byGeneric.get(r[2]); if (list) list.push(i); else byGeneric.set(r[2], [i]); });
  // Three-letter pieces of every different name, so a misspelling still lands.
  let pieces: { names: string[]; rowsOf: number[][]; size: number[]; where: Map<string, number[]> } | undefined;
  const fuzzy = () => {
    if (pieces) return pieces;
    const unique = new Map<string, number[]>();
    brandWords.forEach((w, i) => { const l = unique.get(w); if (l) l.push(i); else unique.set(w, [i]); });
    genericWords.forEach((w, g) => { if (!unique.has(w)) unique.set(w, byGeneric.get(g)?.slice(0, 12) ?? []); });
    const where = new Map<string, number[]>();
    const names = [...unique.keys()];
    const size = names.map((name, i) => { const g = grams(name); for (const x of g) { const l = where.get(x); if (l) l.push(i); else where.set(x, [i]); } return g.size; });
    return (pieces = { names, rowsOf: [...unique.values()], size, where });
  };

  const find = (query: string, limit = 12): Drug[] => {
    const q = words(query);
    if (!q) return [];
    const own = [...mine.values()].filter((d) => words(`${d.brand} ${d.generic}`).includes(q));
    const [first, ...rest] = q.split(' ');
    const hits: [number, number][] = [];
    for (let i = 0; i < rows.length; i++) {
      const b = brandWords[i];
      const g = genericWords[rows[i][2]];
      const rank = b === q ? 0 : b.startsWith(q) ? 1 : b.startsWith(first) ? 2 : g.startsWith(first) ? 3 : b.includes(first) || g.includes(first) ? 5 : 9;
      if (rank === 9) continue;
      if (rest.length && rank > 1) { const all = `${b} ${g} ${rows[i][3].toLowerCase()} ${forms[rows[i][4]].toLowerCase()} ${makers[rows[i][5]].toLowerCase()}`; if (!rest.every((w) => all.includes(w))) continue; }
      hits.push([rank + (rows[i][7].some((p) => p > 0) ? 0 : 0.4) + b.length / 1000, i]);
    }
    let ids = hits.sort((x, y) => x[0] - y[0]).slice(0, limit).map((x) => x[1]);
    if (ids.length < 3 && q.length > 3) {
      const { rowsOf, size, where } = fuzzy();
      const wanted = grams(q);
      const score = new Map<number, number>();
      for (const x of wanted) for (const n of where.get(x) ?? []) score.set(n, (score.get(n) ?? 0) + 1);
      const near = [...score].map(([n, s]) => [n, (2 * s) / (wanted.size + size[n])]).filter(([, s]) => s > 0.42).sort((x, y) => y[1] - x[1]).slice(0, limit);
      ids = [...new Set([...ids, ...near.flatMap(([n]) => rowsOf[n].slice(0, 4))])].slice(0, limit);
    }
    return [...own, ...ids.map((i) => make(rows[i]))].slice(0, limit);
  };

  return {
    count: rows.length + mine.size, sources, find,
    get: (id) => mine.get(id) ?? (at.has(id) ? make(rows[at.get(id)!]) : undefined),
    brandsOf: (generic, limit = 12) => {
      const key = genericKey(generic);
      return generics.flatMap((g, i) => (genericKey(g[0]) === key ? byGeneric.get(i) ?? [] : [])).map((i) => make(rows[i])).sort((x, y) => Number(y.price > 0) - Number(x.price > 0) || x.brand.localeCompare(y.brand)).slice(0, limit);
    },
    genericsFor: (problem, limit = 8) => {
      const typed = words(problem).replace(/high blood pressure/g, 'hypertension').split(' ').filter((w) => w.length > 1);
      const plain = typed.filter((w) => w.length > 3 && !EMPTY.has(w));
      const wanted = typed.flatMap((w) => { const same = SAME.find(([rx]) => rx.test(w))?.[1] ?? (plain.includes(w) ? [w] : []); return same.length ? [same] : []; }).slice(0, 4);
      if (!wanted.length) return [];
      // Named early in the use, single medicines and widely sold ones come first.
      return generics.flatMap(([generic, use], i) => {
        const said = use.toLowerCase();
        const places = wanted.map((any) => Math.min(...any.map((w) => { const k = said.indexOf(w); return k < 0 ? Infinity : k; }))).filter(Number.isFinite);
        const brands = byGeneric.get(i)?.length ?? 0;
        if (!places.length || !brands || /vaccine|water for/i.test(generic)) return [];
        return [{ generic, use, score: places.length * 6 + Math.log2(brands + 1) - Math.min(...places) / 40 - (generic.split('+').length - 1) * 2 }];
      }).sort((x, y) => y.score - x.score || x.generic.localeCompare(y.generic)).filter((g, i, all) => all.findIndex((o) => genericKey(o.generic) === genericKey(g.generic)) === i).slice(0, limit).map(({ generic, use }) => ({ generic, use }));
    },
  };
};
