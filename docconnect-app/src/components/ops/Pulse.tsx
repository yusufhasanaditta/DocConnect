import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SPECIALTIES, careDoctor } from '../../data/careData';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { bedState, dueOf, holdsNow } from '../../lib/bedRules';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import { kept } from '../../lib/clinicText';
import { BarChart, Donut, RankBars } from '../charts/Charts';
import { BILL_KIND } from './bills';
import type { Bill } from '../../lib/clinicTypes';

/** The owner's view of the whole place: this week or month beside the one
 *  before it. Every number opens the page it came from. */
const Pulse = () => {
  const { t, p, n, money, dateOf } = useLang();
  const { view, org, can, visits, chambers, today, base } = useOps();
  const now = useNow();
  const [days, setDays] = useState(7);
  const has = (m: 'lab' | 'wards') => org.modules.includes(m);
  const from = plusDays(today, 1 - days);
  const before = plusDays(from, -days);
  const isNow = (d: string) => d >= from && d <= today;
  const isBefore = (d: string) => d >= before && d < from;
  const seen = view.visits.filter((v) => v.orgId === org.id && v.status === 'done');
  const bills = view.bills.filter((b) => b.orgId === org.id);
  const sum = (list: Bill[]) => list.reduce((s, b) => s + kept(b), 0);
  const stays = [...view.stays, ...view.pastStays].filter((x) => x.orgId === org.id);
  const outs = stays.flatMap((x) => (x.leftAt ? [dhakaDate(x.leftAt)] : []));
  const ins = stays.map((x) => dhakaDate(x.at));
  const pair = (dates: string[]) => [dates.filter(isNow).length, dates.filter(isBefore).length] as const;
  const change = ([a, b]: readonly [number, number]) => (b ? t(`${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)}% on the ${days} days before`, `আগের ${n(days)} দিনের চেয়ে ${a >= b ? '+' : ''}${n(Math.round(((a - b) / b) * 100))}%`) : t('Nothing before to compare', 'আগের তুলনা নেই'));
  const income = [sum(bills.filter((b) => isNow(dhakaDate(b.at)))), sum(bills.filter((b) => isBefore(dhakaDate(b.at))))] as const;
  const dues = bills.filter(dueOf);
  const beds = view.wards.filter((w) => w.orgId === org.id).flatMap((w) => Array.from({ length: w.beds }, (_, i) => ({ kind: w.kind, state: bedState({ stays: view.stays, holds: holdsNow(view, now), bedMarks: view.bedMarks }, w.id, i + 1) })));
  const icu = beds.filter((b) => b.kind === 'icu');
  const bedNames = { taken: t('Taken', 'ভর্তি'), held: t('Held', 'সংরক্ষিত'), cleaning: t('Cleaning', 'পরিষ্কার চলছে'), maintenance: t('Repair', 'মেরামত'), free: t('Free', 'খালি') };
  const labs = view.labs.filter((l) => l.orgId === org.id && l.status !== 'ready');
  const weekday = new Date(`${today}T00:00Z`).getUTCDay();
  const onDuty = chambers.filter((c) => c.open && c.days.includes(weekday) && !c.leave.includes(today));
  const team = view.workers.filter((w) => w.orgId === org.id && !w.left);
  const marked = team.filter((w) => w.here?.[today]);
  const dates = Array.from({ length: days }, (_, i) => plusDays(from, i));
  const byPart = (Object.keys(BILL_KIND) as Bill['kind'][]).map((k) => ({ name: p(BILL_KIND[k]), value: sum(bills.filter((b) => b.kind === k && isNow(dhakaDate(b.at)))) })).filter((x) => x.value);
  const byDept = [...seen.filter((v) => isNow(v.date)).reduce((m, v) => { const name = p(SPECIALTIES[careDoctor(v.doctorId)!.specialty]); return m.set(name, (m.get(name) ?? 0) + 1); }, new Map<string, number>())].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const seesMoney = can('money', 'books');
  const tiles = [
    { to: 'front', label: t('Patients seen', 'রোগী দেখা'), value: n(pair(seen.map((v) => v.date))[0]), note: change(pair(seen.map((v) => v.date))) },
    seesMoney && { to: can('books') ? 'accounts' : 'billing', label: t('Income', 'আয়'), value: money(income[0]), note: change(income) },
    seesMoney && { to: can('books') ? 'accounts' : 'billing', label: t('Still owed', 'বাকি পাওনা'), value: money(dues.reduce((s, b) => s + dueOf(b), 0)), note: t(`${dues.length} open bills`, `${n(dues.length)}টি বিল বাকি`) },
    has('wards') && { to: 'wards', label: t('Admitted', 'ভর্তি'), value: n(pair(ins)[0]), note: change(pair(ins)) },
    has('wards') && { to: 'wards', label: t('Gone home', 'ছাড়া পেয়েছেন'), value: n(pair(outs)[0]), note: change(pair(outs)) },
    has('wards') && { to: 'wards', label: t('ICU beds free', 'আইসিইউ খালি'), value: `${n(icu.filter((b) => b.state === 'free').length)}/${n(icu.length)}`, note: t(`${beds.filter((b) => b.state === 'free').length} of all ${beds.length} beds free`, `মোট ${n(beds.length)} বেডের ${n(beds.filter((b) => b.state === 'free').length)}টি খালি`) },
    has('lab') && can('lab', 'sign') && { to: 'lab', label: t('Lab waiting', 'ল্যাবে অপেক্ষায়'), value: n(labs.length), note: t(`${labs.filter((l) => l.status === 'entered').length} need a signature`, `${n(labs.filter((l) => l.status === 'entered').length)}টির অনুমোদন বাকি`) },
    { to: 'people', label: t('Doctors sitting today', 'আজ বসছেন'), value: `${n(onDuty.length)}/${n(org.doctors.length)}`, note: t(`${visits.length} patients booked today`, `আজ ${n(visits.length)} জন রোগী`) },
    team.length > 0 && { to: 'people', label: t('Staff in today', 'আজ উপস্থিত'), value: `${n(marked.filter((w) => w.here![today] === 'in').length)}/${n(team.length)}`, note: marked.length < team.length ? t(`${team.length - marked.length} not marked yet`, `${n(team.length - marked.length)} জনের হাজিরা বাকি`) : t('Everybody is marked', 'সবার হাজিরা হয়েছে') },
  ].filter((x) => x !== false);
  return (
    <section className="c-form">
      <div className="c-head"><h2 className="c-h2">{t('How the place is doing', 'প্রতিষ্ঠানের অবস্থা')}</h2><div className="seg" role="group" aria-label={t('Period', 'সময়')}>{[7, 30].map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{t(`${d} days`, `${n(d)} দিন`)}</button>)}</div></div>
      <div className="kpis">{tiles.map((x) => <Link key={x.label} to={`${base}/${x.to}`} className="kpi"><span>{x.label}</span><b>{x.value}</b><small>{x.note}</small></Link>)}</div>
      <div className="trend-grid">
        <BarChart title={t('Patients seen each day', 'প্রতিদিন কতজন রোগী')} labels={dates.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} series={[{ name: t('Patients', 'রোগী'), values: dates.map((d) => seen.filter((v) => v.date === d).length) }]} />
        {seesMoney ? <BarChart title={t('Income each day', 'প্রতিদিনের আয়')} labels={dates.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} series={[{ name: t('Income', 'আয়'), values: dates.map((d) => sum(bills.filter((b) => dhakaDate(b.at) === d))) }]} format={money} /> : null}
        {seesMoney && byPart.length ? <RankBars title={t('Income by part', 'কোথা থেকে আয়')} rows={byPart.sort((a, b) => b.value - a.value)} format={money} /> : null}
        {byDept.length ? <RankBars title={t('Patients by department', 'বিভাগ অনুযায়ী রোগী')} rows={byDept} /> : null}
        {beds.length ? <Donut title={t('Beds right now', 'এখন বেডের অবস্থা')} parts={(Object.keys(bedNames) as (keyof typeof bedNames)[]).map((k) => ({ name: bedNames[k], value: beds.filter((b) => b.state === k).length }))} /> : null}
      </div>
    </section>
  );
};

export default Pulse;
