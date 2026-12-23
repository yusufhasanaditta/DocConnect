import { useMemo } from 'react';
import { useCare } from '../context/careContext';
import { DUTY } from '../data/practiceData';
import type { WeeklyShift } from '../lib/schedule';

/** Hospital duty plus the chambers patients can really book, so a change in
 *  chamber hours moves the calendar too. */
export const useWeeklyShifts = (): WeeklyShift[] => {
  const { view } = useCare();
  return useMemo(() => [
    ...DUTY,
    ...view.chambers.filter((c) => c.doctorId === view.me.id && c.open).flatMap((c) => c.days.map((d) => ({
      id: `${c.id}-${d}`, kind: 'CHAMBER' as const, title: c.name, place: c.orgId ? 'Chamber' : 'Own chamber', weekday: d as WeeklyShift['weekday'], start: c.start, end: c.end,
    }))),
  ], [view.chambers, view.me.id]);
};
