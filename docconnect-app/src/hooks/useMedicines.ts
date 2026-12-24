import { useEffect, useMemo, useState } from 'react';
import { useCare } from '../context/careContext';
import type { Drug } from '../data/drugs';
import { approvedMeds } from '../lib/careEngine';
import { askMedicines, mergeMedicines, type MedicineAsk } from '../lib/medicineClient';
import type { MedicineAnswer } from '../lib/medicineList';

const WAIT_MS = 180;
/** Searches every medicine as the person types. The everyday ones answer at
 *  once; the rest of the list follows. */
export const useMedicines = (ask: MedicineAsk) => {
  const { view, mode } = useCare();
  const key = JSON.stringify(ask);
  const [got, setGot] = useState<{ key: string; data?: MedicineAnswer; failed?: boolean }>({ key: '' });
  const side = view.me.role;
  const empty = !(ask.q ?? ask.generic ?? ask.problem ?? '').trim();
  useEffect(() => {
    if (empty) return;
    const stop = new AbortController();
    const timer = window.setTimeout(() => {
      askMedicines(mode, side, JSON.parse(key) as MedicineAsk, stop.signal).then((data) => { if (!stop.signal.aborted) setGot({ key, data }); }).catch(() => { if (!stop.signal.aborted) setGot({ key, failed: true }); });
    }, WAIT_MS);
    return () => { window.clearTimeout(timer); stop.abort(); };
  }, [key, empty, mode, side]);
  const added = useMemo(() => approvedMeds(view), [view]);
  const data = !empty && got.key === key ? got.data : undefined;
  // While the next answer is on its way the last one stays, so the list does not blink.
  const last = !empty ? got.data?.items ?? [] : [];
  const items: Drug[] = empty ? [] : ask.q === undefined ? data?.items ?? [] : mergeMedicines(ask.q, data?.items ?? last.filter((d) => `${d.brand} ${d.generic}`.toLowerCase().includes(ask.q!.trim().toLowerCase())), added);
  return { items, generics: data?.generics ?? [], sources: got.data?.sources ?? [], count: got.data?.count ?? 0, busy: !empty && got.key !== key, failed: got.key === key && Boolean(got.failed) };
};
