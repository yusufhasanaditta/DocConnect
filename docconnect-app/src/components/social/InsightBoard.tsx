import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';
import { useNow } from '../../hooks/useNow';
import { dhakaDate } from '../../lib/careSlots';
import { addDays, daysOf, engaged, HOURS, onlineAt, rateOf, seriesOf, type Measure, type StatPost } from '../../lib/postStats';
import { BarChart, Donut, LineChart, RankBars } from '../charts/Charts';

const AUDIENCE = {
  doctor: [['Cardiology', 'হৃদরোগ', 45], ['Internal medicine', 'মেডিসিন', 30], ['General practice', 'সাধারণ চিকিৎসা', 15], ['Others', 'অন্যান্য', 10]],
  hospital: [['Doctors looking for work', 'চাকরি খুঁজছেন এমন ডাক্তার', 41], ['Doctors nearby', 'কাছের ডাক্তার', 33], ['Medical students', 'মেডিকেল শিক্ষার্থী', 16], ['Others', 'অন্যান্য', 10]],
} as const;

/** How the posts are doing: totals beside the days before, change over time,
 *  what people did, the best posts and the best hours. One post alone drops the
 *  parts that compare posts. */
const InsightBoard = ({ posts, side, one = false }: { posts: StatPost[]; side: 'doctor' | 'hospital'; one?: boolean }) => {
  const { t, n, dateOf, time } = useLang();
  const today = dhakaDate(useNow());
  const [range, setRange] = useState(28);
  const [measure, setMeasure] = useState<Measure>('reactions');
  const names: Record<Measure, string> = {
    reach: t('People reached', 'কতজন দেখেছেন'), views: t('Times shown', 'কতবার দেখানো'), reactions: t('Reactions', 'রিঅ্যাকশন'),
    comments: t('Comments', 'মন্তব্য'), shares: t('Shares', 'শেয়ার'), saves: t('Saves', 'সেভ'), follows: t('New followers', 'নতুন অনুসারী'),
  };
  const length = one ? Math.min(range, Math.max(2, posts[0].days + 1)) : range;
  const series = seriesOf(posts, today, length);
  const total = addDays(series);
  const before = one ? null : addDays(seriesOf(posts, today, length, length));
  const labels = series.map((d) => dateOf(d.date, { day: 'numeric', month: 'short' }));
  const hasSample = posts.some((p) => p.isSample);
  const percent = (v: number) => `${n(v.toFixed(1))}%`;
  const change = (now: number, old?: number) => {
    if (!old) return t(`in ${length} days`, `${n(length)} দিনে`);
    const by = Math.round(((now - old) / old) * 100);
    return t(`${by >= 0 ? '+' : ''}${by}% on the ${length} days before`, `আগের ${n(length)} দিনের চেয়ে ${by >= 0 ? '+' : ''}${n(by)}%`);
  };
  const tiles = (['reach', 'views', 'reactions', 'comments', 'shares', 'saves', 'follows'] as const).filter((m) => hasSample || ['reactions', 'comments', 'saves'].includes(m));
  const best = posts.map((p) => ({ p, sum: addDays(daysOf(p)) })).sort((a, b) => engaged(b.sum) - engaged(a.sum)).slice(0, 5);
  const base = side === 'doctor' ? '/app/posts' : '/hospital/posts';
  return (
    <div className="c-form">
      {hasSample ? <p className="c-hint" role="note">{t('Reach, views, shares and followers are sample figures. This app does not track who sees a post. Reactions and comments are real.', 'কতজন দেখেছেন, শেয়ার ও অনুসারীর সংখ্যা নমুনা। কে পোস্ট দেখল তা এই অ্যাপ মাপে না। রিঅ্যাকশন ও মন্তব্য আসল।')}</p>
        : <p className="c-hint" role="note">{t('This app does not track who sees a post, so only reactions, comments and saves are counted.', 'কে পোস্ট দেখল তা এই অ্যাপ মাপে না, তাই শুধু রিঅ্যাকশন, মন্তব্য ও সেভ গোনা হয়।')}</p>}
      <div className="seg insight-tabs" role="group" aria-label={t('Period', 'সময়')}>{[7, 28, 90].map((d) => <button key={d} type="button" aria-pressed={range === d} onClick={() => setRange(d)}>{t(`${d} days`, `${n(d)} দিন`)}</button>)}</div>
      <div className="kpis kpis--four">
        {tiles.map((m) => <div key={m} className="kpi"><span>{names[m]}</span><b>{n(total[m])}</b><small>{change(total[m], before?.[m])}</small></div>)}
        {hasSample ? <div className="kpi"><span>{t('Engagement rate', 'সাড়ার হার')}</span><b>{percent(rateOf(total))}</b><small>{t('of people reached did something', 'যাঁরা দেখেছেন তাঁদের কতজন সাড়া দিয়েছেন')}</small></div> : null}
      </div>
      <div className="trend-grid">
        {hasSample ? <LineChart title={t('Reach and views', 'কতজন ও কতবার দেখেছেন')} note={t('Sample figures', 'নমুনা সংখ্যা')} labels={labels} series={[{ name: names.reach, values: series.map((d) => d.reach) }, { name: names.views, values: series.map((d) => d.views) }]} /> : null}
        <div className="pick-chart">
          <select className="form-input" aria-label={t('What to count', 'কী গুনবেন')} value={measure} onChange={(e) => setMeasure(e.target.value as Measure)}>{tiles.filter((m) => m !== 'reach' && m !== 'views').map((m) => <option key={m} value={m}>{names[m]}</option>)}</select>
          <BarChart title={t(`${names[measure]} each day`, `প্রতিদিন ${names[measure]}`)} labels={labels} series={[{ name: names[measure], values: series.map((d) => d[measure]) }]} />
        </div>
        <Donut title={t('What people did', 'মানুষ কী করেছেন')} parts={(['reactions', 'comments', 'shares', 'saves'] as const).map((m) => ({ name: names[m], value: total[m] }))} />
        {hasSample && !one ? <BarChart title={t('When your readers are online', 'পাঠকরা কখন অনলাইনে')} note={t('Sample figures, percent of readers', 'নমুনা সংখ্যা, পাঠকের শতকরা')} labels={HOURS.map((h) => time(`${String(h).padStart(2, '0')}:00`))} series={[{ name: t('Online', 'অনলাইনে'), values: onlineAt(side) }]} format={(v) => `${n(v)}%`} /> : null}
        {hasSample ? <RankBars title={t('Who saw it', 'কারা দেখেছেন')} note={t('Sample figures', 'নমুনা সংখ্যা')} rows={AUDIENCE[side].map(([en, bn, value]) => ({ name: t(en, bn), value }))} format={(v) => `${n(v)}%`} /> : null}
      </div>
      {one || !best.length ? null : (
        <section className="c-card">
          <h2 className="c-h2">{t('Best posts', 'সেরা পোস্ট')}</h2>
          <ul className="queue-list">{best.map(({ p, sum }) => <li key={p.id}><Link className="best-post" to={`${base}/${p.id}/insights`}><span><strong>{p.title}</strong><small>{t(`${engaged(sum)} responses`, `${n(engaged(sum))}টি সাড়া`)}{sum.reach ? `, ${t(`${sum.reach} people reached`, `${n(sum.reach)} জন দেখেছেন`)}` : ''}</small></span><ChevronRight size={18} aria-hidden="true" /></Link></li>)}</ul>
        </section>
      )}
    </div>
  );
};

export default InsightBoard;
