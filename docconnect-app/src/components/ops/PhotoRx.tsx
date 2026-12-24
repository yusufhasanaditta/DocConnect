import { useEffect, useState, type ChangeEvent } from 'react';
import { Camera, ScanLine } from 'lucide-react';
import { DRUGS, drugName, registerDrugs, type Drug } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useCare } from '../../context/careContext';
import { askMedicines } from '../../lib/medicineClient';
import { likeness, readPaper, shrinkPhoto } from '../../lib/readPaper';
import Sheet from '../doctor/Sheet';
import DrugSearch from '../practice/DrugSearch';
import type { SaleLine } from './SellPanel';

interface Row { read: string; options: { drug: Drug; sure: number }[]; drug?: Drug; qty: number; ok: boolean }
const word = (s: string) => s.toLowerCase().replace(/^(tab|cap|syp|syr|inj|tablet|capsule|syrup)\b\.?/i, '').trim().split(/\s+/)[0] ?? '';

/** A photographed prescription becomes a draft. Nothing reaches the bill until
 *  the pharmacist has ticked it, because handwriting is often read wrong. */
const PhotoRx = ({ onDone, onClose }: { onDone: (lines: SaleLine[]) => void; onClose: () => void }) => {
  const { t, n } = useLang();
  const { mode } = useCare();
  const { view } = useOps();
  const [photo, setPhoto] = useState('');
  const [share, setShare] = useState<number>();
  const [sure, setSure] = useState(0);
  const [rows, setRows] = useState<Row[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);
  const stocked = new Set(view.stock.filter((x) => x.qty > 0).map((x) => x.drugId));
  const matchOf = async (name: string, dose: string, days: number): Promise<Row> => {
    const key = word(name);
    const listed = key.length > 2 ? await askMedicines(mode, 'staff', { q: key.slice(0, Math.max(3, key.length - 1)) }, new AbortController().signal).then((x) => x.items, () => []) : [];
    const all = new Map([...listed, ...DRUGS].map((d) => [d.id, d]));
    const options = [...all.values()].map((drug) => ({ drug, sure: Math.max(likeness(key, word(drug.brand)), likeness(key, word(drug.generic)) - 0.05) + (name.includes(drug.strength.split(' ')[0]) && drug.strength ? 0.08 : 0) }))
      .filter((x) => x.sure > 0.6).sort((a, b) => b.sure - a.sure || Number(stocked.has(b.drug.id)) - Number(stocked.has(a.drug.id))).slice(0, 5).map((x) => ({ ...x, sure: Math.min(1, x.sure) }));
    const daily = dose.split('+').reduce((s, x) => s + (x === '½' ? 0.5 : Number(x) || 0), 0);
    return { read: name, options, drug: options[0]?.drug, qty: Math.ceil(daily * days) || 10, ok: false };
  };
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFailed(false);
    setRows(undefined);
    setShare(0);
    try {
      const small = await shrinkPhoto(file);
      setPhoto(URL.createObjectURL(small));
      const got = await readPaper(small, setShare);
      setSure(got.sure);
      setRows(await Promise.all(got.items.map((i) => matchOf(i.name, i.dose, i.days))));
    } catch { setFailed(true); } finally { setShare(undefined); }
  };
  const change = (i: number, next: Partial<Row>) => setRows(rows!.map((r, k) => (k === i ? { ...r, ...next } : r)));
  const ready = rows?.filter((r) => r.ok && r.drug) ?? [];
  const finish = () => { registerDrugs(ready.map((r) => r.drug)); onDone(ready.map((r) => ({ drugId: r.drug!.id, qty: r.qty }))); };
  return (
    <Sheet title={t('Read a paper prescription', 'কাগজের প্রেসক্রিপশন পড়ুন')} onClose={onClose} footer={rows ? <button type="button" className="c-btn c-btn--primary c-btn--block" disabled={!ready.length} onClick={finish}>{t(`Add ${ready.length} checked`, `মিলিয়ে দেখা ${n(ready.length)}টি যোগ করুন`)}</button> : undefined}>
      <div className="c-form">
        {photo ? <img className="photo-rx" src={photo} alt={t('The prescription you photographed', 'আপনার তোলা প্রেসক্রিপশন')} /> : null}
        {share === undefined ? <label className="c-btn c-btn--primary c-btn--block upload-btn"><Camera size={19} aria-hidden="true" /> {photo ? t('Take it again', 'আবার তুলুন') : t('Take or choose a photo', 'ছবি তুলুন বা নিন')}<input type="file" accept="image/*" className="sr-only" onChange={pick} /></label>
          : <div className="scan-run" role="status"><ScanLine size={22} aria-hidden="true" /><span>{t('Reading the paper', 'কাগজ পড়া হচ্ছে')} {n(Math.round(share * 100))}%</span><i style={{ transform: `scaleX(${share})` }} aria-hidden="true" /></div>}
        <p className="ops-note" role="status">{failed ? t('The text could not be read. Search each medicine by hand.', 'লেখা পড়া যায়নি। ওষুধগুলো নিজে খুঁজে নিন।') : rows ? sure < 60 ? t('Handwriting or a poor photo: much of this may be wrong. Check every line with the paper.', 'হাতের লেখা বা অস্পষ্ট ছবি: অনেক কিছু ভুল হতে পারে। প্রতিটি লাইন কাগজের সাথে মেলান।') : t('This is a draft. Tick each line after checking it with the paper.', 'এটি খসড়া। কাগজের সাথে মিলিয়ে প্রতিটি লাইনে টিক দিন।') : t('Read on this device, free. Printed text works, handwriting mostly does not.', 'এই ডিভাইসেই পড়া হয়, বিনা খরচে। ছাপা লেখা ভালো আসে, হাতের লেখা সাধারণত আসে না।')}</p>
        {rows && !rows.length ? <p className="c-sub">{t('No medicine names were found.', 'কোনো ওষুধের নাম পাওয়া যায়নি।')}</p> : null}
        {rows?.map((r, i) => {
          const at = r.options.find((o) => o.drug.id === r.drug?.id);
          return (
            <div key={i} className="c-card c-form">
              <p className="c-sub">{t('Read as', 'পড়া গেছে')}: “{r.read}”</p>
              {r.options.length ? <div className="found">{r.options.map((o) => <button key={o.drug.id} type="button" aria-pressed={o.drug.id === r.drug?.id} onClick={() => change(i, { drug: o.drug, ok: false })}><span><strong>{drugName(o.drug)}</strong><small>{o.drug.generic}{stocked.has(o.drug.id) ? `, ${t('in stock', 'স্টকে আছে')}` : ''}</small></span><small>{n(Math.round(o.sure * 100))}%</small></button>)}</div> : null}
              {r.drug && !at ? <p><strong>{drugName(r.drug)}</strong></p> : null}
              <DrugSearch label={t('Or choose it yourself', 'অথবা নিজে বেছে নিন')} onPick={(d) => change(i, { drug: d, ok: true })} />
              <div className="two-col"><label className="c-field"><span>{t('How many', 'কয়টি')}</span><input className="form-input" type="number" inputMode="numeric" min={1} max={10000} value={r.qty || ''} onChange={(e) => change(i, { qty: Number(e.target.value) })} /></label><label className="c-switch"><span>{t('Matches the paper', 'কাগজের সাথে মেলে')}</span><input type="checkbox" checked={r.ok} disabled={!r.drug || !r.qty} onChange={(e) => change(i, { ok: e.target.checked })} /></label></div>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
};

export default PhotoRx;
