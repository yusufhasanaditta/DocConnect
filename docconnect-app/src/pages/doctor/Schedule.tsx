import { useState } from 'react';
import { CalendarCheck, Plus, Trash2 } from 'lucide-react';
import AddShiftSheet from '../../components/doctor/AddShiftSheet';
import { EmptyState, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import WorkloadCard from '../../components/doctor/WorkloadCard';
import { MY_WEEKLY_SHIFTS, SHIFT_KIND } from '../../data/practiceData';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import { addDays, formatDay, formatTime, fromDateKey, occurrencesOn, toDateKey, type ScheduleEntry } from '../../lib/schedule';

const DAYS_SHOWN = 14;

/** Hospital duty, locum shifts and chambers on one calendar. A strip of days
 *  on a phone; the same days open into a two-week board when there is room. */
const Schedule = () => {
  const { state, update } = useAppState();
  const toast = useToast();
  const [days] = useState(() => Array.from({ length: DAYS_SHOWN }, (_, i) => toDateKey(addDays(new Date(), i))));
  const [day, setDay] = useState(days[0]);
  const [adding, setAdding] = useState(false);
  const on = (date: string) => occurrencesOn(date, MY_WEEKLY_SHIFTS, state.schedule);
  const shifts = on(day);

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
      <TopBar title="Shifts & Chambers" />
      <div className="sched">
        <div className="day-strip" role="group" aria-label="Choose a day">
          {days.map((d) => {
            const date = fromDateKey(d);
            const booked = on(d);
            return (
              <button key={d} type="button" className={`day-btn${d === day ? ' is-active' : ''}`} aria-pressed={d === day} onClick={() => setDay(d)}>
                <span className="day-name">{date.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                <strong>{date.getDate()}</strong>
                <span className="sr-only">{booked.length} booked</span>
                <span className="day-dots" aria-hidden="true">
                  {booked.map((e) => (
                    <i key={e.id} className={`tone-${SHIFT_KIND[e.kind].tone}`}>
                      <b>{formatTime(e.start)}</b> {e.title}
                    </i>
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="screen-pad sched-day">
          <SectionHeader title={formatDay(day)} />
          {shifts.length ? (
            <ol className="shift-list">
              {shifts.map((e) => (
                <li key={e.id} className="shift-row">
                  <span className="shift-time">
                    <strong>{formatTime(e.start)}</strong>
                    <span>{formatTime(e.end)}{e.end <= e.start ? ' next day' : ''}</span>
                  </span>
                  <span className="shift-main">
                    <strong>{e.title}</strong>
                    <span>{e.place}</span>
                    <Tag tone={SHIFT_KIND[e.kind].tone}>{SHIFT_KIND[e.kind].label}</Tag>
                  </span>
                  {state.schedule.some((x) => x.id === e.id) ? (
                    <button type="button" className="icon-btn" aria-label={`Remove ${e.title}`} onClick={() => remove(e)}>
                      <Trash2 size={18} />
                    </button>
                  ) : null}
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState icon={<CalendarCheck size={26} />} title="Nothing booked" note="Locum shifts you respond to appear here." />
          )}
          <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
            <Plus size={17} aria-hidden="true" /> Add shift
          </button>
          <WorkloadCard />
        </div>
      </div>

      {adding && <AddShiftSheet date={day} onClose={() => setAdding(false)} />}
    </div>
  );
};

export default Schedule;
