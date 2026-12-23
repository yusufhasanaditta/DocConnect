import { TopBar } from '../../components/doctor/Primitives';
import DayBars from '../../components/practice/DayBars';
import { useCare } from '../../context/careContext';
import { chamberName } from '../../hooks/useChambers';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate, plusDays } from '../../lib/careSlots';

const DAYS = 14;

const Practice = () => {
  const { t, p, n, money } = useLang();
  const { view } = useCare();
  const today = dhakaDate(useNow());
  const from = plusDays(today, 1 - DAYS);
  const recent = view.visits.filter((v) => v.doctorId === view.me.id && v.status !== 'cancelled' && v.date >= from && v.date <= today);
  const seen = recent.filter((v) => v.status === 'done');
  const reviews = view.reviews.filter((r) => r.doctorId === view.me.id);
  const rows = Array.from({ length: DAYS }, (_, i) => { const date = plusDays(from, i); return { date, value: seen.filter((v) => v.date === date).length }; });
  const count = (list: string[]) => [...list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const rank = (title: string, list: [string, number][]) => (list.length ? (
    <section className="c-card"><h2 className="c-h2">{title}</h2><ul className="rank">{list.map(([name, value]) => <li key={name}><span>{name}</span><b>{n(value)}</b><i aria-hidden="true" style={{ '--w': value / list[0][1] } as React.CSSProperties} /></li>)}</ul></section>
  ) : null);
  const places = count(seen.map((v) => { const c = view.chambers.find((x) => x.id === v.chamberId); return v.mode === 'video' ? t('Video', 'ভিডিও') : c ? p(chamberName(c)) : t('Closed chamber', 'বন্ধ চেম্বার'); }));
  const diagnoses = count(view.rxs.filter((r) => r.doctorId === view.me.id && r.date >= from).map((r) => r.diagnosis).filter(Boolean));
  return (
    <div className="screen">
      <TopBar title={t('My practice', 'আমার প্র্যাকটিস')} subtitle={t('Last 14 days', 'গত ১৪ দিন')} />
      <div className="screen-pad work-page">
        <div className="kpis">
          <div className="kpi"><span>{t('Patients seen', 'রোগী দেখেছেন')}</span><b>{n(seen.length)}</b><small>{t(`People in all: ${new Set(seen.map((v) => v.patientId + v.personId)).size}`, `${n(new Set(seen.map((v) => v.patientId + v.personId)).size)} জন আলাদা মানুষ`)}</small></div>
          <div className="kpi"><span>{t('Fees', 'ফি')}</span><b>{money(seen.reduce((s, v) => s + v.fee, 0))}</b><small>{t('from finished visits', 'শেষ হওয়া ভিজিট থেকে')}</small></div>
          <div className="kpi"><span>{t('Prescriptions', 'প্রেসক্রিপশন')}</span><b>{n(view.rxs.filter((r) => r.doctorId === view.me.id && r.date >= from).length)}</b></div>
          <div className="kpi"><span>{t('Rating', 'রেটিং')}</span><b>{reviews.length ? n((reviews.reduce((s, r) => s + r.stars, 0) / reviews.length).toFixed(1)) : '-'}</b><small>{t(`${reviews.length} written here`, `এখানে ${n(reviews.length)}টি`)}</small></div>
        </div>
        <DayBars title={t('Patients seen each day', 'প্রতিদিন কতজন রোগী')} rows={rows} show={(v) => t(`${v} patients`, `${n(v)} জন`)} />
        {rank(t('Where you saw them', 'কোথায় দেখেছেন'), places)}
        {rank(t('Most common diagnoses', 'বেশি পাওয়া রোগ'), diagnoses)}
      </div>
    </div>
  );
};

export default Practice;
