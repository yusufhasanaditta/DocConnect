import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronRight, Printer, Receipt } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import CareTop from '../../components/care/CareTop';
import { BarChart, Donut } from '../../components/charts/Charts';
import Sheet from '../../components/doctor/Sheet';
import Invoice from '../../components/ops/Invoice';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dueOf } from '../../lib/bedRules';
import { dhakaDate } from '../../lib/careSlots';
import { kept } from '../../lib/clinicText';
import type { Bill } from '../../lib/clinicTypes';
import type { Pair } from '../../data/careData';

type Kind = Bill['kind'];
const KIND: Record<Kind, Pair> = { desk: ['Doctor and tests', 'ডাক্তার ও পরীক্ষা'], chamber: ['Doctor fee', 'ডাক্তারের ফি'], bed: ['Bed and ICU', 'বেড ও আইসিইউ'], pharmacy: ['Medicine', 'ওষুধ'], ambulance: ['Ambulance', 'অ্যাম্বুলেন্স'] };
/** The first month shown, this many back. */
const monthsBack = (today: string, back: number) => { const d = new Date(`${today.slice(0, 7)}-01T00:00Z`); d.setUTCMonth(d.getUTCMonth() - back); return d.toISOString().slice(0, 7); };

/** Every bill in the patient's name, from the same ledger the hospitals use,
 *  so the total here and the total there are one number. */
const CareCosts = () => {
  const { t, p, n, money, day, dateOf } = useLang();
  const { view } = useCare();
  const today = dhakaDate(useNow());
  const [span, setSpan] = useState(6);
  const [place, setPlace] = useState('');
  const [kind, setKind] = useState<Kind | ''>('');
  const [params, setParams] = useSearchParams();
  // A notice opens its own bill, and Back closes it again.
  const open = view.bills.find((b) => b.id === params.get('bill'));
  const setOpen = (b?: Bill) => setParams(b ? { bill: b.id } : {}, { replace: !b });
  const placeOf = (b: Bill) => (b.orgId ? view.orgs.find((o) => o.id === b.orgId)?.name : b.doctorId && p(careDoctor(b.doctorId)?.name ?? ['', ''])) || t('Other', 'অন্যান্য');
  const mine = view.bills.filter((b) => !b.void);
  const from = span ? monthsBack(today, span - 1) : '';
  const inTime = mine.filter((b) => dhakaDate(b.at).slice(0, 7) >= from);
  const bills = inTime.filter((b) => (!place || placeOf(b) === place) && (!kind || b.kind === kind)).sort((a, b) => b.at - a.at);
  const sum = (list: number[]) => list.reduce((s, x) => s + x, 0);
  const months = Array.from({ length: span || 12 }, (_, i, all = span || 12) => monthsBack(today, all - 1 - i));
  const kinds = (Object.keys(KIND) as Kind[]).filter((k) => mine.some((b) => b.kind === k));
  const due = sum(bills.map(dueOf));
  return (
    <div className="screen care-screen">
      <CareTop title={t('Health costs', 'চিকিৎসার খরচ')} />
      <div className="care-pad care-narrow health-page">
        {mine.length ? (
          <>
            <div className="seg" role="group" aria-label={t('Period', 'সময়')}>{([[1, t('This month', 'এই মাস')], [6, t('6 months', '৬ মাস')], [12, t('A year', '১ বছর')], [0, t('All', 'সব')]] as const).map(([m, label]) => <button key={m} type="button" aria-pressed={span === m} onClick={() => setSpan(m)}>{label}</button>)}</div>
            <div className="two-col">
              <label className="c-field"><span>{t('Place', 'কোথায়')}</span><select className="form-input" value={place} onChange={(e) => setPlace(e.target.value)}><option value="">{t('Every place', 'সব জায়গা')}</option>{[...new Set(mine.map(placeOf))].map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="c-field"><span>{t('For what', 'কীসের জন্য')}</span><select className="form-input" value={kind} onChange={(e) => setKind(e.target.value as Kind | '')}><option value="">{t('Everything', 'সব')}</option>{kinds.map((k) => <option key={k} value={k}>{p(KIND[k])}</option>)}</select></label>
            </div>
            <div className="kpis">
              <div className="kpi"><span>{t('Billed', 'মোট বিল')}</span><b>{money(sum(bills.map((b) => b.total)))}</b><small>{t(`${bills.length} ${bills.length === 1 ? 'bill' : 'bills'}`, `${n(bills.length)}টি বিল`)}</small></div>
              <div className="kpi"><span>{t('Paid', 'দিয়েছেন')}</span><b>{money(sum(bills.map(kept)))}</b></div>
              <div className="kpi"><span>{t('Still due', 'বাকি')}</span><b>{money(due)}</b>{due ? <small>{t('Pay at the desk', 'ডেস্কে দিন')}</small> : null}</div>
            </div>
            {bills.length ? (
              <div className="trend-grid">
                {months.length > 1 ? <BarChart title={t('Paid each month', 'প্রতি মাসে দেওয়া')} labels={months.map((m) => dateOf(`${m}-01`, { month: 'short' }))} series={[{ name: t('Paid', 'দেওয়া'), values: months.map((m) => sum(bills.filter((b) => dhakaDate(b.at).startsWith(m)).map(kept))) }]} format={money} /> : null}
                <Donut title={t('What it went on', 'কোথায় খরচ')} parts={kinds.map((k) => ({ name: p(KIND[k]), value: sum(bills.filter((b) => b.kind === k).map((b) => b.total)) }))} format={money} />
              </div>
            ) : null}
            <ul className="ops-list">{bills.map((b) => <li key={b.id}><button type="button" className="ops-open grow" onClick={() => setOpen(b)}><strong>{b.lines.map((l) => l.label).join(', ')}</strong><small>{placeOf(b)}, {day(dhakaDate(b.at))}</small></button>{dueOf(b) ? <Chip tone="busy" label={t(`Due ${money(dueOf(b))}`, `বাকি ${money(dueOf(b))}`)} /> : null}<span className="sum">{money(b.total)}</span><ChevronRight size={18} aria-hidden="true" /></li>)}</ul>
            {bills.length ? null : <p className="c-sub">{t('Nothing here for these choices.', 'এই বাছাইয়ে কিছু নেই।')}</p>}
          </>
        ) : <div className="c-empty"><Receipt size={28} aria-hidden="true" /><h2>{t('No bills yet', 'এখনো কোনো বিল নেই')}</h2><p>{t('Doctor fees, tests, medicine, beds and ambulance bills from places on DocConnect add up here by themselves.', 'ডককানেক্টের জায়গাগুলোর ডাক্তার, পরীক্ষা, ওষুধ, বেড ও অ্যাম্বুলেন্সের বিল এখানে নিজে থেকেই যোগ হয়।')}</p></div>}
      </div>
      {open ? <Sheet title={t('Invoice', 'চালান')} onClose={() => setOpen(undefined)} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print or save as PDF', 'প্রিন্ট বা পিডিএফ')}</button>}><Invoice bill={open} /></Sheet> : null}
    </div>
  );
};

export default CareCosts;
