import { useAppState } from '../context/AppStateContext';
import { taka } from '../lib/money';
import { daysLate, lateLabel, payStatus, totalOf } from '../lib/pay';
import { daysLeft, leftLabel, renewalStatus } from '../lib/renewals';
import { bounds } from '../lib/schedule';
import { LONG_STRETCH_HOURS, entriesFrom, workload } from '../lib/workload';
import { useNow } from './useNow';
import { useWeeklyShifts } from './useWeeklyShifts';

export interface BriefItem {
  id: string;
  tone: 'danger' | 'warning' | 'info';
  title: string;
  note: string;
  to: string;
}

const HOUR_MS = 3_600_000;

const untilLabel = (ms: number) => {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.round(minutes / 60);
  return hours < 36 ? `in ${hours} ${hours === 1 ? 'hour' : 'hours'}` : `in ${Math.round(hours / 24)} days`;
};

/** What the doctor should know before anything else: where they must be next,
 *  and only the things that cost them something if they are missed. */
export const useBrief = () => {
  const { state } = useAppState();
  const now = useNow();
  const weekly = useWeeklyShifts();
  const upcoming = entriesFrom(new Date(now), 7, weekly, state.schedule);
  const shift = entriesFrom(new Date(now - 24 * HOUR_MS), 9, weekly, state.schedule)
    .find((e) => bounds(e).to > now);
  const isOn = shift ? bounds(shift).from <= now : false;

  const items: BriefItem[] = [];
  state.renewals
    .filter((r) => r.expires && renewalStatus(r) !== 'valid')
    .sort((a, b) => a.expires.localeCompare(b.expires))
    .forEach((r) => items.push({
      id: r.id, tone: daysLeft(r) < 0 ? 'danger' : 'warning', title: r.name, note: leftLabel(r), to: '/app/renewals',
    }));

  const late = state.pay.filter((r) => payStatus(r) === 'late');
  if (late.length) {
    const worst = Math.max(...late.map((r) => daysLate(r)));
    items.push({
      id: 'pay', tone: 'danger', title: `${taka(totalOf(late))} is overdue`,
      note: `${late.length} ${late.length === 1 ? 'shift' : 'shifts'}, up to ${lateLabel(worst)}`, to: '/app/pay',
    });
  }

  const { longest } = workload(upcoming);
  if (longest && longest.hours >= LONG_STRETCH_HOURS) {
    items.push({
      id: 'rest', tone: 'warning', title: `${Math.round(longest.hours)} hours without a proper break`,
      note: new Date(longest.from).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }), to: '/app/schedule',
    });
  }

  return {
    items,
    next: shift
      ? { shift, isOn, when: isOn ? `ends ${untilLabel(bounds(shift).to - now)}` : untilLabel(bounds(shift).from - now) }
      : null,
  };
};
