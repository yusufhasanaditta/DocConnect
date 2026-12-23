import { CARE_DOCTORS, DEMO_IDS, careDoctor } from '../data/careData.ts';
import { DEMO_DOCTOR_IDS, DEMO_HOSPITAL_IDS } from './careEngine.ts';
import { dhakaDate, plusDays, slotTime, slotsOn } from './careSlots.ts';
import type { Beds, CareState, DoctorStatus, Presence, Referral, ReferralStep, Review, Visit } from './careTypes.ts';

/** Invented starting data, and the small changes that keep a demo moving.
 *  A real deployment uses neither. */

const HOUR = 3_600_000;
const STARTING: DoctorStatus[] = ['now', 'chamber', 'now', 'now', 'chamber', 'now', 'chamber', 'leave', 'now', 'chamber', 'off', 'now'];

const presence = (status: DoctorStatus, i: number, today: string): Presence => ({
  status, serving: status === 'chamber' ? 3 + (i % 5) : 0, waiting: status === 'chamber' ? 2 + (i % 4) : 0,
  delay: i % 6 === 1 ? 15 : 0, video: Boolean(CARE_DOCTORS[i].videoFee) && status === 'now', session: today,
});

const BEDS: Record<string, Omit<Beds, 'updatedAt'>> = {
  greenlife: { icuFree: 3, icuTotal: 24, wardFree: 41, wardTotal: 500, ambulances: 4, emergency: 'open' },
  popular: { icuFree: 0, icuTotal: 30, wardFree: 12, wardTotal: 620, ambulances: 2, emergency: 'busy' },
  surma: { icuFree: 6, icuTotal: 18, wardFree: 22, wardTotal: 140, ambulances: 3, emergency: 'open' },
  korobi: { icuFree: 2, icuTotal: 12, wardFree: 19, wardTotal: 180, ambulances: 2, emergency: 'open' },
  tetulia: { icuFree: 1, icuTotal: 16, wardFree: 8, wardTotal: 150, ambulances: 5, emergency: 'busy' },
  kashful: { icuFree: 4, icuTotal: 14, wardFree: 33, wardTotal: 220, ambulances: 2, emergency: 'open' },
  buriganga: { icuFree: 0, icuTotal: 6, wardFree: 0, wardTotal: 120, ambulances: 1, emergency: 'full' },
};

/** The demo doctor's next chamber day, with a queue already waiting. */
const seedVisits = (now: number): Visit[] => {
  const doctor = careDoctor(DEMO_IDS.doctor)!;
  const today = dhakaDate(now);
  const date = Array.from({ length: 7 }, (_, i) => plusDays(today, i))
    .find((d) => slotsOn(doctor, d).length && slotTime(d, doctor.start) > now)!;
  return ['Patient A', 'Patient B', 'Patient C', 'Patient D'].map((patientName, i) => ({
    id: `seed-v${i}`, doctorId: doctor.id, patientId: `seed-p${i}`, patientName, mode: i === 2 ? 'video' : 'chamber',
    date, time: slotsOn(doctor, date)[i], serial: i + 1, fee: i === 2 ? doctor.videoFee! : doctor.fee, status: 'booked', createdAt: now - (i + 2) * HOUR,
  }));
};

const referral = (id: string, code: string, fromId: string, toId: string, urgency: Referral['urgency'], note: string, steps: ReferralStep[], now: number, reply = ''): Referral => ({
  id, code, fromId, toId, urgency, note, reply, patientId: '', steps: steps.map((step, i) => ({ step, at: now - (steps.length - i) * 9 * HOUR })),
});

const seedReferrals = (now: number): Referral[] => [
  referral('seed-r1', 'DC-K7M2QX', 'habib', DEMO_IDS.doctor, 'URGENT', 'Adult, six weeks of tiredness and thirst. Random glucose 17. Please start treatment and arrange follow-up.', ['sent'], now),
  referral('seed-r2', 'DC-H4TR9W', DEMO_IDS.doctor, 'tania', 'URGENT', 'Middle-aged adult with chest tightness on climbing stairs. Resting ECG normal. Please assess for ischaemia.', ['sent', 'accepted'], now),
  referral('seed-r3', 'DC-P3VN6C', DEMO_IDS.doctor, 'zahid', 'ROUTINE', 'Cough for two months, no weight loss. Chest X-ray clear. Please do spirometry.', ['sent', 'accepted', 'booked', 'seen', 'replied'], now, 'Spirometry shows mild asthma. Started a low-dose inhaler. Back to you for review in six weeks.'),
];

