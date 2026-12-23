import { bounds, occurrencesOn, toDateKey, addDays, type ScheduleEntry, type WeeklyShift } from './schedule';

const HOUR_MS = 3_600_000;
/** A gap shorter than this does not count as a proper break. */
export const REST_HOURS = 8;
/** A stretch this long is worth a warning before taking on more. */
export const LONG_STRETCH_HOURS = 16;

export type Slot = Pick<ScheduleEntry, 'date' | 'start' | 'end'>;

export const hoursOf = (e: Slot) => {
  const { from, to } = bounds(e);
  return (to - from) / HOUR_MS;
};

export interface Stretch {
  from: number;
  to: number;
  hours: number;
}

/** Joins shifts that have no proper break between them, so a day shift, an
 *  evening chamber and a night on call read as the one long stretch they are. */
export const stretchesOf = (entries: Slot[]): Stretch[] => {
  const sorted = entries.map(bounds).sort((a, b) => a.from - b.from);
  const joined: { from: number; to: number }[] = [];
  for (const s of sorted) {
    const last = joined.at(-1);
    if (last && s.from - last.to < REST_HOURS * HOUR_MS) last.to = Math.max(last.to, s.to);
    else joined.push({ ...s });
  }
  return joined.map((s) => ({ ...s, hours: (s.to - s.from) / HOUR_MS }));
};

export const entriesFrom = (start: Date, days: number, weekly: WeeklyShift[], entries: ScheduleEntry[]) =>
  Array.from({ length: days }, (_, i) => occurrencesOn(toDateKey(addDays(start, i)), weekly, entries)).flat();

/** Booked hours and the longest stretch without a proper break. */
export const workload = (entries: Slot[]) => ({
  hours: entries.reduce((n, e) => n + hoursOf(e), 0),
  longest: stretchesOf(entries).reduce<Stretch | null>((max, s) => (!max || s.hours > max.hours ? s : max), null),
});

/** The stretch a new shift would end up inside, counting what is around it. */
export const stretchWith = (candidate: Slot, weekly: WeeklyShift[], entries: ScheduleEntry[]) => {
  const { from } = bounds(candidate);
  const around = entriesFrom(addDays(new Date(from), -2), 5, weekly, entries);
  return stretchesOf([...around, candidate]).find((s) => s.from <= from && from < s.to)?.hours ?? hoursOf(candidate);
};
