import type { Weekday } from '../types/ecosystem';

export type ShiftKind = 'DUTY' | 'LOCUM' | 'CHAMBER';

/** A one-off booking on a specific date. */
export interface ScheduleEntry {
  id: string;
  kind: ShiftKind;
  title: string;
  place: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** HH:mm. An end at or before the start runs past midnight. */
  start: string;
  end: string;
}

/** A shift that repeats every week. */
export interface WeeklyShift extends Omit<ScheduleEntry, 'date'> {
  weekday: Weekday;
}

const DAY_MS = 86_400_000;

export const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const addDays = (d: Date, n: number) => {
  const next = new Date(d);
  next.setDate(next.getDate() + n);
  return next;
};

export const fromDateKey = (key: string) => new Date(`${key}T00:00`);

export const bounds = (e: Pick<ScheduleEntry, 'date' | 'start' | 'end'>) => {
  const from = new Date(`${e.date}T${e.start}`).getTime();
  let to = new Date(`${e.date}T${e.end}`).getTime();
  if (to <= from) to += DAY_MS;
  return { from, to };
};

/** Whole calendar days from one date to another; negative when it is past. */
export const daysBetween = (from: string, to: string) =>
  Math.round((fromDateKey(to).getTime() - fromDateKey(from).getTime()) / DAY_MS);

/** Back-to-back shifts do not overlap: 20:00 to 20:00 is a handover. */
export const overlaps = (
  a: Pick<ScheduleEntry, 'date' | 'start' | 'end'>,
  b: Pick<ScheduleEntry, 'date' | 'start' | 'end'>
) => {
  const x = bounds(a);
  const y = bounds(b);
  return x.from < y.to && y.from < x.to;
};

export const occurrencesOn = (date: string, weekly: WeeklyShift[], entries: ScheduleEntry[]): ScheduleEntry[] => {
  const weekday = fromDateKey(date).getDay();
  const repeating = weekly
    .filter((w) => w.weekday === weekday)
    .map((w) => ({ kind: w.kind, title: w.title, place: w.place, start: w.start, end: w.end, id: `${w.id}@${date}`, date }));
  return [...repeating, ...entries.filter((e) => e.date === date)].sort((a, b) => a.start.localeCompare(b.start));
};

/** Everything already booked that collides with the candidate. Looks one day
 *  either side so overnight shifts are caught from both ends. */
export const findConflicts = (
  candidate: Omit<ScheduleEntry, 'id' | 'kind' | 'title' | 'place'> & { id?: string },
  weekly: WeeklyShift[],
  entries: ScheduleEntry[]
) => {
  const day = fromDateKey(candidate.date);
  return [-1, 0, 1]
    .flatMap((n) => occurrencesOn(toDateKey(addDays(day, n)), weekly, entries))
    .filter((e) => e.id !== candidate.id && overlaps(candidate, e));
};

export const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export const formatDay = (key: string) => {
  const today = new Date();
  if (key === toDateKey(today)) return 'Today';
  if (key === toDateKey(addDays(today, 1))) return 'Tomorrow';
  return fromDateKey(key).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
};

/** "5 Mar 2026" */
export const formatDate = (key: string) =>
  fromDateKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** "Today, 8:00 PM to 8:00 AM". Overnight shifts say so. */
export const formatShift = (e: Pick<ScheduleEntry, 'date' | 'start' | 'end'>) =>
  `${formatDay(e.date)}, ${formatTime(e.start)} to ${formatTime(e.end)}${e.end <= e.start ? ' next day' : ''}`;

const monthLabel = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return y && m ? new Date(y, m - 1).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '';
};

/** "Jan 2022 – Present · 4 yrs 11 mos" for a YYYY-MM range. */
export const formatPeriod = (start: string, end: string) => {
  const from = monthLabel(start);
  if (!from) return '';
  const now = toDateKey(new Date()).slice(0, 7);
  const [y1, m1] = start.split('-').map(Number);
  const [y2, m2] = (end || now).split('-').map(Number);
  const months = Math.max(0, (y2 - y1) * 12 + m2 - m1 + 1);
  const [yrs, mos] = [Math.floor(months / 12), months % 12];
  const span = [yrs ? `${yrs} yr${yrs > 1 ? 's' : ''}` : '', mos ? `${mos} mo${mos > 1 ? 's' : ''}` : ''].filter(Boolean).join(' ');
  return `${from} – ${end ? monthLabel(end) : 'Present'} · ${span}`;
};
