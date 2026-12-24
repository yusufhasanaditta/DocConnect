import type { JobPost, JobStage } from './clinicTypes.ts';
import { AREAS, type CareDoctor, type Pair } from '../data/careData.ts';
import type { DoctorStatus, EmergencyState, Presence, ReferralStep, SafetyAlert, Urgency, Visit, VisitStatus } from './careTypes.ts';
import { roadKm, travelMinutes, type Spot } from './geo.ts';
import { mainChamber, slotTime } from './careSlots.ts';

export const DOCTOR_STATUS: Record<DoctorStatus, { label: Pair; tone: string }> = {
  now: { label: ['Available now', 'এখন আছেন'], tone: 'now' },
  chamber: { label: ['In chamber', 'চেম্বারে'], tone: 'busy' },
  off: { label: ['Closed now', 'এখন বন্ধ'], tone: 'off' },
  leave: { label: ['On leave', 'ছুটিতে'], tone: 'off' },
};
export const EMERGENCY_STATUS: Record<EmergencyState, { label: Pair; tone: string }> = {
  open: { label: ['Taking patients', 'রোগী নিচ্ছে'], tone: 'now' },
  busy: { label: ['Busy', 'ব্যস্ত'], tone: 'busy' },
  full: { label: ['Full', 'পূর্ণ'], tone: 'full' },
};
export const VISIT_STATUS: Record<VisitStatus, { label: Pair; tone: string }> = {
  booked: { label: ['Booked', 'বুক করা'], tone: 'now' },
  serving: { label: ['Your turn', 'আপনার পালা'], tone: 'now' },
  done: { label: ['Seen', 'দেখা হয়েছে'], tone: 'off' },
  cancelled: { label: ['Cancelled', 'বাতিল'], tone: 'off' },
};
export const ALERT_STATUS: Record<SafetyAlert['status'], { label: Pair; tone: string }> = {
  open: { label: ['Waiting', 'অপেক্ষায়'], tone: 'full' }, coming: { label: ['Help coming', 'সাহায্য আসছে'], tone: 'busy' }, closed: { label: ['Closed', 'শেষ'], tone: 'off' },
};
export const URGENCY = {
  ROUTINE: { label: ['Routine', 'সাধারণ'], tone: 'muted' }, URGENT: { label: ['Urgent', 'জরুরি'], tone: 'warning' }, EMERGENCY: { label: ['Emergency', 'অতি জরুরি'], tone: 'danger' },
} as const satisfies Record<Urgency, { label: Pair; tone: string }>;
export const REFERRAL_STEP: Record<ReferralStep, Pair> = {
  sent: ['Sent', 'পাঠানো হয়েছে'], accepted: ['Accepted', 'গৃহীত'], booked: ['Visit booked', 'ভিজিট বুক হয়েছে'],
  seen: ['Seen', 'দেখা হয়েছে'], replied: ['Reply received', 'উত্তর এসেছে'], declined: ['Declined', 'ফেরত'],
};

const RANK: Record<DoctorStatus, number> = { now: 0, chamber: 1, off: 2, leave: 3 };
export const byAvailability = (presence: Record<string, Presence>, here: Spot) => (a: CareDoctor, b: CareDoctor) =>
  RANK[presence[a.id].status] - RANK[presence[b.id].status] || roadKm(here, a) - roadKm(here, b);

const MINUTE = 60_000;
const EARLY_MIN = 10;

/** Where a booked visit stands, the way a ride app tracks a car. `queue` holds
 *  the serials still to be seen in the same chamber that day, in the order the
 *  desk will call them, so an urgent patient moved up counts. */
export const trackVisit = (visit: Visit, chamber: Spot & { step: number }, p: Presence, queue: number[], here: Spot, now: number) => {
  const running = p.session === visit.date && (p.chamberId || mainChamber(visit.doctorId)) === visit.chamberId && p.status === 'chamber' && p.serving > 0;
  const place = queue.indexOf(visit.serial);
  const ahead = visit.status === 'serving' ? 0 : place >= 0 ? place : queue.filter((n) => n < visit.serial && (!running || n >= p.serving)).length;
  const slot = slotTime(visit.date, visit.time) + p.delay * MINUTE;
  const expected = visit.walkIn || (running && slot - now < 6 * 60 * MINUTE) ? Math.max(slot, now + ahead * chamber.step * MINUTE) : slot;
  const travel = visit.mode === 'video' ? 0 : travelMinutes(roadKm(here, chamber));
  return { running, ahead, expected, travel, leaveAt: expected - (travel + EARLY_MIN) * MINUTE };
};

export const areaName = (d: { area: keyof typeof AREAS }): Pair => AREAS[d.area].name;
export const JOB_STAGE: Record<JobStage, { label: Pair; tone: string }> = {
  Applied: { label: ['Applied', 'আবেদন করা'], tone: 'info' },
  Shortlisted: { label: ['Shortlisted', 'বাছাই তালিকায়'], tone: 'warning' },
  Interview: { label: ['Interview', 'সাক্ষাৎকার'], tone: 'accent' },
  Offered: { label: ['Offered', 'প্রস্তাব দেওয়া'], tone: 'info' },
  Hired: { label: ['Hired', 'নিয়োগ হয়েছে'], tone: 'success' },
  Rejected: { label: ['Not selected', 'নির্বাচিত নন'], tone: 'danger' },
  Withdrawn: { label: ['Withdrawn', 'তুলে নেওয়া'], tone: 'muted' },
};
export const JOB_TYPE: Record<JobPost['type'], Pair> = { 'Full-time': ['Full-time', 'পূর্ণকালীন'], 'Part-time': ['Part-time', 'খণ্ডকালীন'], Locum: ['Locum', 'লোকাম'] };
export const JOB_STATE: Record<JobPost['state'], { label: Pair; tone: string }> = {
  Active: { label: ['Open', 'খোলা'], tone: 'success' }, Draft: { label: ['Draft', 'খসড়া'], tone: 'muted' }, Closed: { label: ['Closed', 'বন্ধ'], tone: 'danger' },
};
