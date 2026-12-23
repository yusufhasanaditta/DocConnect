import { addDays, daysBetween, fromDateKey, toDateKey } from './schedule';

/** Anything on a doctor's record that runs out. */
export interface Renewal {
  id: string;
  name: string;
  /** YYYY-MM-DD, copied by the doctor from the document itself. */
  expires: string;
  /** A scan the doctor keeps with it. */
  fileId?: string;
}

export const REMIND_DAYS = 90;

export type RenewalStatus = 'expired' | 'soon' | 'valid';

export const daysLeft = (r: Renewal, today = toDateKey(new Date())) => daysBetween(today, r.expires);

export const renewalStatus = (r: Renewal, today?: string): RenewalStatus => {
  const left = daysLeft(r, today);
  if (left < 0) return 'expired';
  return left <= REMIND_DAYS ? 'soon' : 'valid';
};

export const leftLabel = (r: Renewal) => {
  const left = daysLeft(r);
  if (left < 0) return `Expired ${-left} ${left === -1 ? 'day' : 'days'} ago`;
  if (left === 0) return 'Expires today';
  return left > REMIND_DAYS ? `${Math.round(left / 30)} months left` : `${left} ${left === 1 ? 'day' : 'days'} left`;
};

const icsDate = (key: string) => key.replaceAll('-', '');
export const icsText = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** An all-day calendar event with alerts 90, 30 and 7 days ahead, so the
 *  reminder still arrives if this app is never opened again. */
export const renewalIcs = (r: Renewal) => [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DocConnect//Renewals//EN', 'BEGIN:VEVENT',
  `UID:${r.id}@docconnect`,
  `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
  `DTSTART;VALUE=DATE:${icsDate(r.expires)}`,
  `DTEND;VALUE=DATE:${icsDate(toDateKey(addDays(fromDateKey(r.expires), 1)))}`,
  `SUMMARY:${icsText(`${r.name} expires`)}`,
  ...[90, 30, 7].flatMap((d) => [
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(`${r.name} expires in ${d} days`)}`, `TRIGGER:-P${d}D`, 'END:VALARM',
  ]),
  'END:VEVENT', 'END:VCALENDAR', '',
].join('\r\n');
