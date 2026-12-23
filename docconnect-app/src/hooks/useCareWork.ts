import { useMemo } from 'react';
import { useCare } from '../context/careContext';
import { dhakaDate, mainChamber } from '../lib/careSlots';
import { useNow } from './useNow';

/** What is waiting for the signed-in doctor on the care side. With a chamber
 *  named, the queue is that one; otherwise the chamber that is busiest today. */
export const useCareWork = (pickedChamber = '') => {
  const { view } = useCare();
  const now = useNow();
  return useMemo(() => {
    const mine = view.visits.filter((v) => v.doctorId === view.me.id);
    const live = mine.filter((v) => v.status === 'booked' || v.status === 'serving');
    const today = dhakaDate(now);
    const soonest = [...live].filter((v) => v.date >= today).sort((a, b) => a.date.localeCompare(b.date) || a.serial - b.serial)[0];
    const chamberId = pickedChamber || live.find((v) => v.status === 'serving')?.chamberId || soonest?.chamberId || mainChamber(view.me.id);
    const here = live.filter((v) => v.chamberId === chamberId);
    // Someone already inside decides which day is running.
    const date = here.find((v) => v.status === 'serving')?.date ?? here.map((v) => v.date).filter((d) => d >= today).sort()[0];
    const queue = here.filter((v) => v.date === date).sort((a, b) => a.serial - b.serial);
    return {
      chamberId, date, queue, mine,
      inside: queue.find((v) => v.status === 'serving'),
      waiting: queue.filter((v) => v.status === 'booked'),
      later: here.filter((v) => date && v.date > date).length,
      newReports: view.labs.filter((l) => l.doctorId === view.me.id && l.status === 'ready' && !l.seen).length,
      received: view.referrals.filter((r) => r.toId === view.me.id),
      sent: view.referrals.filter((r) => r.fromId === view.me.id),
      newReferrals: view.referrals.filter((r) => r.toId === view.me.id && r.steps.length === 1).length,
      openAlert: view.alerts.find((a) => a.status !== 'closed'),
    };
  }, [view, now, pickedChamber]);
};
