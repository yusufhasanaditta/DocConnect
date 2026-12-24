import { drugOf, type Drug } from '../data/drugs.ts';
import { dhakaDate, plusDays, slotTime } from './careSlots.ts';
import type { DoseMark, DoseShift, DoseTimes, Rx, RxItem, Slot3 } from './clinicTypes.ts';

export const SLOTS: Slot3[] = ['morning', 'noon', 'night'];
export const DEFAULT_TIMES: DoseTimes = { morning: '08:00', noon: '14:00', night: '21:00' };
const BEFORE_FOOD_MIN = 30;
/** After this long without a tick, a dose counts as missed. */
const LATE_MS = 2 * 3_600_000;

export interface Dose {
  key: string;
  rx: Rx;
  item: RxItem;
  slot: Slot3;
  amount: number;
  time: string;
  at: number;
  state: 'taken' | 'skipped' | 'missed' | 'due' | 'later';
}
const earlier = (hhmm: string, min: number) => {
  const m = (Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3)) - min + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
export const doseKey = (rxId: string, index: number, date: string, slot: Slot3) => `${rxId}|${index}|${date}|${slot}`;

/** Which line of which prescription, at which time of day: what a person moves
 *  when one medicine suits them an hour later than the rest. */
export const lineKey = (rxId: string, index: number, slot: Slot3) => `${rxId}|${index}|${slot}`;

/** The timetable a prescription makes for one day. A dose that was already
 *  past when the doctor wrote it starts from the next one. */
export const dosesOn = (rxs: Rx[], date: string, times: DoseTimes, marks: DoseMark[], now: number, shifts: DoseShift[] = []): Dose[] => {
  const moved = new Map(shifts.map((s) => [s.line, s.time]));
  const marked = new Map(marks.map((m) => [m.key, m.status]));
  const out: Dose[] = [];
  for (const rx of rxs) rx.items.forEach((item, index) => {
    const start = dhakaDate(rx.at);
    if (date < start || date >= plusDays(start, item.days)) return;
    SLOTS.forEach((slot, i) => {
      const amount = item.dose[i];
      if (!amount) return;
      const time = moved.get(lineKey(rx.id, index, slot)) ?? (item.food === 'before' ? earlier(times[slot], BEFORE_FOOD_MIN) : times[slot]);
      const at = slotTime(date, time);
      if (at < rx.at) return;
      const key = doseKey(rx.id, index, date, slot);
      const state = marked.get(key) ?? (now > at + LATE_MS ? 'missed' : now >= at - BEFORE_FOOD_MIN * 60_000 ? 'due' : 'later');
      out.push({ key, rx, item, slot, amount, time, at, state });
    });
  });
  return out.sort((a, b) => a.at - b.at || a.key.localeCompare(b.key));
};

export const activeItems = (rxs: Rx[], today: string) =>
  rxs.flatMap((rx) => rx.items.map((item) => ({ rx, item, last: plusDays(dhakaDate(rx.at), item.days - 1) }))).filter((x) => x.last >= today);

/** The medicine on a prescription line, as it was when it was written. */
export const itemDrug = (item: { drugId: string; med?: Drug }) => item.med ?? drugOf(item.drugId);

/** Packs to hand over: counted pieces, or one bottle or inhaler. */
export const quantityOf = (item: RxItem) => {
  const form = itemDrug(item)?.form;
  return form && form !== 'tablet' && form !== 'capsule' && form !== 'sachet' ? 1 : Math.ceil(item.dose.reduce((a, b) => a + b, 0) * item.days);
};
export const doseText = (dose: RxItem['dose']) => dose.map((n) => (n === 0.5 ? '½' : String(n))).join('+');
