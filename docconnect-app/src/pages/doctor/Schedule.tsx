import { useState } from 'react';
import { CalendarCheck, Coffee, Plus, Trash2, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import AddShiftSheet from '../../components/doctor/AddShiftSheet';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import WorkloadCard from '../../components/doctor/WorkloadCard';
import ChamberToday from '../../components/practice/ChamberToday';
import { SHIFT_KIND } from '../../data/practiceData';
import { useAppState } from '../../context/AppStateContext';
import { useCare } from '../../context/careContext';
import { useToast } from '../../hooks/useToast';
import { useWeeklyShifts } from '../../hooks/useWeeklyShifts';
import { addDays, bounds, formatDay, formatTime, fromDateKey, occurrencesOn, toDateKey, type ScheduleEntry, type ShiftKind } from '../../lib/schedule';

const DAYS_SHOWN = 14;
const HOUR = 3_600_000;
const KINDS = Object.keys(SHIFT_KIND) as ShiftKind[];
const hoursOf = (e: ScheduleEntry) => { const { from, to } = bounds(e); return (to - from) / HOUR; };

/** Hospital duty, locum shifts and chambers as one day you can read at a
 *  glance: a block is as tall as it is long, and free time is shown as free. */
const Schedule = () => {
  const { state, update } = useAppState();
  const { view } = useCare();
  const weekly = useWeeklyShifts();
  const toast = useToast();
  const [days] = useState(() => Array.from({ length: DAYS_SHOWN }, (_, i) => toDateKey(addDays(new Date(), i))));
  const [day, setDay] = useState(days[0]);
  const [kind, setKind] = useState<ShiftKind | ''>('');
  const [adding, setAdding] = useState(false);
  const on = (date: string) => occurrencesOn(date, weekly, state.schedule).filter((e) => !kind || e.kind === kind);
  const shifts = on(day);
  const total = Math.round(shifts.reduce((s, e) => s + hoursOf(e), 0) * 10) / 10;
  const bookedAt = (e: ScheduleEntry) => (e.kind === 'CHAMBER' ? view.visits.filter((v) => v.doctorId === view.me.id && v.date === e.date && v.status !== 'cancelled' && e.id.startsWith(v.chamberId || '-')).length : 0);

  /** A held locum shift and its response are one decision, so both go. */
  const remove = (e: ScheduleEntry) => {
    update((s) => ({
      schedule: s.schedule.filter((x) => x.id !== e.id),
      locumResponses: s.locumResponses.filter((id) => `locum-${id}` !== e.id),
    }));
    toast(e.kind === 'LOCUM' ? 'Shift removed and response withdrawn' : 'Shift removed');
  };

  return (
    <div className="screen screen--wide">
      <TopBar title="Schedule" right={<button type="button" className="c-btn c-btn--primary" onClick={() => setAdding(true)}><Plus size={18} aria-hidden="true" /> Add</button>} />
      <div className="plan">
        <div className="plan-days" role="group" aria-label="Choose a day">
          {days.map((d) => {
            const date = fromDateKey(d);
            const booked = on(d);
            return (
              <button key={d} type="button" className={d === day ? 'is-active' : ''} aria-pressed={d === day} onClick={() => setDay(d)}>
                <span>{date.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                <strong>{date.getDate()}</strong>
                <span className="sr-only">{booked.length} booked</span>
                <span className="plan-dots" aria-hidden="true">{booked.map((e) => <i key={e.id} className={`tone-${SHIFT_KIND[e.kind].tone}`}><b>{formatTime(e.start)}</b> {e.title}</i>)}</span>
              </button>
            );
          })}
        </div>
        <div className="plan-day">
          <div className="c-head"><h2>{formatDay(day)}</h2><b>{shifts.length ? `${total} h` : 'Free'}</b></div>
          <div className="c-scroller">
            <button type="button" className={`c-pill${kind ? '' : ' is-on'}`} aria-pressed={!kind} onClick={() => setKind('')}>All</button>
            {KINDS.map((k) => <button key={k} type="button" className={`c-pill${kind === k ? ' is-on' : ''}`} aria-pressed={kind === k} onClick={() => setKind(kind === k ? '' : k)}>{SHIFT_KIND[k].label}</button>)}
          </div>
          {shifts.length ? (
            <ol className="plan-line">
              {shifts.map((e, i) => {
                const gap = i ? (bounds(e).from - bounds(shifts[i - 1]).to) / HOUR : 0;
                const booked = bookedAt(e);
                return (
                  <li key={e.id}>
                    {gap > 0 ? <p className="plan-gap"><Coffee size={15} aria-hidden="true" /> {Math.round(gap * 10) / 10} h free</p> : null}
                    <div className="plan-row">
                      <span className="plan-time"><b>{formatTime(e.start)}</b><small>{formatTime(e.end)}{e.end <= e.start ? ' next day' : ''}</small></span>
                      <article className={`plan-block tone-${SHIFT_KIND[e.kind].tone}`} style={{ minHeight: Math.min(190, 62 + hoursOf(e) * 14) }}>
                        <small>{SHIFT_KIND[e.kind].label}, {Math.round(hoursOf(e) * 10) / 10} h</small>
                        <strong>{e.title}</strong><span>{e.place}</span>
                        {e.kind === 'CHAMBER' && e.id.includes('@') ? <Link to="/app/patients"><UsersRound size={15} aria-hidden="true" /> {booked} booked</Link> : null}
                        {state.schedule.some((x) => x.id === e.id) ? <button type="button" className="icon-btn" aria-label={`Remove ${e.title}`} onClick={() => remove(e)}><Trash2 size={18} /></button> : null}
                      </article>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : <EmptyState icon={<CalendarCheck size={26} />} title="Nothing booked" note="Chambers you open and locum shifts you take show up here." />}
          {day === days[0] ? <ChamberToday /> : null}
          <WorkloadCard />
        </div>
      </div>
      {adding && <AddShiftSheet date={day} onClose={() => setAdding(false)} />}
    </div>
  );
};

export default Schedule;