const REVIEWS: [string, number, string][] = [
  ['farhana', 5, 'Listened to everything and wrote the plan down for me.'],
  ['farhana', 5, 'The live queue meant I waited ten minutes, not two hours.'],
  ['tania', 5, 'Did the ECG on the spot and explained each line.'],
  ['nusrat', 5, 'Very patient with a crying toddler.'],
  ['habib', 4, 'Careful doctor. The waiting room gets full.'],
  ['shirin', 5, 'Kind and clear all through my pregnancy.'],
  ['kamal', 4, 'Found the cause of my headaches in one visit.'],
  ['lubna', 5, 'Never felt rushed.'],
];
const seedReviews = (now: number): Review[] => REVIEWS.map(([doctorId, stars, text], i) => ({
  id: `seed-w${i}`, doctorId, patientId: `seed-p${i}`, visitId: '', stars, text, at: now - (i * 3 + 2) * 24 * HOUR,
}));

export const seedState = (now: number): CareState => {
  const today = dhakaDate(now);
  return {
    seededOn: today,
    presence: Object.fromEntries(CARE_DOCTORS.map((d, i) => [d.id, presence(STARTING[i % STARTING.length], i, today)])),
    beds: Object.fromEntries(Object.entries(BEDS).map(([id, b]) => [id, { ...b, updatedAt: now }])),
    visits: seedVisits(now), referrals: seedReferrals(now), messages: [], reviews: seedReviews(now), follows: [], alerts: [],
  };
};

/** Yesterday's sample queue is no use today. Swaps the samples, keeps the rest. */
export const freshen = (s: CareState, now: number): CareState => {
  if (s.seededOn === dhakaDate(now)) return s;
  const fresh = seedState(now);
  const own = <T extends { id: string }>(list: T[]) => list.filter((x) => !x.id.startsWith('seed-'));
  return {
    ...fresh, follows: s.follows, alerts: s.alerts.filter((a) => a.status !== 'closed'), messages: s.messages,
    visits: [...fresh.visits, ...own(s.visits)], reviews: [...own(s.reviews), ...fresh.reviews], referrals: [...own(s.referrals), ...fresh.referrals],
  };
};

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const step = (value: number, max: number) => Math.min(max, Math.max(0, value + pick([-1, 1])));
const REPLY_AFTER = 4_000;

/** One small change to the people and hospitals nobody is signed in as. */
export const demoTick = (s: CareState, now: number, id: () => string): CareState => {
  const doctorId = pick(DEMO_DOCTOR_IDS);
  const p = s.presence[doctorId];
  const moved: Presence = p.status === 'chamber'
    ? { ...p, serving: p.serving + 1, waiting: Math.max(0, p.waiting - pick([0, 1])), status: p.waiting ? 'chamber' : 'now', video: !p.waiting && Boolean(careDoctor(doctorId)?.videoFee) }
    : p.status === 'now' && Math.random() < 0.4 ? { ...p, status: 'chamber', serving: 1, waiting: pick([1, 2, 3]), video: false } : p;
  const hospitalId = pick(DEMO_HOSPITAL_IDS);
  const b = s.beds[hospitalId];
  const icuFree = step(b.icuFree, b.icuTotal);

  // Messages and referrals to an unattended account get an honest answer.
  const last = new Map(s.messages.map((m) => [`${m.doctorId}|${m.patientId}`, m]));
  const replies = [...last.values()]
    .filter((m) => m.from === 'patient' && m.doctorId !== DEMO_IDS.doctor && now - m.at > REPLY_AFTER)
    .map((m) => ({ ...m, id: id(), from: 'doctor' as const, at: now, text: 'This is a sample account, so nobody is reading here. Message Dr. Farhana Islam and open the doctor app in another tab to see a real conversation.' }));

  return {
    ...s,
    presence: { ...s.presence, [doctorId]: moved },
    beds: { ...s.beds, [hospitalId]: { ...b, icuFree, wardFree: step(b.wardFree, b.wardTotal), emergency: b.emergency === 'full' ? 'full' : icuFree ? 'open' : 'busy', updatedAt: now } },
    messages: replies.length ? [...s.messages, ...replies] : s.messages,
    referrals: s.referrals.map((r) => (r.toId !== DEMO_IDS.doctor && r.steps.length === 1 && now - r.steps[0].at > REPLY_AFTER
      ? { ...r, steps: [...r.steps, { step: 'accepted', at: now }] } : r)),
  };
};
