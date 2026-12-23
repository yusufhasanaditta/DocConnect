import type { CareDoctor } from '../data/careData.ts';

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

/** Every slot of a doctor's day, whether free or not. */
export const slotsOn = (d: CareDoctor, date: string): string[] => {
  if (!d.days.includes(weekdayOf(date))) return [];
  const from = minutes(d.start);
  const count = Math.floor((minutes(d.end) - from) / d.step);
  return Array.from({ length: count }, (_, i) => clock(from + i * d.step));
};

export const slotKey = (doctorId: string, date: string, time: string) => `${doctorId}|${date}|${time}`;

export const freeSlots = (d: CareDoctor, date: string, taken: Set<string>, now: number) =>
  slotsOn(d, date).filter((t) => slotTime(date, t) > now && !taken.has(slotKey(d.id, date, t)));

/** The next free slot inside the booking window. */
export const nextFree = (d: CareDoctor, taken: Set<string>, now: number) => {
  const today = dhakaDate(now);
  for (let i = 0; i < BOOKING_DAYS; i++) {
    const date = plusDays(today, i);
    const time = freeSlots(d, date, taken, now)[0];
    if (time) return { date, time };
  }
  return undefined;
};
