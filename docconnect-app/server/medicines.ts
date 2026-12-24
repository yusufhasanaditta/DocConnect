import { existsSync, readFileSync } from 'node:fs';
import { setDrugList } from '../src/data/drugs.ts';
import { buildIndex, type GenericInfo, type MedicineFile, type MedicineIndex } from '../src/lib/medicineList.ts';
import type { Db } from './db.ts';

/** The Bangladesh list, read once when first needed. */
const FILE = new URL('../public/data/medicines.json', import.meta.url);
const BUILT = new URL('../dist/data/medicines.json', import.meta.url);
let index: MedicineIndex | undefined;
export const medicineList = (): MedicineIndex => {
  if (index) return index;
  const file = [FILE, BUILT].find((f) => existsSync(f));
  index = buildIndex(file ? (JSON.parse(readFileSync(file, 'utf8')) as MedicineFile) : { sources: [], generics: [], forms: [], makers: [], rows: [] });
  return index;
};
setDrugList((id) => medicineList().get(id));

/* What a generic is, from two free United States services. Only the name of the
   medicine leaves this server, never who asked or for whom. ------------------ */
const FRESH_MS = 24 * 3_600_000;
const GAP_MS = 100;
let gate = Promise.resolve();
/** One question at a time, well under the limits of both services. */
const ask = async (url: string): Promise<unknown> => {
  const turn = gate.then(() => new Promise<void>((r) => { setTimeout(r, GAP_MS); }));
  gate = turn;
  await turn;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } });
  if (res.status === 404) return {};
  if (!res.ok) throw new Error(`status ${res.status}`);
  return res.json();
};
const first = (v: unknown, max: number) => (Array.isArray(v) && typeof v[0] === 'string' ? v[0].replace(/\s+/g, ' ').trim().slice(0, max) : '');

const load = async (name: string): Promise<GenericInfo> => {
  const q = encodeURIComponent(name);
  const found = (await ask(`https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${q}&search=2`)) as { idGroup?: { rxnormId?: string[] } };
  const id = found.idGroup?.rxnormId?.[0];
  const named = id && /^\d+$/.test(id) ? ((await ask(`https://rxnav.nlm.nih.gov/REST/rxcui/${id}/property.json?propName=RxNorm%20Name`)) as { propConceptGroup?: { propConcept?: { propValue?: string }[] } }) : undefined;
  const usName = (named?.propConceptGroup?.propConcept?.[0]?.propValue ?? name).toLowerCase().replace(/[^a-z0-9 -]/g, '').slice(0, 80);
  const label = (await ask(`https://api.fda.gov/drug/label.json?search=openfda.generic_name:%22${encodeURIComponent(usName)}%22&limit=1`)) as { results?: Record<string, unknown>[] };
  const r = label.results?.[0] ?? {};
  return { name, usName, uses: first(r.indications_and_usage, 900) || first(r.purpose, 300), warnings: first(r.boxed_warning, 700) || first(r.warnings, 700) || first(r.warnings_and_cautions, 700), stop: first(r.contraindications, 500), at: Date.now(), stale: false, found: Boolean(label.results?.length) };
};
export const genericInfo = async (db: Db, raw: string): Promise<GenericInfo> => {
  // The first part of a mixture, without its salt or the note in brackets.
  const name = raw.toLowerCase().replace(/\(.*?\)|\[.*?\]/g, '').split(/\+| and /)[0].replace(/[^a-z0-9 -]/g, '').trim();
  const none: GenericInfo = { name, usName: name, uses: '', warnings: '', stop: '', at: 0, stale: true, found: false };
  if (name.length < 3) return none;
  const kept = db.getLookup(`generic:${name}`);
  const old = kept && (JSON.parse(kept.json) as GenericInfo);
  if (kept && old && Date.now() - kept.at < FRESH_MS) return old;
  try {
    const info = await load(name);
    db.putLookup(`generic:${name}`, info);
    return info;
  } catch {
    return old ? { ...old, stale: true } : none;
  }
};
