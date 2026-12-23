import { useState, type FormEvent } from 'react';
import { ScanLine, Trash2 } from 'lucide-react';
import { drugName, drugOf } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { PayBy, Rx } from '../../lib/clinicTypes';
import { quantityOf } from '../../lib/medicine';
import DrugSearch from '../practice/DrugSearch';
import CodeForm from './CodeForm';
import PayFields from './PayFields';

interface Line { drugId: string; qty: number }

/** The counter: from a prescription code or picked by hand. */
const SellPanel = ({ onSold }: { onSold: (billId: string) => void }) => {
  const { t, n, money } = useLang();
  const { view, act, org, today } = useOps();
  const [rx, setRx] = useState<Rx>();
  const [lines, setLines] = useState<Line[]>([]);
  const good = (id: string) => view.stock.filter((x) => x.drugId === id && x.expiry > today && x.qty > 0).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const left = (id: string) => good(id).reduce((s, x) => s + x.qty, 0);
  // Same order the server uses: the batch that expires first goes first.
  const cost = ({ drugId, qty }: Line) => { let need = qty; return good(drugId).reduce((s, x) => { const take = Math.min(need, x.qty); need -= take; return s + take * x.price; }, 0); };
  const total = lines.reduce((s, l) => s + cost(l), 0);
  const short = lines.some((l) => l.qty > left(l.drugId));
  const reset = () => { setRx(undefined); setLines([]); };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const before = new Set(view.bills.map((b) => b.id));
    const next = await act({ type: 'sale.make', lines, by: f.get('by') as PayBy, trx: String(f.get('trx') ?? ''), rxId: rx?.id, name: String(f.get('name') ?? '') });
    const made = next?.bills.find((b) => !before.has(b.id) && b.orgId === org.id && b.kind === 'pharmacy');
    if (made) { reset(); onSold(made.id); }
  };
  return (
    <div className="c-form">
      <CodeForm Icon={ScanLine} label={t('Prescription code', 'প্রেসক্রিপশন কোড')} onOpen={(x) => { setRx(x); setLines(x.items.map((i) => ({ drugId: i.drugId, qty: quantityOf(i) })).filter((l) => l.qty)); }} />
      <form className="c-card c-form" onSubmit={submit}>
        {rx ? <p className={rx.dispensed ? 'ops-note' : 'c-body'}><strong>{rx.patientName}</strong>, {rx.code}. {rx.dispensed ? t('Already dispensed. It cannot be given again.', 'ওষুধ আগেই দেওয়া হয়েছে। আবার দেওয়া যাবে না।') : ''}</p> : <DrugSearch label={t('Add a medicine', 'ওষুধ যোগ করুন')} onPick={(d) => setLines((l) => (l.some((x) => x.drugId === d.id) ? l : [...l, { drugId: d.id, qty: 10 }]))} />}
        {lines.map((l) => {
          const name = drugName(drugOf(l.drugId)!);
          const have = left(l.drugId);
          return (
            <div key={l.drugId} className="line-edit">
              <span><strong>{name}</strong><br /><small className={l.qty > have ? 'c-danger' : 'c-sub'}>{t(`${have} in stock`, `স্টকে ${n(have)}টি`)}, {money(Math.round(cost(l) * 100) / 100)}</small></span>
              <input className="form-input" type="number" inputMode="numeric" min={1} max={10000} required aria-label={t(`How many ${name}`, `${name} কয়টি`)} value={l.qty || ''} onChange={(e) => setLines(lines.map((x) => (x === l ? { ...x, qty: Number(e.target.value) } : x)))} />
              <button type="button" className="icon-btn" aria-label={t(`Remove ${name}`, `${name} বাদ দিন`)} onClick={() => setLines(lines.filter((x) => x !== l))}><Trash2 size={17} /></button>
            </div>
          );
        })}
        {lines.length ? (
          <>
            {rx ? null : <label className="c-field"><span>{t('Customer name, if wanted', 'ক্রেতার নাম, চাইলে')}</span><input className="form-input" name="name" maxLength={60} autoComplete="off" /></label>}
            <PayFields />
            <p className="total"><span>{t('Total', 'মোট')}</span><b>{money(Math.round(total * 100) / 100)}</b></p>
            {short ? <p className="field-error" role="alert">{t('Not enough in stock for one of these.', 'কোনো একটির স্টক যথেষ্ট নেই।')}</p> : null}
            <div className="two-col"><button type="button" className="c-btn c-btn--quiet" onClick={reset}>{t('Clear', 'মুছুন')}</button><button type="submit" className="c-btn c-btn--primary" disabled={short || rx?.dispensed}>{t('Sell', 'বিক্রি')}</button></div>
          </>
        ) : null}
      </form>
    </div>
  );
};

export default SellPanel;
