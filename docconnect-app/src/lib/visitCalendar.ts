import type { CareDoctor } from '../data/careData';
import type { Visit } from './careTypes';
import { slotTime } from './careSlots';
import { downloadText } from './download';
import { icsText } from './renewals';

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');

/** A calendar entry that reminds two hours ahead, even with this app closed. */
export const downloadVisit = (v: Visit, d: CareDoctor, place = d.chamber[0]) => {
  const start = slotTime(v.date, v.time);
  downloadText(`visit-${v.date}.ics`, [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DocConnect//Visits//EN', 'BEGIN:VEVENT', `UID:${v.id}@docconnect`,
    `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(start + d.step * 60_000)}`,
    `SUMMARY:${icsText(`${d.name[0]}, serial ${v.serial}`)}`, `LOCATION:${icsText(v.mode === 'video' ? 'Video visit' : place)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Doctor visit in 2 hours', 'TRIGGER:-PT2H', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n'), 'text/calendar');
};
