import { useAppState } from '../../context/AppStateContext';
import { useWeeklyShifts } from '../../hooks/useWeeklyShifts';
import { useNow } from '../../hooks/useNow';
import { LONG_STRETCH_HOURS, REST_HOURS, entriesFrom, workload } from '../../lib/workload';

const at = (ms: number) =>
  new Date(ms).toLocaleString('en-GB', { weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

/** The next seven days in two numbers: hours booked, and the longest run
 *  without a real break. Facts only; the doctor decides what is too much. */
const WorkloadCard = () => {
  const { state } = useAppState();
  const weekly = useWeeklyShifts();
  const now = useNow();
  const { hours, longest } = workload(entriesFrom(new Date(now), 7, weekly, state.schedule));
  if (!longest) return null;
  const isLong = longest.hours >= LONG_STRETCH_HOURS;

  return (
    <section className={`card workload${isLong ? ' is-long' : ''}`} aria-label="Next 7 days">
      <h2>Next 7 days</h2>
      <dl>
        <div><dt>Hours booked</dt><dd>{Math.round(hours)}</dd></div>
        <div><dt>Longest stretch</dt><dd>{Math.round(longest.hours)} h</dd></div>
      </dl>
      <p>
        {at(longest.from)} to {at(longest.to)}, with no {REST_HOURS}-hour break
        {isLong ? '. Think about moving or handing over one of these.' : '.'}
      </p>
    </section>
  );
};

export default WorkloadCard;
