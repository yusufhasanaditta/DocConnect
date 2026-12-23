import { useMemo } from 'react';
import { useCare } from '../context/careContext';
import { dhakaDate } from '../lib/careSlots';
import { useNow } from './useNow';

/** What is waiting for the signed-in doctor on the care side. */
export const useCareWork = () => {
  const { view } = useCare();
  const now = useNow();
  return useMemo(() => {
    const live = view.visits.filter((v) => v.status === 'booked' || v.status === 'serving');
    const today = dhakaDate(now);
    // Someone already inside decides which day is running.
    const date = live.find((v) => v.status === 'serving')?.date
      ?? live.map((v) => v.date).filter((d) => d >= today).sort()[0];
    const queue = live.filter((v) => v.date === date).sort((a, b) => a.serial - b.serial);
    return {
      date, queue,
      inside: queue.find((v) => v.status === 'serving'),
      waiting: queue.filter((v) => v.status === 'booked'),
      later: live.filter((v) => date && v.date > date).length,
      received: view.referrals.filter((r) => r.toId === view.me.id),
      sent: view.referrals.filter((r) => r.fromId === view.me.id),
      newReferrals: view.referrals.filter((r) => r.toId === view.me.id && r.steps.length === 1).length,
      openAlert: view.alerts.find((a) => a.status !== 'closed'),
    };
  }, [view, now]);
};
