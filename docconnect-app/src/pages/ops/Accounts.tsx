import { useState, type FormEvent } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import BillSheet from '../../components/ops/BillSheet';
import OpsPage from '../../components/ops/OpsPage';
import DayBars from '../../components/practice/DayBars';
import type { Pair } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import { kept } from '../../lib/clinicText';
import type { Bill, Expense } from '../../lib/clinicTypes';
import { downloadText, toCsv } from '../../lib/download';

const KIND: Record<Bill['kind'], Pair> = { desk: ['Desk and lab', 'ডেস্ক ও ল্যাব'], pharmacy: ['Pharmacy', 'ফার্মেসি'], ambulance: ['Ambulance', 'অ্যাম্বুলেন্স'] };

/** The accountant's month: money in, money out, what is still owed. */
const Accounts = () => {
  const { t, p, n, money, day, dateOf } = useLang();
  const { view, act, org, today } = useOps();
  const [back, setBack] = useState(0);
  const [tab, setTab] = useState<'dues' | 'spent' | 'refunds'>('dues');
  const [adding, setAdding] = useState<Expense['kind']>();
  const [open, setOpen] = useState('');
  const first = new Date(`${today.slice(0, 7)}-01T00:00Z`);
  first.setUTCMonth(first.getUTCMonth() - back);
  const month = first.toISOString().slice(0, 7);
  const all = view.bills.filter((b) => b.orgId === org.id);
  const bills = all.filter((b) => dhakaDate(b.at).startsWith(month));
  const spent = view.expenses.filter((x) => x.orgId === org.id && x.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const sum = (list: number[]) => list.reduce((s, x) => s + x, 0);
  const taken = sum(bills.map(kept));
  const costs = sum(spent.filter((x) => x.kind === 'expense').map((x) => x.amount));
  const wages = sum(spent.filter((x) => x.kind === 'salary').map((x) => x.amount));
  const dues = all.filter((b) => b.total > b.paid).sort((a, b) => a.at - b.at);
  const refunds = bills.filter((b) => b.refunded);
  const byKind = (Object.keys(KIND) as Bill['kind'][]).map((k) => [k, sum(bills.filter((b) => b.kind === k).map(kept))] as const).filter(([, x]) => x);
  const top = Math.max(1, ...byKind.map(([, x]) => x));
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (adding && await act({ type: 'expense.add', kind: adding, label: f.label, amount: Number(f.amount), date: f.date })) { setAdding(undefined); setTab('spent'); }
  };
  const csv = () => downloadText(`accounts-${month}.csv`, toCsv([['Date', 'Kind', 'What', 'In', 'Out', 'Due', 'By'],
    ...bills.map((b) => [dhakaDate(b.at), b.kind, `Bill ${b.no}, ${b.patientName}`, b.paid, b.refunded, b.total - b.paid, b.staff]),
    ...spent.map((x) => [x.date, x.kind, x.label, 0, x.amount, 0, x.by])]), 'text/csv');

  return (
    <OpsPage title={t('Accounts', 'হিসাব')} action={<button type="button" className="c-btn c-btn--soft" onClick={csv}><Download size={17} aria-hidden="true" /> {t('Month as CSV', 'মাসের CSV')}</button>}>
      <div className="seg" role="group" aria-label={t('Month', 'মাস')}>{[2, 1, 0].map((x) => { const d = new Date(`${today.slice(0, 7)}-01T00:00Z`); d.setUTCMonth(d.getUTCMonth() - x); return <button key={x} type="button" aria-pressed={back === x} onClick={() => setBack(x)}>{dateOf(d.toISOString().slice(0, 10), { month: 'long' })}</button>; })}</div>
      <div className="kpis">
        <div className="kpi"><span>{t('Money in', 'আয়')}</span><b>{money(taken)}</b><small>{t(`${bills.length} bills`, `${n(bills.length)}টি বিল`)}</small></div>
        <div className="kpi"><span>{t('Expenses', 'খরচ')}</span><b>{money(costs)}</b></div>
        <div className="kpi"><span>{t('Salaries', 'বেতন')}</span><b>{money(wages)}</b></div>
        <div className="kpi"><span>{t('Left over', 'অবশিষ্ট')}</span><b>{money(taken - costs - wages)}</b></div>
        <div className="kpi"><span>{t('Owed to you', 'বাকি পাওনা')}</span><b>{money(sum(dues.map((b) => b.total - b.paid)))}</b><small>{t(`${dues.length} bills`, `${n(dues.length)}টি বিল`)}</small></div>
      </div>
      <div className="ops-split">
        <div className="c-form">
          <DayBars title={t('Money in, last 14 days', 'আয়, গত ১৪ দিন')} rows={Array.from({ length: 14 }, (_, i) => { const date = plusDays(today, i - 13); return { date, value: sum(all.filter((b) => dhakaDate(b.at) === date).map(kept)) }; })} show={money} />
          {byKind.length ? <section className="c-card chart-card"><h2 className="c-h2">{t('Where it came from', 'কোথা থেকে এসেছে')}</h2><ul className="rank">{byKind.map(([k, x]) => <li key={k}><span>{p(KIND[k])}</span><b>{money(x)}</b><i style={{ '--w': x / top } as React.CSSProperties} /></li>)}</ul></section> : null}
        </div>
        <section className="c-form">
          <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setAdding('expense')}><Plus size={17} aria-hidden="true" /> {t('Expense', 'খরচ')}</button><button type="button" className="c-btn c-btn--soft" onClick={() => setAdding('salary')}><Plus size={17} aria-hidden="true" /> {t('Salary', 'বেতন')}</button></div>
          <div className="seg" role="group" aria-label={t('Show', 'দেখান')}>
            <button type="button" aria-pressed={tab === 'dues'} onClick={() => setTab('dues')}>{t('Dues', 'বাকি')}</button>
            <button type="button" aria-pressed={tab === 'spent'} onClick={() => setTab('spent')}>{t('Spent', 'খরচ')}</button>
            <button type="button" aria-pressed={tab === 'refunds'} onClick={() => setTab('refunds')}>{t('Refunds', 'ফেরত')}</button>
          </div>
          {tab === 'dues' ? dues.length ? <ul className="ops-list">{dues.map((b) => <li key={b.id}><b>{n(b.no)}</b><div className="grow"><strong>{b.patientName}</strong><small>{day(dhakaDate(b.at))}</small></div><span className="sum">{money(b.total - b.paid)}</span><button type="button" className="c-btn c-btn--primary" onClick={() => setOpen(b.id)}>{t('Collect', 'আদায়')}</button></li>)}</ul> : <p className="c-sub">{t('Nobody owes anything.', 'কারও কাছে বাকি নেই।')}</p> : null}
          {tab === 'spent' ? spent.length ? <ul className="ops-list">{spent.map((x) => <li key={x.id}><div className="grow"><strong>{x.label}</strong><small>{day(x.date)}, {x.by}</small></div><Chip tone={x.kind === 'salary' ? 'video' : 'off'} label={x.kind === 'salary' ? t('Salary', 'বেতন') : t('Expense', 'খরচ')} /><span className="sum">{money(x.amount)}</span><button type="button" className="icon-btn" aria-label={t(`Remove ${x.label}`, `${x.label} মুছুন`)} onClick={() => act({ type: 'expense.remove', id: x.id })}><Trash2 size={17} /></button></li>)}</ul> : <p className="c-sub">{t('Nothing written down this month.', 'এই মাসে কিছু লেখা নেই।')}</p> : null}
          {tab === 'refunds' ? refunds.length ? <ul className="ops-list">{refunds.map((b) => <li key={b.id}><b>{n(b.no)}</b><div className="grow"><strong>{b.patientName}</strong><small>{b.refundWhy}</small></div><span className="sum">{money(b.refunded)}</span></li>)}</ul> : <p className="c-sub">{t('No refunds this month.', 'এই মাসে ফেরত নেই।')}</p> : null}
        </section>
      </div>
      {open ? <BillSheet id={open} onClose={() => setOpen('')} /> : null}
      {adding ? (
        <Sheet title={adding === 'salary' ? t('Salary paid', 'বেতন দেওয়া') : t('Expense', 'খরচ')} onClose={() => setAdding(undefined)} footer={<button type="submit" form="spend" className="c-btn c-btn--primary c-btn--block">{t('Write it down', 'লিখে রাখুন')}</button>}>
          <form id="spend" className="c-form" onSubmit={add}>
            <label className="c-field"><span>{adding === 'salary' ? t('To whom, and for which month', 'কাকে, কোন মাসের') : t('What for', 'কীসের জন্য')}</span><input className="form-input" name="label" required maxLength={100} /></label>
            <div className="two-col"><label className="c-field"><span>{t('Amount', 'টাকা')} (৳)</span><input className="form-input" name="amount" type="number" inputMode="decimal" min={1} max={10000000} required /></label><label className="c-field"><span>{t('Date', 'তারিখ')}</span><input className="form-input" name="date" type="date" max={today} defaultValue={today} required /></label></div>
          </form>
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default Accounts;
