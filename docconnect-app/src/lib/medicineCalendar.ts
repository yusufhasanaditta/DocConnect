import { drugName, drugOf } from '../data/drugs';
import { dhakaDate, plusDays, slotTime } from './careSlots';
import type { DoseShift, DoseTimes, Rx } from './clinicTypes';
import { downloadText } from './download';
import { SLOTS, dosesOn } from './medicine';
import { icsText } from './renewals';

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');

/** Daily alarms in the phone's own calendar, which ring with the app closed. */
export const downloadMedicineCalendar = (rx: Rx, times: DoseTimes, now: number, shifts: DoseShift[]) => {
  const today = dhakaDate(now);
  const start = dhakaDate(rx.at);
  const events = rx.items.flatMap((item, i) => SLOTS.flatMap((slot) => {
    const last = plusDays(start, item.days - 1);
    // Whole days only, so the first alarm is always one still to come.
    const from = [today, plusDays(today, 1)].find((d) => d <= last && dosesOn([rx], d, times, [], now, shifts).some((x) => x.item === item && x.slot === slot && x.at > now));
    const dose = from && dosesOn([rx], from, times, [], now, shifts).find((x) => x.item === item && x.slot === slot);
    const drug = drugOf(item.drugId);
    if (!dose || !drug) return [];
    const days = Math.round((slotTime(last, '00:00') - slotTime(from, '00:00')) / 86_400_000) + 1;
    return ['BEGIN:VEVENT', `UID:${rx.id}-${i}-${slot}@docconnect`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(dose.at)}`, `DTEND:${stamp(dose.at + 600_000)}`,
      `RRULE:FREQ=DAILY;COUNT=${days}`, `SUMMARY:${icsText(`${drugName(drug)}, ${dose.amount}`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Medicine time', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'];
  }));
  downloadText(`medicine-${rx.date}.ics`, ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DocConnect//Medicine//EN', ...events, 'END:VCALENDAR', ''].join('\r\n'), 'text/calendar');
};
