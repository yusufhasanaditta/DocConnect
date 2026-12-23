/** When someone sits. Doctors and each of their chambers both have these. */
export interface Hours { days: number[]; start: string; end: string; step: number; leave?: string[]; open?: boolean; limit?: number; extra?: Record<string, number> }
/** A chamber knows its doctor by doctorId, a doctor by id. */
export type Sitting = Hours & { id: string; doctorId?: string };

/** Dhaka has no daylight saving, so a clinic time is always UTC+6 whatever
 *  zone the phone or the server is set to. */
const DHAKA_OFFSET_MS = 6 * 3_600_000;
const DAY_MS = 86_400_000;

export const dhakaDate = (now: number) => new Date(now + DHAKA_OFFSET_MS).toISOString().slice(0, 10);
export const slotTime = (date: string, time: string) => new Date(`${date}T${time}:00+06:00`).getTime();
export const plusDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
export const weekdayOf = (date: string) => new Date(`${date}T00:00Z`).getUTCDay();

const minutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export const BOOKING_DAYS = 14;

/** When the doctor leaves that day, with any time added to it. */
export const closingOn = (d: Hours, date: string) => clock(Math.min(23 * 60 + 59, minutes(d.end) + (d.extra?.[date] ?? 0)));

/** Every slot of a doctor's day, whether free or not. */
export const slotsOn = (d: Hours, date: string): string[] => {
  if (d.open === false || d.leave?.includes(date) || !d.days.includes(weekdayOf(date))) return [];
  const from = minutes(d.start);
  const count = Math.floor((minutes(closingOn(d, date)) - from) / d.step);
  return Array.from({ length: count }, (_, i) => clock(from + i * d.step));
};

export const slotKey = (doctorId: string, date: string, time: string) => `${doctorId}|${date}|${time}`;

export const freeSlots = (d: Sitting, date: string, taken: Set<string>, now: number) => {
  const all = slotsOn(d, date);
  const isTaken = (t: string) => taken.has(slotKey(d.doctorId ?? d.id, date, t));
  if (d.limit && all.filter(isTaken).length >= d.limit) return [];
  return all.filter((t) => slotTime(date, t) > now && !isTaken(t));
};

/** The next free slot inside the booking window. */
export const nextFree = (d: Sitting, taken: Set<string>, now: number) => {
  const today = dhakaDate(now);
  for (let i = 0; i < BOOKING_DAYS; i++) {
    const date = plusDays(today, i);
    const time = freeSlots(d, date, taken, now)[0];
    if (time) return { date, time };
  }
  return undefined;
};

export const mainChamber = (doctorId: string) => `${doctorId}-main`;
export const queueKey = (v: { doctorId: string; date: string; chamberId?: string }) => `${v.doctorId}|${v.date}|${v.chamberId || mainChamber(v.doctorId)}`;
export const dhakaClock = (now: number) => new Date(now + DHAKA_OFFSET_MS).toISOString().slice(11, 16);
