import { useMemo } from 'react';
import { useCare } from '../context/careContext';
import { dhakaDate } from '../lib/careSlots';
import { dosesOn } from '../lib/medicine';
import { useNow } from './useNow';

/** Today's medicine list, worked out from the prescriptions each time. */
export const useMedicine = () => {
  const { view } = useCare();
  const now = useNow();
  return useMemo(() => {
    const today = dhakaDate(now);
    const doses = view.me.role === 'patient' ? dosesOn(view.rxs, today, view.times, view.doses, now, view.doseShifts) : [];
    return { today, now, doses, taken: doses.filter((d) => d.state === 'taken').length, next: doses.find((d) => d.state === 'due') ?? doses.find((d) => d.state === 'later') };
  }, [view.me.role, view.rxs, view.times, view.doses, view.doseShifts, now]);
};
