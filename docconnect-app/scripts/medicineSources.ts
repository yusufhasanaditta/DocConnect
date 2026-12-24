import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** One row as any source gives it, before cleaning. */
export interface RawMedicine { id?: string; brand: string; generic: string; strength: string; form: string; maker: string; price: number; pack: string; use: string }
/** Where medicines come from. A paid source later is one more of these. */
export interface MedicineSource {
  id: string; name: string; date: string; licence: string; url: string;
  /** Undefined when its files are not there, so the others still import. */
  read: (dir: string) => RawMedicine[] | undefined;
}

/** Reads quoted CSV, where a field may hold commas and line breaks. */
export const parseCsv = (text: string): Record<string, string>[] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length === head.length).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
};
const open = (dir: string, file: string) => (existsSync(join(dir, file)) ? parseCsv(readFileSync(join(dir, file), 'utf8')) : undefined);

const TAKA = /৳\s*([\d,]+(?:\.\d+)?)/;
/** "Unit Price: ৳ 1.20,(510's pack: ৳ 612.00)," is 1.20 for one tablet;
 *  "100 ml bottle: ৳ 40.12" is 40.12 for a bottle. */
const priced = (text: string) => {
  const price = Number(TAKA.exec(text)?.[1].replaceAll(',', '') ?? 0);
  return { price, pack: !price || text.startsWith('Unit Price') ? '' : text.split(':')[0].trim().slice(0, 40) };
};

const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', nbsp: ' ', quot: '"', ge: '≥', le: '≤', ndash: '-', mdash: '-', rsquo: "'", alpha: 'α', beta: 'β' };
const USE_MAX = 260;
/** The label's own words on what it is for, as plain text, whole words only. */
const plainUse = (html: string) => {
  const text = html.replace(/<span class="min-str-toggle.*?<\/span>/gs, '').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n))).replace(/&(\w+);/g, (_, e: string) => ENTITY[e.toLowerCase()] ?? ' ').replace(/\s+/g, ' ').replace(/ ([,.;:])/g, '$1').trim();
  if (text.length <= USE_MAX) return text;
  const cut = text.slice(0, USE_MAX);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`;
};

const medex: MedicineSource = {
  id: 'medex', name: 'Assorted Medicine Dataset of Bangladesh (MedEx)', date: '2022', licence: 'CC0 on Kaggle; confirm rights before commercial use', url: 'https://www.kaggle.com/datasets/ahmedshahriarsakib/assorted-medicine-dataset-of-bangladesh',
  read: (dir) => {
    const rows = open(dir, 'medex/medicine.csv');
    const uses = new Map((open(dir, 'medex/generic.csv') ?? []).map((g) => [g['generic name'], plainUse(g['indication description']) || g.indication]));
    return rows?.map((r) => ({ id: `m${r['brand id']}`, brand: r['brand name'], generic: r.generic, strength: r.strength, form: r['dosage form'], maker: r.manufacturer, use: uses.get(r.generic) ?? '', ...priced(r['package container']) }));
  },
};
const dgda: MedicineSource = {
  id: 'dgda', name: 'DGDA registered medicines (BDMedData, enriched by MedRx Bangladesh)', date: '2025-12', licence: 'CC0-1.0', url: 'https://huggingface.co/datasets/medrxbangladesh/bangladesh-dgda-medicines-enriched',
  read: (dir) => open(dir, 'dgda/dgda.csv')?.filter((r) => r.dosage_form !== 'Raw Materials').map((r) => ({
    brand: r.brand_name, generic: r.generic_name, strength: r.strength, form: r.dosage_form, maker: r.manufacturer, price: Number(r.retail_price_bdt) || 0, pack: '', use: '',
  })),
};

/** In order of trust for names: a later one fills gaps and adds what is new. */
export const SOURCES: MedicineSource[] = [medex, dgda];
