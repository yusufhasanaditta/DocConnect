import { drugOf, findDrugs, setDrugList, type Drug } from '../data/drugs';
import { buildIndex, type GenericInfo, type MedicineAnswer, type MedicineFile, type MedicineIndex } from './medicineList';
import type { Role } from './careTypes';

/** Asks the server for medicines. With no server the browser opens the same
 *  file once and searches it itself. */
let opened: Promise<MedicineIndex> | undefined;
const openList = () => {
  opened ??= fetch(`${import.meta.env.BASE_URL}data/medicines.json`).then((r) => r.json()).then((file) => {
    const index = buildIndex(file as MedicineFile);
    setDrugList(index.get);
    return index;
  }).catch((e: unknown) => { opened = undefined; throw e; });
  return opened;
};
const get = async <T>(side: Role, path: string, signal?: AbortSignal): Promise<T> => {
  const res = await fetch(`/api/${path}`, { headers: { 'X-Side': side }, signal });
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error('offline');
  return (await res.json()) as T;
};
export interface MedicineAsk { q?: string; generic?: string; problem?: string }
export const askMedicines = async (mode: 'server' | 'local', side: Role, ask: MedicineAsk, signal?: AbortSignal): Promise<MedicineAnswer> => {
  if (mode === 'server') return get<MedicineAnswer>(side, `meds?${new URLSearchParams(ask as Record<string, string>)}`, signal);
  const list = await openList();
  return { count: list.count, sources: list.sources, items: ask.generic ? list.brandsOf(ask.generic, 40) : list.find(ask.q ?? '', 30), generics: list.genericsFor(ask.problem ?? '') };
};
export const askGeneric = (side: Role, name: string, signal?: AbortSignal) => get<GenericInfo>(side, `generic?${new URLSearchParams({ name })}`, signal);

const sameKey = (d: Drug) => `${d.brand}|${d.strength}|${d.form}`.toLowerCase().replace(/[^a-z0-9.|]/g, '');
/** Everyday medicines first, since they carry a usual dose, then approved
 *  additions, then the big list, each one once. */
export const mergeMedicines = (query: string, more: Drug[], added: Drug[]): Drug[] => {
  const q = query.trim().toLowerCase();
  const near = added.filter((d) => `${d.brand} ${d.generic}`.toLowerCase().includes(q));
  const seen = new Set<string>();
  return [...findDrugs(query, 8), ...near, ...more].filter((d) => { const k = sameKey(d); if (seen.has(k)) return false; seen.add(k); return true; }).map((d) => drugOf(d.id) ?? d);
};
