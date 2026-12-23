import { useState, type FormEvent } from 'react';
import { PackageMinus, Plus, Search } from 'lucide-react';
import { DRUGS, drugName, drugOf, findDrugs, type Drug } from '../../data/drugs';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { plusDays } from '../../lib/careSlots';
import type { Stock } from '../../lib/clinicTypes';
import { stockAlerts } from '../../lib/stockAlerts';
import { Chip } from '../care/CareBits';
import Sheet from '../doctor/Sheet';
import DrugSearch from '../practice/DrugSearch';

type Tab = 'have' | 'low' | 'expiry' | 'list' | 'book';

/** Every batch, what is running out, the full medicine list, and the book of
 *  what came in and went out. */
const StockPanel = () => {
  const { t, n, money, dateOf, ago } = useLang();
  const { view, act, today } = useOps();
  const now = useNow();
  const [tab, setTab] = useState<Tab>('have');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [drug, setDrug] = useState<Drug>();
  const [taking, setTaking] = useState<Stock>();
  const { low, expiring } = stockAlerts(view.stock, today);
  const have = view.stock.filter((x) => x.qty > 0);
  const matches = (id: string, more = '') => `${drugOf(id)!.brand} ${drugOf(id)!.generic} ${more}`.toLowerCase().includes(query.trim().toLowerCase());
  const rows = (tab === 'expiry' ? expiring : have).filter((x) => matches(x.drugId, x.batch)).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const list = query.trim() ? findDrugs(query, DRUGS.length) : DRUGS;
  const left = (id: string) => have.filter((x) => x.drugId === id && x.expiry > today).reduce((s, x) => s + x.qty, 0);
  const begin = (d?: Drug) => { setDrug(d); setAdding(true); };
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (drug && await act({ type: 'stock.add', drugId: drug.id, batch: f.batch, expiry: f.expiry, qty: Number(f.qty), price: Number(f.price), cost: Number(f.cost || 0) })) { setAdding(false); setDrug(undefined); }
  };
  const takeOut = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (taking && await act({ type: 'stock.out', id: taking.id, qty: Number(f.get('qty')), why: String(f.get('why')) })) setTaking(undefined);
  };
  const TABS: [Tab, string][] = [['have', t('In stock', 'স্টকে')], ['low', `${t('Low', 'কম')} ${n(low.length)}`], ['expiry', `${t('Expiring', 'মেয়াদ')} ${n(expiring.length)}`], ['list', t('All medicines', 'সব ওষুধ')], ['book', t('In and out', 'আসা ও যাওয়া')]];
  return (
    <>
      <div className="kpis">
        <div className="kpi"><span>{t('Worth on the shelf', 'তাকের মূল্য')}</span><b>{money(Math.round(have.reduce((s, x) => s + x.qty * x.price, 0)))}</b></div>
        <div className="kpi"><span>{t('Medicines', 'ওষুধ')}</span><b>{n(new Set(have.map((x) => x.drugId)).size)}</b><small>{t(`${have.length} batches`, `${n(have.length)}টি ব্যাচ`)}</small></div>
      </div>
      <div className="stock-bar"><div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Medicine or batch', 'ওষুধ বা ব্যাচ')} aria-label={t('Find in stock', 'স্টকে খুঁজুন')} /></div><button type="button" className="c-btn c-btn--primary" onClick={() => begin()}><Plus size={18} aria-hidden="true" /> {t('Stock in', 'স্টক যোগ')}</button></div>
      <div className="c-scroller" role="group" aria-label={t('Show', 'দেখান')}>{TABS.map(([id, name]) => <button key={id} type="button" className={`c-pill${tab === id ? ' is-on' : ''}`} aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>)}</div>
      {tab === 'have' || tab === 'expiry' ? rows.length ? (
        <ul className="ops-list">
          {rows.map((x) => (
            <li key={x.id}><div className="grow"><strong>{drugName(drugOf(x.drugId)!)}</strong><small>{drugOf(x.drugId)!.generic}, {t('batch', 'ব্যাচ')} {x.batch}</small></div>
              <Chip tone={x.expiry <= today ? 'full' : x.expiry <= plusDays(today, 60) ? 'busy' : 'off'} label={`${x.expiry <= today ? t('Expired', 'মেয়াদ শেষ') : t('Until', 'মেয়াদ')} ${dateOf(x.expiry, { day: 'numeric', month: 'short', year: 'numeric' })}`} />
              <span className="sum">{n(x.qty)} × {money(x.price)}</span>
              <button type="button" className="icon-btn" aria-label={t(`Take out ${drugOf(x.drugId)!.brand}, batch ${x.batch}`, `${drugOf(x.drugId)!.brand}, ব্যাচ ${x.batch} বাদ দিন`)} onClick={() => setTaking(x)}><PackageMinus size={18} /></button></li>
          ))}
        </ul>
      ) : <p className="c-sub">{t('Nothing here.', 'এখানে কিছু নেই।')}</p> : null}
      {tab === 'low' ? low.length ? <ul className="ops-list">{low.filter((x) => matches(x.drugId)).map((x) => <li key={x.drugId}><div className="grow"><strong>{drugName(drugOf(x.drugId)!)}</strong><small>{t(`${x.qty} left`, `${n(x.qty)}টি আছে`)}</small></div><button type="button" className="c-btn c-btn--soft" onClick={() => begin(drugOf(x.drugId))}>{t('Stock in', 'স্টক যোগ')}</button></li>)}</ul> : <p className="c-sub">{t('Nothing is running low.', 'কিছু কমে আসেনি।')}</p> : null}
      {tab === 'list' ? <ul className="ops-list">{list.map((d) => <li key={d.id}><div className="grow"><strong>{drugName(d)}</strong><small>{d.generic}, {money(d.price)}</small></div><span className="sum">{n(left(d.id))}</span><button type="button" className="c-btn c-btn--soft" onClick={() => begin(d)}>{t('Stock in', 'স্টক যোগ')}</button></li>)}</ul> : null}
      {tab === 'book' ? view.stockMoves.length ? <ul className="ops-list">{view.stockMoves.filter((x) => matches(x.drugId, x.batch)).map((x) => <li key={x.id}><div className="grow"><strong>{drugName(drugOf(x.drugId)!)}</strong><small>{x.why}, {x.by}, {ago(x.at, Math.max(now, x.at))}</small></div><span className="sum">{x.qty > 0 ? '+' : ''}{n(x.qty)}</span></li>)}</ul> : <p className="c-sub">{t('Stock you add, sell or take out is written here.', 'যোগ, বিক্রি বা বাদ দেওয়া স্টক এখানে লেখা হয়।')}</p> : null}
      {adding ? (
        <Sheet title={t('Stock in', 'স্টক যোগ')} onClose={() => { setAdding(false); setDrug(undefined); }} footer={<button type="submit" form="stock" className="c-btn c-btn--primary c-btn--block" disabled={!drug}>{t('Add to stock', 'স্টকে যোগ করুন')}</button>}>
          <form id="stock" className="c-form" onSubmit={add}>
            {drug ? <div className="found"><button type="button" aria-pressed="true" onClick={() => setDrug(undefined)}><strong>{drugName(drug)}</strong><small>{t('Change', 'বদলান')}</small></button></div> : <DrugSearch label={t('Medicine', 'ওষুধ')} onPick={setDrug} filters />}
            <div className="two-col">
              <label className="c-field"><span>{t('Batch', 'ব্যাচ')}</span><input className="form-input" name="batch" required maxLength={30} autoComplete="off" /></label>
              <label className="c-field"><span>{t('Expiry', 'মেয়াদ')}</span><input className="form-input" type="date" name="expiry" required min={plusDays(today, 1)} /></label>
              <label className="c-field"><span>{t('How many', 'কয়টি')}</span><input className="form-input" type="number" inputMode="numeric" name="qty" required min={1} max={1000000} /></label>
              <label className="c-field"><span>{t('Bought for, each', 'কেনা দাম')} (৳)</span><input className="form-input" type="number" inputMode="decimal" name="cost" min={0} step={0.01} /></label>
              <label className="c-field"><span>{t('Sold for, each', 'বিক্রির দাম')} (৳)</span><input key={drug?.id} className="form-input" type="number" inputMode="decimal" name="price" required min={0.01} step={0.01} defaultValue={drug?.price} /></label>
            </div>
          </form>
        </Sheet>
      ) : null}
      {taking ? (
        <Sheet title={`${t('Take out', 'বাদ দিন')}: ${drugOf(taking.drugId)!.brand}`} onClose={() => setTaking(undefined)} footer={<button type="submit" form="out" className="c-btn c-btn--danger c-btn--block">{t('Take out of stock', 'স্টক থেকে বাদ দিন')}</button>}>
          <form id="out" className="c-form" onSubmit={takeOut}>
            <label className="c-field"><span>{t(`How many, of ${taking.qty}`, `কয়টি, ${n(taking.qty)}টির মধ্যে`)}</span><input className="form-input" name="qty" type="number" inputMode="numeric" min={1} max={taking.qty} defaultValue={taking.expiry <= today ? taking.qty : undefined} required /></label>
            <label className="c-field"><span>{t('Reason', 'কারণ')}</span><select className="form-input" name="why" defaultValue={taking.expiry <= today ? 'Expired' : 'Damaged'}><option value="Expired">{t('Expired', 'মেয়াদ শেষ')}</option><option value="Damaged">{t('Damaged', 'নষ্ট')}</option><option value="Returned to supplier">{t('Returned to supplier', 'সরবরাহকারীকে ফেরত')}</option><option value="Counting correction">{t('Counting correction', 'গণনা সংশোধন')}</option></select></label>
          </form>
        </Sheet>
      ) : null}
    </>
  );
};

export default StockPanel;
