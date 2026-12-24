import { useState } from 'react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { jobsFor } from './opsNav';
import { plusDays } from '../../lib/careSlots';
import type { DayMark, Worker } from '../../lib/clinicTypes';

/** One day's roll call, a tap a person. */
const Attendance = () => {
  const { t, day } = useLang();
  const { view, act, org, today } = useOps();
  const [date, setDate] = useState(today);
  const team = view.workers.filter((w) => w.orgId === org.id && !w.left && w.joined <= date);
  // Somebody whose part of the plan is off stays on the list, without the name of the part.
  const roleOf = (w: Worker) => { const s = view.staff.find((x) => x.id === w.staffId); return s && !jobsFor(org, true).includes(s.job) ? '' : w.role; };
  const marks: [DayMark, string][] = [['in', t('In', 'উপস্থিত')], ['leave', t('Leave', 'ছুটি')], ['absent', t('Absent', 'অনুপস্থিত')]];
  return (
    <section className="c-form">
      <div className="c-head"><h2>{t('Attendance', 'হাজিরা')}</h2><input className="form-input roll-date" type="date" aria-label={t('Day', 'দিন')} min={plusDays(today, -62)} max={today} value={date} onChange={(e) => setDate(e.target.value || today)} /></div>
      {team.length ? <ul className="ops-list">{team.map((w) => <li key={w.id}><div className="grow"><strong>{w.name}</strong><small>{roleOf(w)}</small></div><div className="c-pills" role="group" aria-label={`${w.name}, ${day(date)}`}>{marks.map(([id, label]) => <button key={id} type="button" className={`c-pill${w.here?.[date] === id ? ' is-on' : ''}`} aria-pressed={w.here?.[date] === id} onClick={() => act({ type: 'worker.mark', id: w.id, date, state: id })}>{label}</button>)}</div></li>)}</ul> : <p className="c-sub">{t('Add employees under Accounts, Salaries.', 'হিসাব পাতার বেতন অংশে কর্মচারী যোগ করুন।')}</p>}
    </section>
  );
};

export default Attendance;
