import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { drugName, drugOf, type Drug } from '../../data/drugs';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { plusDays } from '../../lib/careSlots';
import { stockAlerts } from '../../lib/stockAlerts';
import { Chip } from '../care/CareBits';
import Sheet from '../doctor/Sheet';
import DrugSearch from '../practice/DrugSearch';

const StockPanel = () => {
  const { t, n, money, dateOf } = useLang();
  const { view, act, today } = useOps();
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [drug, setDrug] = useState<Drug>();
  const { low } = stockAlerts(view.stock, today);
  const rows = view.stock.filter((x) => x.qty > 0 && `${drugOf(x.drugId)!.brand} ${drugOf(x.drugId)!.generic} ${x.batch}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (drug && await act({ type: 'stock.add', drugId: drug.id, batch: f.batch, expiry: f.expiry, qty: Number(f.qty), price: Number(f.price) })) { setAdding(false); setDrug(undefined); }
  };
  return (
    <>
      {low.length ? <p className="ops-note"><strong>{t('Running low', 'কমে এসেছে')}:</strong> {low.map((x) => `${drugOf(x.drugId)!.brand} (${n(x.qty)})`).join(', ')}</p> : null}
      <div className="claim"><label className="c-field"><span>{t('Find in stock', 'স্টকে খুঁজুন')}</span><input className="form-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label><button type="button" className="c-btn c-btn--primary" onClick={() => setAdding(true)}><Plus size={18} aria-hidden="true" /> {t('Add', 'যোগ')}</button></div>
      <ul className="ops-list">
        {rows.map((x) => (
          <li key={x.id}><div className="grow"><strong>{drugName(drugOf(x.drugId)!)}</strong><small>{drugOf(x.drugId)!.generic}, {t('batch', 'ব্যাচ')} {x.batch}</small></div>
            <Chip tone={x.expiry <= today ? 'full' : x.expiry <= plusDays(today, 60) ? 'busy' : 'off'} label={`${x.expiry <= today ? t('Expired', 'মেয়াদ শেষ') : t('Until', 'মেয়াদ')} ${dateOf(x.expiry, { day: 'numeric', month: 'short', year: 'numeric' })}`} />
            <span className="sum">{n(x.qty)} × {money(x.price)}</span></li>
        ))}
      </ul>
      {adding ? (
        <Sheet title={t('Add stock', 'স্টক যোগ')} onClose={() => { setAdding(false); setDrug(undefined); }} footer={<button type="submit" form="stock" className="c-btn c-btn--primary c-btn--block" disabled={!drug}>{t('Add to stock', 'স্টকে যোগ করুন')}</button>}>
          <form id="stock" className="c-form" onSubmit={submit}>
            {drug ? <div className="found"><button type="button" aria-pressed="true" onClick={() => setDrug(undefined)}><strong>{drugName(drug)}</strong><small>{t('Change', 'বদলান')}</small></button></div> : <DrugSearch label={t('Medicine', 'ওষুধ')} onPick={setDrug} />}
            <div className="two-col">
              <label className="c-field"><span>{t('Batch', 'ব্যাচ')}</span><input className="form-input" name="batch" required maxLength={30} autoComplete="off" /></label>
              <label className="c-field"><span>{t('Expiry', 'মেয়াদ')}</span><input className="form-input" type="date" name="expiry" required min={plusDays(today, 1)} /></label>
              <label className="c-field"><span>{t('How many', 'কয়টি')}</span><input className="form-input" type="number" inputMode="numeric" name="qty" required min={1} max={1000000} /></label>
              <label className="c-field"><span>{t('Price each', 'প্রতিটির দাম')} (৳)</span><input key={drug?.id} className="form-input" type="number" inputMode="decimal" name="price" required min={0.01} step={0.01} defaultValue={drug?.price} /></label>
            </div>
          </form>
        </Sheet>
      ) : null}
    </>
  );
};

export default StockPanel;
