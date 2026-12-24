import { useState } from 'react';
import { ChevronRight, Lock, Search } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useStamp } from '../../hooks/useStamp';
import { drugName, drugOf } from '../../data/drugs';
import { dueOf } from '../../lib/bedRules';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import { kept } from '../../lib/clinicText';
import { BarChart, RankBars } from '../charts/Charts';
import CloseDrawer from './CloseDrawer';

const RANGES = [1, 7, 30] as const;
/** Sales, profit and best sellers, and each customer's bills and dues. */
const ShopSales = ({ onOpen }: { onOpen: (billId: string) => void }) => {
  const { t, n, money, dateOf } = useLang();
  const { view, org, today } = useOps();
  const stamp = useStamp();
  const [days, setDays] = useState<(typeof RANGES)[number]>(7);
  const [query, setQuery] = useState('');
  const [onlyDue, setOnlyDue] = useState(false);
  const [closing, setClosing] = useState(false);
  const all = view.bills.filter((b) => b.orgId === org.id && b.kind === 'pharmacy' && !b.void);
  const from = plusDays(today, 1 - days);
  const bills = all.filter((b) => dhakaDate(b.at) >= from);
  const sum = (list: typeof bills) => Math.round(list.reduce((s, b) => s + kept(b), 0));
  // Only lines whose buying price was noted can say anything about profit.
  const costed = bills.filter((b) => b.lines.length && b.lines.every((l) => l.cost));
  const share = (l: { qty?: number; back?: number }) => (l.qty ? 1 - (l.back ?? 0) / l.qty : 1);
  const profit = Math.round(costed.reduce((s, b) => s + b.lines.reduce((x, l) => x + (l.amount - (l.cost ?? 0)) * share(l), 0) - b.discount, 0));
  const best = new Map<string, number>();
  for (const b of bills) for (const l of b.lines) if (l.drugId && l.qty) best.set(l.drugId, (best.get(l.drugId) ?? 0) + l.qty - (l.back ?? 0));
  const top = [...best].filter(([, q]) => q > 0).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, value]) => ({ name: drugOf(id) ? drugName(drugOf(id)!) : id, value }));
  const dates = Array.from({ length: Math.max(7, days) }, (_, i) => plusDays(today, i - Math.max(7, days) + 1));
  const q = query.trim().toLowerCase();
  const shown = all.filter((b) => (!onlyDue || dueOf(b) > 0) && (!q || `${b.patientName} ${b.no}`.toLowerCase().includes(q))).sort((a, b) => b.at - a.at).slice(0, 40);
  return (
    <div className="c-form">
      <div className="seg" role="group" aria-label={t('Period', 'সময়')}>{RANGES.map((x) => <button key={x} type="button" aria-pressed={days === x} onClick={() => setDays(x)}>{x === 1 ? t('Today', 'আজ') : t(`${x} days`, `${n(x)} দিন`)}</button>)}</div>
      <div className="kpis">
        <div className="kpi"><span>{t('Sold', 'বিক্রি')}</span><b>{money(sum(bills))}</b><small>{t(`${bills.length} bills`, `${n(bills.length)}টি বিল`)}</small></div>
        <div className="kpi"><span>{t('Profit on them', 'লাভ')}</span><b>{costed.length ? money(profit) : '-'}</b><small>{costed.length === bills.length ? '' : t(`From ${costed.length} bills with a buying price`, `কেনা দাম আছে এমন ${n(costed.length)}টি বিল থেকে`)}</small></div>
        <div className="kpi"><span>{t('Customers owe', 'ক্রেতার বাকি')}</span><b>{money(Math.round(all.reduce((s, b) => s + dueOf(b), 0)))}</b></div>
      </div>
      <button type="button" className="c-btn c-btn--soft" onClick={() => setClosing(true)}><Lock size={17} aria-hidden="true" /> {t('Close the cash drawer', 'ক্যাশ বন্ধ করুন')}</button>
      <div className="trend-grid">
        <BarChart title={t('Sales by day', 'দিনের বিক্রি')} labels={dates.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} series={[{ name: t('Sales', 'বিক্রি'), values: dates.map((d) => sum(all.filter((b) => dhakaDate(b.at) === d))) }]} format={money} />
        {top.length ? <RankBars title={t('Best sellers', 'বেশি বিক্রি')} note={t('Pieces sold in this period', 'এই সময়ে কয়টি বিক্রি')} rows={top} /> : null}
      </div>
      <div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Customer or bill number', 'ক্রেতা বা বিল নম্বর')} aria-label={t('Find a sale', 'বিক্রি খুঁজুন')} /></div>
      <div className="c-chips"><button type="button" className={`c-pill${onlyDue ? ' is-on' : ''}`} aria-pressed={onlyDue} onClick={() => setOnlyDue(!onlyDue)}>{t('Only with dues', 'শুধু বাকি')}</button></div>
      {shown.length ? <ul className="ops-list">{shown.map((b) => <li key={b.id}><button type="button" className="ops-open" onClick={() => onOpen(b.id)}><span className="grow"><strong>{b.patientName}</strong><small>{t('Bill', 'বিল')} {n(b.no)}, {stamp(b.at)}</small>{dueOf(b) ? <small className="c-danger">{t('Due', 'বাকি')} {money(dueOf(b))}</small> : null}</span><span className="sum">{money(b.total)}</span><ChevronRight size={18} aria-hidden="true" /></button></li>)}</ul> : <p className="c-sub">{t('No sale matches.', 'কোনো বিক্রি মেলেনি।')}</p>}
      {closing ? <CloseDrawer desk="pharmacy" onClose={() => setClosing(false)} /> : null}
    </div>
  );
};

export default ShopSales;
