import { CalendarCheck, CalendarX, Hourglass } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useWeeklyShifts } from '../../hooks/useWeeklyShifts';
import { findConflicts, type ScheduleEntry } from '../../lib/schedule';
import { LONG_STRETCH_HOURS, stretchWith, type Slot } from '../../lib/workload';

/** Answers "can I take this?" on the card, before the doctor taps anything. */
const ShiftFit = ({ shift, heldId }: { shift: Slot; heldId: string }) => {
  const { state } = useAppState();
  const weekly = useWeeklyShifts();
  const others: ScheduleEntry[] = state.schedule.filter((e) => e.id !== heldId);
  const clash = findConflicts(shift, weekly, others)[0];
  if (clash) return <span className="fit tone-danger"><CalendarX size={14} aria-hidden="true" /> Clashes with {clash.title}</span>;

  const hours = Math.round(stretchWith(shift, weekly, others));
  if (hours >= LONG_STRETCH_HOURS) {
    return <span className="fit tone-warning"><Hourglass size={14} aria-hidden="true" /> Free, but makes a {hours}-hour stretch</span>;
  }
  return <span className="fit tone-success"><CalendarCheck size={14} aria-hidden="true" /> Fits your schedule</span>;
};

export default ShiftFit;
