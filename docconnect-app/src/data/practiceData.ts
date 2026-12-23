import type { CareerAvailability, Chamber, ConsultationFee, LocumPreferences, PracticeStatus, QueueBroadcast } from '../types/ecosystem';
import { addDays, toDateKey, type ShiftKind, type WeeklyShift } from '../lib/schedule';
import type { PayRecord } from '../lib/pay';
import type { Renewal } from '../lib/renewals';

/** Practice details the signed-in doctor publishes to patients, plus the
 *  hospital duty roster. Demo content, same rules as doctorData. */

const chamberSlot = (chamberId: string, weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6, startTime: string, endTime: string) => ({
  slotId: `${chamberId}-${weekday}`, chamberId, weekday, startTime, endTime, capacity: 24,
});

export const MY_CHAMBERS: Chamber[] = [
  {
    chamberId: 'ch-dhanmondi', name: 'Dhanmondi Medicine Chamber',
    address: 'House 14, Road 4, Dhanmondi', city: 'Dhaka',
    slots: [
      chamberSlot('ch-dhanmondi', 6, '17:00', '20:00'),
      chamberSlot('ch-dhanmondi', 1, '17:00', '20:00'),
      chamberSlot('ch-dhanmondi', 3, '17:00', '20:00'),
    ],
  },
  {
    chamberId: 'ch-uttara', name: 'Uttara Diabetes Clinic',
    address: 'Sector 7, Uttara', city: 'Dhaka',
    slots: [chamberSlot('ch-uttara', 5, '10:00', '13:00')],
  },
];

export const MY_FEE: ConsultationFee = { amount: 1000, currency: 'BDT' };
export const MY_AVERAGE_WAIT_MINUTES = 25;
export const MY_LOCUM_PREFERENCES = { cities: ['Dhaka'], minimumNoticeHours: 12 } satisfies Omit<LocumPreferences, 'isOpenToLocum'>;

const DUTY: WeeklyShift[] = ([0, 1, 2, 3, 4] as const).map((weekday) => ({
  id: `duty-${weekday}`, kind: 'DUTY', title: 'Medicine ward and OPD', place: 'Nodi General Hospital',
  weekday, start: '09:00', end: '15:00',
}));

const CHAMBER_SHIFTS: WeeklyShift[] = MY_CHAMBERS.flatMap((c) =>
  c.slots.map((s) => ({
    id: s.slotId, kind: 'CHAMBER' as const, title: c.name, place: c.address,
    weekday: s.weekday, start: s.startTime, end: s.endTime,
  }))
);

/** Everything that repeats weekly: hospital duty and published chamber hours. */
export const MY_WEEKLY_SHIFTS = [...DUTY, ...CHAMBER_SHIFTS];

const fromToday = (days: number) => toDateKey(addDays(new Date(), days));

export const MY_RENEWALS: Renewal[] = [
  { id: 'bmdc', name: 'BMDC registration', expires: fromToday(47) },
  { id: 'acls', name: 'ACLS certificate', expires: fromToday(430) },
];

export const MY_PAY: PayRecord[] = [
  { id: 'pay-1', title: 'Medical Officer (Night)', place: 'Jonaki City Hospital', date: fromToday(-26), start: '20:00', end: '08:00', amount: 6000, due: fromToday(-12), paidOn: '' },
  { id: 'pay-2', title: 'Medical Officer', place: 'Nodi General Hospital', date: fromToday(-6), start: '09:00', end: '17:00', amount: 4500, due: fromToday(8), paidOn: '' },
  { id: 'pay-3', title: 'ICU cover', place: 'Shimul Medical College Hospital', date: fromToday(-40), start: '08:00', end: '20:00', amount: 7200, due: fromToday(-26), paidOn: fromToday(-28) },
];

export const PRACTICE_STATUS: Record<PracticeStatus, { label: string; note: string; tone: string }> = {
  ACCEPTING_BOOKINGS: { label: 'Accepting Chamber Bookings', note: 'Patients can book your open chamber slots.', tone: 'success' },
  TELECONSULT_LIVE: { label: 'Teleconsult Live', note: 'Patients can start an online consultation now.', tone: 'info' },
  RUNNING_LATE: { label: 'Running Late', note: 'Booked patients see your delay in their queue.', tone: 'warning' },
  ON_LEAVE: { label: 'On Leave', note: 'New bookings are paused until you change this.', tone: 'muted' },
};

export const CAREER_LABEL: Record<CareerAvailability, string> = {
  OPEN_TO_OPPORTUNITIES: 'Open to opportunities',
  OPEN_TO_LOCUM: 'Open to locum or part-time work',
  CURRENTLY_EMPLOYED: 'Currently employed',
  NOT_SPECIFIED: 'Not specified',
};

/** The queue in one line, worded the same for the doctor and for patients. */
export const queueHeadline = (q: Pick<QueueBroadcast, 'status' | 'delayMinutes'>) => {
  switch (q.status) {
    case 'DELAYED': return `Running ${q.delayMinutes} minutes late`;
    case 'PAUSED': return 'Queue paused';
    case 'ENDED': return 'No queue: on leave';
    default: return 'Queue is on time';
  }
};

export const SHIFT_KIND: Record<ShiftKind, { label: string; tone: 'info' | 'warning' | 'success' }> = {
  DUTY: { label: 'Hospital duty', tone: 'info' },
  LOCUM: { label: 'Locum shift', tone: 'warning' },
  CHAMBER: { label: 'Chamber', tone: 'success' },
};
