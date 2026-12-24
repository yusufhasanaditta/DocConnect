import { useState, type FormEvent } from 'react';
import { Minus, Plus, ScanLine, Search, Trash2 } from 'lucide-react';
import { DRUGS, DRUG_GROUPS, drugName, drugOf, findDrugs, type Drug } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { PayBy, Rx } from '../../lib/clinicTypes';
import { quantityOf } from '../../lib/medicine';
import CodeForm from './CodeForm';
import PayFields from './PayFields';

interface Line { drugId: string; qty: number }
const round = (x: number) => Math.round(x * 100) / 100;

/** The counter: shelf on one side, bill on the other. Starts from a
 *  prescription code or from what the customer asks for. */
const SellPanel = ({ onSold }: { onSold: (billId: string) => void }) => {
  const { t, p, n, money } = useLang();
  const { view, act, org, today } = useOps();
  const [rx, setRx] = useState<Rx>();
  const [lines, setLines] = useState<Line[]>([]);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [discount, setDiscount] = useState(0);
  const good = (id: string) => view.stock.filter((x) => x.drugId === id && x.expiry > today && x.qty > 0).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const left = (id: string) => good(id).reduce((s, x) => s + x.qty, 0);
  // Same order the server uses: the batch that expires first goes first.
  const cost = ({ drugId, qty }: Line) => { let need = qty; return good(drugId).reduce((s, x) => { const take = Math.min(need, x.qty); need -= take; return s + take * x.price; }, 0); };
  const sum = round(lines.reduce((s, l) => s + cost(l), 0));
  const short = lines.some((l) => l.qty > left(l.drugId));
  const reset = () => { setRx(undefined); setLines([]); setDiscount(0); setQuery(''); };
  const classes = DRUG_GROUPS.find((g) => g.id === group)?.classes;
  // Whatever this pharmacy stocks is on the shelf, everyday medicine or not.
  const word = query.trim().toLowerCase();
  const stocked = [...new Set(view.stock.map((x) => x.drugId))].map((id) => drugOf(id)).filter((d): d is Drug => Boolean(d));
  const everyday = word ? findDrugs(query, DRUGS.length) : DRUGS;
  const shelf = [...everyday, ...stocked.filter((d) => !everyday.some((x) => x.id === d.id) && `${d.brand} ${d.generic}`.toLowerCase().includes(word))].filter((d) => !classes || classes.includes(d.cls)).map((d) => ({ d, have: left(d.id) })).filter((x) => query.trim() || x.have).slice(0, 24);
  const put = (drugId: string, by: number) => setLines((l) => (l.some((x) => x.drugId === drugId) ? l.map((x) => (x.drugId === drugId ? { ...x, qty: Math.max(1, x.qty + by) } : x)) : [...l, { drugId, qty: by }]));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const before = new Set(view.bills.map((b) => b.id));
    const next = await act({ type: 'sale.make', lines, by: f.get('by') as PayBy, trx: String(f.get('trx') ?? ''), rxId: rx?.id, name: String(f.get('name') ?? ''), discount });
    const made = next?.bills.find((b) => !before.has(b.id) && b.orgId === org.id && b.kind === 'pharmacy');
    if (made) { reset(); onSold(made.id); }
  };
  return (
    <div className="ops-split pos">
      <div className="c-form">
        <CodeForm Icon={ScanLine} label={t('Prescription code', 'প্রেসক্রিপশন কোড')} onOpen={(x) => { setRx(x); setLines(x.items.map((i) => ({ drugId: i.drugId, qty: quantityOf(i) })).filter((l) => l.qty)); }} />
        <div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Brand or generic name', 'ব্র্যান্ড বা জেনেরিক নাম')} aria-label={t('Find a medicine', 'ওষুধ খুঁজুন')} /></div>
        <div className="c-scroller">{DRUG_GROUPS.map((g) => <button key={g.id} type="button" className={`c-pill${group === g.id ? ' is-on' : ''}`} aria-pressed={group === g.id} onClick={() => setGroup(group === g.id ? '' : g.id)}>{p(g.name)}</button>)}</div>
        <div className="shelf">{shelf.map(({ d, have }) => <button key={d.id} type="button" disabled={!have || Boolean(rx)} onClick={() => put(d.id, d.form === 'tablet' || d.form === 'capsule' ? 10 : 1)}><strong>{drugName(d)}</strong><small>{d.generic}</small><span><b>{money(good(d.id)[0]?.price ?? d.price)}</b><small>{have ? t(`${have} left`, `${n(have)}টি আছে`) : t('Out of stock', 'স্টকে নেই')}</small></span></button>)}</div>
        {shelf.length ? null : <p className="c-sub">{t('Nothing on this shelf. Add it under Stock.', 'এই তাকে কিছু নেই। স্টক থেকে যোগ করুন।')}</p>}
      </div>
      <form className="c-card c-form cart" onSubmit={submit}>
        <h2 className="c-h2">{rx ? `${rx.patientName}, ${rx.code}` : t('This bill', 'এই বিল')}</h2>
        {rx?.dispensed ? <p className="ops-note">{t('Already dispensed. It cannot be given again.', 'ওষুধ আগেই দেওয়া হয়েছে। আবার দেওয়া যাবে না।')}</p> : null}
        {lines.map((l) => {
          const name = drugName(drugOf(l.drugId)!);
          const have = left(l.drugId);
          return (
            <div key={l.drugId} className="cart-line">
              <span><strong>{name}</strong><small className={l.qty > have ? 'c-danger' : ''}>{t(`${have} in stock`, `স্টকে ${n(have)}টি`)}, {money(round(cost(l)))}</small></span>
              <div><button type="button" aria-label={t(`One less ${name}`, `${name} একটি কম`)} disabled={l.qty < 2} onClick={() => put(l.drugId, -1)}><Minus size={16} /></button>
                <input type="number" inputMode="numeric" min={1} max={10000} required aria-label={t(`How many ${name}`, `${name} কয়টি`)} value={l.qty || ''} onChange={(e) => setLines(lines.map((x) => (x === l ? { ...x, qty: Number(e.target.value) } : x)))} />
                <button type="button" aria-label={t(`One more ${name}`, `${name} একটি বেশি`)} onClick={() => put(l.drugId, 1)}><Plus size={16} /></button></div>
              <button type="button" className="icon-btn" aria-label={t(`Remove ${name}`, `${name} বাদ দিন`)} onClick={() => setLines(lines.filter((x) => x !== l))}><Trash2 size={17} /></button>
            </div>
          );
        })}
        {lines.length ? (
          <>
            {rx ? null : <label className="c-field"><span>{t('Customer name, if wanted', 'ক্রেতার নাম, চাইলে')}</span><input className="form-input" name="name" maxLength={60} autoComplete="off" /></label>}
            <label className="c-field"><span>{t('Discount', 'ছাড়')} (৳)</span><input className="form-input" type="number" inputMode="numeric" min={0} max={Math.floor(sum)} value={discount || ''} onChange={(e) => setDiscount(Number(e.target.value))} /></label>
            <PayFields />
            <p className="total"><span>{t('Total', 'মোট')}</span><b>{money(Math.max(0, round(sum - discount)))}</b></p>
            {short ? <p className="field-error" role="alert">{t('Not enough in stock for one of these.', 'কোনো একটির স্টক যথেষ্ট নেই।')}</p> : null}
            <div className="two-col"><button type="button" className="c-btn c-btn--quiet" onClick={reset}>{t('Clear', 'মুছুন')}</button><button type="submit" className="c-btn c-btn--primary" disabled={short || rx?.dispensed || discount > sum}>{t('Sell', 'বিক্রি')}</button></div>
          </>
        ) : <p className="c-sub">{t('Tap a medicine to add it.', 'যোগ করতে ওষুধে চাপুন।')}</p>}
      </form>
    </div>
  );
};

export default SellPanel;
