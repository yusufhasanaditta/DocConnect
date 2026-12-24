import { useState, type FormEvent } from 'react';
import { Barcode, Camera, Minus, Plus, ScanLine, Search, Trash2 } from 'lucide-react';
import { DRUGS, DRUG_GROUPS, drugName, drugOf, findDrugs, type Drug } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { PatientFile, PayBy, Rx } from '../../lib/clinicTypes';
import { quantityOf } from '../../lib/medicine';
import { useToast } from '../../hooks/useToast';
import CodeForm from './CodeForm';
import FileSearch from './FileSearch';
import PayFields from './PayFields';
import PhotoRx from './PhotoRx';
import RxMatch from './RxMatch';
import ScanButton from './ScanButton';

/** `for` is the prescribed medicine when another brand is given for it. */
export interface SaleLine { drugId: string; qty: number; for?: string }
const round = (x: number) => Math.round(x * 100) / 100;

/** The counter: shelf on one side, bill on the other. Starts from a
 *  prescription code or from what the customer asks for. */
const SellPanel = ({ onSold }: { onSold: (billId: string) => void }) => {
  const { t, p, n, money } = useLang();
  const { view, act, org, today } = useOps();
  const toast = useToast();
  const [rxId, setRxId] = useState('');
  const rx = view.rxs.find((r) => r.id === rxId);
  const [file, setFile] = useState<PatientFile>();
  const [paid, setPaid] = useState('');
  const [reading, setReading] = useState(false);
  const [lines, setLines] = useState<SaleLine[]>([]);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [discount, setDiscount] = useState(0);
  const good = (id: string) => view.stock.filter((x) => x.drugId === id && x.expiry > today && x.qty > 0).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const left = (id: string) => good(id).reduce((s, x) => s + x.qty, 0);
  // Same order the server uses: the batch that expires first goes first.
  const cost = ({ drugId, qty }: SaleLine) => { let need = qty; return good(drugId).reduce((s, x) => { const take = Math.min(need, x.qty); need -= take; return s + take * x.price; }, 0); };
  const sum = round(lines.reduce((s, l) => s + cost(l), 0));
  const short = lines.some((l) => l.qty > left(l.drugId));
  const reset = () => { setRxId(''); setFile(undefined); setPaid(''); setLines([]); setDiscount(0); setQuery(''); };
  const classes = DRUG_GROUPS.find((g) => g.id === group)?.classes;
  // Whatever this pharmacy stocks is on the shelf, everyday medicine or not.
  const word = query.trim().toLowerCase();
  const stocked = [...new Set(view.stock.map((x) => x.drugId))].map((id) => drugOf(id)).filter((d): d is Drug => Boolean(d));
  const everyday = word ? findDrugs(query, DRUGS.length) : DRUGS;
  const shelf = [...everyday, ...stocked.filter((d) => !everyday.some((x) => x.id === d.id) && `${d.brand} ${d.generic}`.toLowerCase().includes(word))].filter((d) => !classes || classes.includes(d.cls)).map((d) => ({ d, have: left(d.id) })).filter((x) => query.trim() || x.have).slice(0, 24);
  const put = (drugId: string, by: number) => setLines((l) => (l.some((x) => x.drugId === drugId) ? l.map((x) => (x.drugId === drugId ? { ...x, qty: Math.max(1, x.qty + by) } : x)) : [...l, { drugId, qty: by }]));

  const bill = Math.max(0, round(sum - discount));
  const due = paid === '' ? 0 : round(bill - Number(paid));
  const scan = (code: string) => {
    const hit = view.stock.find((x) => x.orgId === org.id && x.barcode && x.barcode === code.trim());
    if (hit && left(hit.drugId)) put(hit.drugId, 1);
    else toast(hit ? t('Out of stock', 'স্টকে নেই') : t('No medicine has this barcode. Add it under Stock.', 'এই বারকোডের ওষুধ নেই। স্টকে যোগ করুন।'));
  };
  const open = (x: Rx) => { setRxId(x.id); setLines(x.items.map((i) => ({ drugId: i.drugId, qty: Math.min(quantityOf(i) - (x.shop?.gave[i.drugId] ?? 0), left(i.drugId)) })).filter((l) => l.qty > 0)); };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const before = new Set(view.bills.map((b) => b.id));
    const next = await act({ type: 'sale.make', lines, by: f.get('by') as PayBy, trx: String(f.get('trx') ?? ''), rxId: rx?.id, fileId: file?.id, name: String(f.get('name') ?? ''), discount, ...(due > 0 ? { paid: Number(paid) } : {}) });
    const made = next?.bills.find((b) => !before.has(b.id) && b.orgId === org.id && b.kind === 'pharmacy');
    if (made) { reset(); onSold(made.id); }
  };
  return (
    <div className="ops-split pos">
      <div className="c-form">
        <CodeForm Icon={ScanLine} label={t('Prescription code', 'প্রেসক্রিপশন কোড')} onOpen={open} />
        <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setReading(true)}><Camera size={18} aria-hidden="true" /> {t('Paper prescription', 'কাগজের প্রেসক্রিপশন')}</button><form className="code-scan" onSubmit={(e) => { e.preventDefault(); const box = e.currentTarget.elements.namedItem('code') as HTMLInputElement; if (box.value.trim()) scan(box.value); box.value = ''; }}><Barcode size={18} aria-hidden="true" /><input name="code" autoComplete="off" placeholder={t('Barcode', 'বারকোড')} aria-label={t('Barcode', 'বারকোড')} /><ScanButton onRead={scan} /></form></div>
        {rx ? <RxMatch rx={rx} left={left} lines={lines} onLines={setLines} /> : null}
        <div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Brand or generic name', 'ব্র্যান্ড বা জেনেরিক নাম')} aria-label={t('Find a medicine', 'ওষুধ খুঁজুন')} /></div>
        <div className="c-scroller">{DRUG_GROUPS.map((g) => <button key={g.id} type="button" className={`c-pill${group === g.id ? ' is-on' : ''}`} aria-pressed={group === g.id} onClick={() => setGroup(group === g.id ? '' : g.id)}>{p(g.name)}</button>)}</div>
        <div className="shelf">{shelf.map(({ d, have }) => <button key={d.id} type="button" disabled={!have} onClick={() => put(d.id, d.form === 'tablet' || d.form === 'capsule' ? 10 : 1)}><strong>{drugName(d)}</strong><small>{d.generic}</small><span><b>{money(good(d.id)[0]?.price ?? d.price)}</b><small>{have ? t(`${have} left`, `${n(have)}টি আছে`) : t('Out of stock', 'স্টকে নেই')}</small></span></button>)}</div>
        {shelf.length ? null : <p className="c-sub">{t('Nothing on this shelf. Add it under Stock.', 'এই তাকে কিছু নেই। স্টক থেকে যোগ করুন।')}</p>}
      </div>
      <form className="c-card c-form cart" onSubmit={submit}>
        <h2 className="c-h2">{rx ? `${rx.patientName}, ${rx.code}` : t('This bill', 'এই বিল')}</h2>
        {rx?.dispensed ? <p className="ops-note">{t('Already dispensed. It cannot be given again.', 'ওষুধ আগেই দেওয়া হয়েছে। আবার দেওয়া যাবে না।')}</p> : null}
        {lines.map((l) => {
          const name = drugName(drugOf(l.drugId)!);
          const have = left(l.drugId);
          return (
            <div key={`${l.drugId}${l.for ?? ''}`} className="cart-line">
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
            {rx ? null : <><FileSearch picked={file} onPick={setFile} canAdd={false} />{file ? null : <label className="c-field"><span>{due > 0 ? t('Customer name, needed for a due', 'ক্রেতার নাম, বাকির জন্য লাগবে') : t('Or just a name', 'অথবা শুধু নাম')}</span><input className="form-input" name="name" maxLength={60} autoComplete="off" required={due > 0} /></label>}</>}
            <label className="c-field"><span>{t('Discount', 'ছাড়')} (৳)</span><input className="form-input" type="number" inputMode="numeric" min={0} max={Math.floor(sum)} value={discount || ''} onChange={(e) => setDiscount(Number(e.target.value))} /></label>
            <PayFields />
            <label className="c-field"><span>{t('Paid now, empty for all', 'এখন দিলেন, খালি মানে সব')} (৳)</span><input className="form-input" type="number" inputMode="decimal" min={0} max={bill} step={0.01} value={paid} onChange={(e) => setPaid(e.target.value)} /></label>
            <p className="total"><span>{t('Total', 'মোট')}</span><b>{money(bill)}</b></p>
            {due > 0 ? <p className="total"><span>{t('Stays due', 'বাকি থাকবে')}</span><b className="c-danger">{money(due)}</b></p> : null}
            {short ? <p className="field-error" role="alert">{t('Not enough in stock for one of these.', 'কোনো একটির স্টক যথেষ্ট নেই।')}</p> : null}
            <div className="two-col"><button type="button" className="c-btn c-btn--quiet" onClick={reset}>{t('Clear', 'মুছুন')}</button><button type="submit" className="c-btn c-btn--primary" disabled={short || rx?.dispensed || discount > sum}>{t('Sell', 'বিক্রি')}</button></div>
          </>
        ) : <p className="c-sub">{t('Tap a medicine to add it.', 'যোগ করতে ওষুধে চাপুন।')}</p>}
      </form>
      {reading ? <PhotoRx onClose={() => setReading(false)} onDone={(got) => { setReading(false); setLines(got); }} /> : null}
    </div>
  );
};

export default SellPanel;
