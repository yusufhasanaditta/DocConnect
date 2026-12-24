import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Donut, RankBars } from '../../components/charts/Charts';
import { TopBar } from '../../components/doctor/Primitives';
import { useCare } from '../../context/careContext';
import { chamberName } from '../../hooks/useChambers';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate, plusDays } from '../../lib/careSlots';

const count = (list: string[]) => [...list.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);

/** What a doctor's own weeks add up to. Every number is counted from visits,
 *  prescriptions and reports in the app, so an empty app shows zeros. */
const Practice = () => {
  const { t, p, n, money, time, dateOf } = useLang();
  const { view } = useCare();
  const [days, setDays] = useState(14);
  const [where, setWhere] = useState('');
  const today = dhakaDate(useNow());
  const from = plusDays(today, 1 - days);
  const mine = view.visits.filter((v) => v.doctorId === view.me.id && v.status !== 'cancelled');
  const chambers = view.chambers.filter((c) => c.doctorId === view.me.id);
  const nameOf = (id: string) => { const c = view.chambers.find((x) => x.id === id); return c ? p(chamberName(c)) : t('Closed chamber', 'বন্ধ চেম্বার'); };
  const recent = mine.filter((v) => v.date >= from && v.date <= today && (!where || v.chamberId === where));
  const seen = recent.filter((v) => v.status === 'done');
  const who = (v: { patientId: string; personId: string }) => v.patientId + v.personId;
  const firsts = mine.filter((v) => v.status === 'done').reduce((m, v) => (m.has(who(v)) && m.get(who(v))! <= v.date ? m : m.set(who(v), v.date)), new Map<string, string>());
  const people = [...new Set(seen.map(who))];
  const isNew = (key: string) => firsts.get(key)! >= from;
  const missed = recent.filter((v) => v.date < today && v.status === 'booked').length;
  const timed = seen.filter((v) => v.calledAt && v.doneAt && v.doneAt - v.calledAt < 3 * 3_600_000);
  const average = timed.length ? Math.round(timed.reduce((s, v) => s + v.doneAt! - v.calledAt!, 0) / timed.length / 60_000) : 0;
  const rxs = view.rxs.filter((r) => r.doctorId === view.me.id);
  const inPlace = rxs.filter((r) => r.date >= from && (!where || mine.some((v) => v.id === r.visitId && v.chamberId === where)));
  // Asked to come back, the day has come, and no visit since.
  const followUps = rxs.filter((r) => { const back = r.followUp ? plusDays(r.date, r.followUp) : ''; return back && back <= plusDays(today, 7) && back >= plusDays(today, -14) && !mine.some((v) => who(v) === who(r) && v.date > r.date); });
  const waiting = view.labs.filter((l) => l.doctorId === view.me.id && l.status !== 'ready').length;
  const unread = view.labs.filter((l) => l.doctorId === view.me.id && l.status === 'ready' && !l.seen).length;
  const reviews = view.reviews.filter((r) => r.doctorId === view.me.id);
  const dates = Array.from({ length: days }, (_, i) => plusDays(from, i));
  const hours = [...new Set(seen.map((v) => v.time.slice(0, 2)))].sort();
  const earned = count(seen.map((v) => (v.mode === 'video' ? 'video' : v.chamberId))).map((x) => ({ name: x.name === 'video' ? t('Video', 'ভিডিও') : nameOf(x.name), value: seen.filter((v) => (v.mode === 'video' ? 'video' : v.chamberId) === x.name).reduce((s, v) => s + v.fee, 0) }));
  const problems = count(inPlace.map((r) => r.diagnosis).filter(Boolean));
  return (
    <div className="screen">
      <TopBar title={t('My practice', 'আমার প্র্যাকটিস')} subtitle={t(`Last ${days} days`, `গত ${n(days)} দিন`)} />
      <div className="screen-pad work-page">
        <div className="filter-row">
          <div className="seg" role="group" aria-label={t('Period', 'সময়')}>{[7, 14, 30].map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{t(`${d} days`, `${n(d)} দিন`)}</button>)}</div>
          {chambers.length > 1 ? <select className="form-input" aria-label={t('Chamber', 'চেম্বার')} value={where} onChange={(e) => setWhere(e.target.value)}><option value="">{t('Every chamber', 'সব চেম্বার')}</option>{chambers.map((c) => <option key={c.id} value={c.id}>{p(chamberName(c))}</option>)}</select> : null}
        </div>
        <div className="kpis">
          <div className="kpi"><span>{t('Patients seen', 'রোগী দেখেছেন')}</span><b>{n(seen.length)}</b><small>{t(`${people.length} different people`, `${n(people.length)} জন আলাদা মানুষ`)}</small></div>
          <div className="kpi"><span>{t('Fees', 'ফি')}</span><b>{money(seen.reduce((s, v) => s + v.fee, 0))}</b><small>{t('from finished visits', 'শেষ হওয়া ভিজিট থেকে')}</small></div>
          <div className="kpi"><span>{t('Did not come', 'আসেননি')}</span><b>{n(missed)}</b><small>{recent.length ? t(`${Math.round((missed / recent.length) * 100)}% of bookings`, `বুকিংয়ের ${n(Math.round((missed / recent.length) * 100))}%`) : t('No bookings', 'বুকিং নেই')}</small></div>
          <div className="kpi"><span>{t('Time with each', 'প্রতিজনে সময়')}</span><b>{average ? t(`${average} min`, `${n(average)} মিনিট`) : '-'}</b><small>{t(`measured on ${timed.length} visits`, `${n(timed.length)}টি ভিজিটে মাপা`)}</small></div>
          <Link to="/app/labs" className="kpi"><span>{t('Reports', 'রিপোর্ট')}</span><b>{n(waiting)}</b><small>{t(`still coming, ${unread} not read`, `এখনো আসেনি, ${n(unread)}টি না পড়া`)}</small></Link>
          <div className="kpi"><span>{t('Rating', 'রেটিং')}</span><b>{reviews.length ? n((reviews.reduce((s, r) => s + r.stars, 0) / reviews.length).toFixed(1)) : '-'}</b><small>{t(`${reviews.length} written here`, `এখানে ${n(reviews.length)}টি`)}</small></div>
        </div>
        <div className="trend-grid">
          <BarChart title={t('Patients seen each day', 'প্রতিদিন কতজন রোগী')} labels={dates.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} series={[{ name: t('Patients', 'রোগী'), values: dates.map((d) => seen.filter((v) => v.date === d).length) }]} />
          <Donut title={t('New and returning people', 'নতুন ও পুরোনো রোগী')} parts={[{ name: t('Returning', 'আগে দেখিয়েছেন'), value: people.filter((x) => !isNew(x)).length }, { name: t('New', 'নতুন'), value: people.filter(isNew).length }]} />
          {earned.length ? <RankBars title={t('Fees by chamber', 'চেম্বার অনুযায়ী ফি')} rows={earned} format={money} /> : null}
          {problems.length ? <RankBars title={t('Most common problems', 'বেশি পাওয়া সমস্যা')} rows={problems} /> : null}
          {hours.length > 1 ? <BarChart title={t('Busy hours', 'ব্যস্ত সময়')} labels={hours.map((h) => time(`${h}:00`))} series={[{ name: t('Patients', 'রোগী'), values: hours.map((h) => seen.filter((v) => v.time.startsWith(h)).length) }]} /> : null}
        </div>
        <section className="c-card"><h2 className="c-h2">{t('Due to come back', 'ফলো-আপে আসার কথা')}</h2>
          {followUps.length ? <ul className="queue-list">{followUps.slice(0, 10).map((r) => <li key={r.id}><span><strong>{r.patientName}</strong><small>{r.diagnosis}</small></span><span className="c-sub">{dateOf(plusDays(r.date, r.followUp), { day: 'numeric', month: 'short' })}</span></li>)}</ul> : <p className="c-sub">{t('Nobody this week.', 'এই সপ্তাহে কেউ নেই।')}</p>}
        </section>
      </div>
    </div>
  );
};

export default Practice;
