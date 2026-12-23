import { CARE_DOCTORS, CARE_HOSPITALS, DEMO_IDS, careDoctor, careHospital } from '../data/careData.ts';
import { findIdentifiers } from './anonymize.ts';
import { BOOKING_DAYS, dhakaDate, plusDays, slotKey, slotTime, slotsOn } from './careSlots.ts';
import type {
  Actor, CareAction, CareErrorCode, CareState, CareView, DoctorStatus, Referral, ReferralStep, Visit,
} from './careTypes.ts';

/** The rules of the care side, with no storage or network in them. The server
 *  runs them for everyone; without a server the browser runs the same code. */

export class CareError extends Error {
  code: CareErrorCode;
  constructor(code: CareErrorCode) {
    super(code);
    this.code = code;
  }
}
const fail = (code: CareErrorCode): never => { throw new CareError(code); };

export interface Clock { now: number; id: () => string }

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `DC-${[...bytes].map((b) => CODE_CHARS[b % CODE_CHARS.length]).join('')}`;
};

const text = (value: unknown, max: number) => {
  if (typeof value !== 'string') return fail('invalid');
  const clean = value.trim();
  return clean && clean.length <= max ? clean : fail('invalid');
};
const count = (value: unknown, max: number) =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max ? (value as number) : fail('invalid');
const oneOf = <T extends string>(value: unknown, allowed: readonly T[]): T =>
  allowed.includes(value as T) ? (value as T) : fail('invalid');

const need = (actor: Actor, role: Actor['role']) => { if (actor.role !== role) fail('forbidden'); };
const isLive = (v: Visit) => v.status === 'booked' || v.status === 'serving';
/** A finished visit keeps its serial; only a cancelled one gives it back. */
const holdsSlot = (v: Visit) => v.status !== 'cancelled';
const lastStep = (r: Referral) => r.steps.at(-1)?.step;
const withStep = (r: Referral, step: ReferralStep, at: number, extra: Partial<Referral> = {}): Referral =>
  ({ ...r, ...extra, steps: [...r.steps, { step, at }] });

const bookVisit = (s: CareState, a: Extract<CareAction, { type: 'visit.book' }>, actor: Actor, c: Clock): Partial<CareState> => {
  need(actor, 'patient');
  const doctor = careDoctor(a.doctorId) ?? fail('not_found');
  const mode = oneOf(a.mode, ['chamber', 'video'] as const);
  const fee = mode === 'video' ? doctor.videoFee ?? fail('invalid') : doctor.fee;
  if (s.presence[doctor.id]?.status === 'leave') fail('on_leave');

  const today = dhakaDate(c.now);
  const serial = typeof a.date === 'string' && a.date >= today && a.date < plusDays(today, BOOKING_DAYS)
    ? slotsOn(doctor, a.date).indexOf(a.time) + 1 : 0;
  if (!serial || slotTime(a.date, a.time) <= c.now) fail('invalid');
  if (s.visits.some((v) => holdsSlot(v) && v.doctorId === doctor.id && v.date === a.date && v.time === a.time)) fail('slot_taken');
  if (s.visits.some((v) => isLive(v) && v.patientId === actor.id && v.date === a.date && v.time === a.time)) fail('already_booked');

  const code = a.referral;
  const referral = code ? s.referrals.find((r) => r.code === code && r.patientId === actor.id && r.toId === doctor.id) ?? fail('bad_code') : undefined;
  const visit: Visit = {
    id: c.id(), doctorId: doctor.id, patientId: actor.id, patientName: actor.name, mode, date: a.date, time: a.time,
    serial, fee, status: 'booked', referral: referral?.code, createdAt: c.now,
  };
  return {
    visits: [...s.visits, visit],
    referrals: referral ? s.referrals.map((r) => (r === referral ? withStep(r, 'booked', c.now) : r)) : s.referrals,
  };
};

/** Finishes whoever is inside and calls the next booked serial. */
const callNext = (s: CareState, date: string, actor: Actor, c: Clock): Partial<CareState> => {
  need(actor, 'doctor');
  const mine = (v: Visit) => v.doctorId === actor.id && v.date === date;
  const done = s.visits.filter((v) => mine(v) && v.status === 'serving');
  const queue = s.visits.filter((v) => mine(v) && v.status === 'booked').sort((a, b) => a.serial - b.serial);
  if (!done.length && !queue.length) fail('not_found');
  const next = queue[0];
  const seen = new Set(done.map((v) => v.referral).filter(Boolean));
  const before = s.presence[actor.id];
  return {
    visits: s.visits.map((v) => {
      if (done.includes(v)) return { ...v, status: 'done' };
      return v === next ? { ...v, status: 'serving' } : v;
    }),
    referrals: s.referrals.map((r) => (seen.has(r.code) ? withStep(r, 'seen', c.now) : r)),
    presence: {
      ...s.presence,
      [actor.id]: {
        ...before, status: next ? 'chamber' : 'now', session: date,
        serving: next?.serial ?? done[0].serial, waiting: Math.max(0, queue.length - 1),
      },
    },
  };
};

const sendMessage = (s: CareState, a: Extract<CareAction, { type: 'message.send' }>, actor: Actor, c: Clock): Partial<CareState> => {
  const doctorId = actor.role === 'doctor' ? actor.id : a.doctorId;
  const patientId = actor.role === 'patient' ? actor.id : a.patientId;
  if (actor.role === 'hospital' || !careDoctor(doctorId)) fail('forbidden');
  // A doctor may answer, but cannot open a conversation with someone new.
  const known = s.messages.find((m) => m.doctorId === doctorId && m.patientId === patientId)
    ?? s.visits.find((v) => v.doctorId === doctorId && v.patientId === patientId);
  if (actor.role === 'doctor' && !known) fail('forbidden');
  const patientName = actor.role === 'patient' ? actor.name : known?.patientName ?? '';
  return {
    messages: [...s.messages, {
      id: c.id(), doctorId, patientId, patientName, from: actor.role as 'patient' | 'doctor', text: text(a.text, 1000), at: c.now,
    }],
  };
};

const referralBy = (s: CareState, id: string) => s.referrals.find((r) => r.id === id) ?? fail('not_found');
const swap = (s: CareState, next: Referral): Partial<CareState> => ({ referrals: s.referrals.map((r) => (r.id === next.id ? next : r)) });

const NEXT_ANSWER: Record<'accepted' | 'declined' | 'seen', ReferralStep[]> = {
  accepted: ['sent'], declined: ['sent', 'accepted'], seen: ['accepted', 'booked'],
};

const patchFor = (s: CareState, a: CareAction, actor: Actor, c: Clock): Partial<CareState> => {
  switch (a.type) {
    case 'visit.book': return bookVisit(s, a, actor, c);
    case 'visit.cancel': {
      const visit = s.visits.find((v) => v.id === a.id && v.status === 'booked') ?? fail('not_found');
      if (visit.patientId !== actor.id && visit.doctorId !== actor.id) fail('forbidden');
      return { visits: s.visits.map((v) => (v === visit ? { ...v, status: 'cancelled' } : v)) };
    }
    case 'review.add': {
      // Only someone the doctor has actually seen may rate them, and only once.
      const visit = s.visits.find((v) => v.id === a.visitId && v.patientId === actor.id && v.status === 'done') ?? fail('forbidden');
      if (s.reviews.some((r) => r.visitId === visit.id)) fail('forbidden');
      const stars = count(a.stars, 5) || fail('invalid');
      return { reviews: [{ id: c.id(), doctorId: visit.doctorId, patientId: actor.id, visitId: visit.id, stars, text: a.text ? text(a.text, 500) : '', at: c.now }, ...s.reviews] };
    }
    case 'follow.toggle': {
      if (!careDoctor(a.targetId) && !careHospital(a.targetId)) fail('not_found');
      const rest = s.follows.filter((f) => f.userId !== actor.id || f.targetId !== a.targetId);
      return { follows: rest.length < s.follows.length ? rest : [...rest, { userId: actor.id, targetId: a.targetId }] };
    }
    case 'message.send': return sendMessage(s, a, actor, c);
    case 'presence.set': {
      need(actor, 'doctor');
      const status = oneOf<DoctorStatus>(a.status, ['now', 'chamber', 'off', 'leave']);
      return { presence: { ...s.presence, [actor.id]: { ...s.presence[actor.id], status, delay: count(a.delay, 600), video: a.video === true } } };
    }
    case 'queue.next': return callNext(s, a.date, actor, c);
    case 'referral.send': {
      need(actor, 'doctor');
      if (!careDoctor(a.toId) || a.toId === actor.id) fail('invalid');
      const note = text(a.note, 600);
      if (findIdentifiers(note).length) fail('identifies_patient');
      return { referrals: [{
        id: c.id(), code: newCode(), fromId: actor.id, toId: a.toId, note, reply: '', patientId: '',
        urgency: oneOf(a.urgency, ['ROUTINE', 'URGENT', 'EMERGENCY'] as const), steps: [{ step: 'sent', at: c.now }],
      }, ...s.referrals] };
    }
    case 'referral.answer': {
      const r = referralBy(s, a.id);
      if (r.toId !== actor.id) fail('forbidden');
      const step = oneOf(a.step, ['accepted', 'declined', 'seen'] as const);
      if (!NEXT_ANSWER[step].includes(lastStep(r)!)) fail('invalid');
      return swap(s, withStep(r, step, c.now));
    }
    case 'referral.reply': {
      const r = referralBy(s, a.id);
      if (r.toId !== actor.id) fail('forbidden');
      if (lastStep(r) !== 'seen') fail('invalid');
      const reply = text(a.text, 600);
      if (findIdentifiers(reply).length) fail('identifies_patient');
      return swap(s, withStep(r, 'replied', c.now, { reply }));
    }
    case 'referral.claim': {
      need(actor, 'patient');
      const code = text(a.code, 20).toUpperCase();
      const r = s.referrals.find((x) => x.code === code && (!x.patientId || x.patientId === actor.id) && lastStep(x) !== 'declined') ?? fail('bad_code');
      return swap(s, { ...r, patientId: actor.id });
    }
    case 'beds.set': {
      need(actor, 'hospital');
      const icuTotal = count(a.beds?.icuTotal, 500);
      const wardTotal = count(a.beds?.wardTotal, 5000);
      return { beds: { ...s.beds, [actor.id]: {
        icuTotal, wardTotal, icuFree: count(a.beds.icuFree, icuTotal), wardFree: count(a.beds.wardFree, wardTotal),
        ambulances: count(a.beds.ambulances, 100), emergency: oneOf(a.beds.emergency, ['open', 'busy', 'full'] as const), updatedAt: c.now,
      } } };
    }
    case 'alert.raise': {
      need(actor, 'doctor');
      if (!careDoctor(actor.id)?.hospitals.includes(a.hospitalId)) fail('forbidden');
      return { alerts: [{ id: c.id(), doctorId: actor.id, hospitalId: a.hospitalId, place: text(a.place, 80), at: c.now, status: 'open' }, ...s.alerts] };
    }
    case 'alert.set': {
      const alert = s.alerts.find((x) => x.id === a.id) ?? fail('not_found');
      const status = oneOf(a.status, ['coming', 'closed'] as const);
      // The doctor can only stand the alert down; the hospital answers it.
      if (actor.id !== alert.hospitalId && !(actor.id === alert.doctorId && status === 'closed')) fail('forbidden');
      return { alerts: s.alerts.map((x) => (x === alert ? { ...x, status } : x)) };
    }
    default: return fail('invalid');
  }
};

/** Applies one action or throws a CareError. Never changes the state passed in. */
export const applyAction = (state: CareState, action: CareAction, actor: Actor, clock: Clock): CareState =>
  ({ ...state, ...patchFor(state, action, actor, clock) });

export const viewFor = (s: CareState, me: Actor): CareView => {
  const mine = (x: { patientId?: string; doctorId?: string }) => x.patientId === me.id || (me.role === 'doctor' && x.doctorId === me.id);
  const followers: Record<string, number> = {};
  for (const f of s.follows) followers[f.targetId] = (followers[f.targetId] ?? 0) + 1;
  return {
    me,
    presence: s.presence,
    beds: s.beds,
    visits: s.visits.filter(mine),
    messages: s.messages.filter(mine),
    // A patient sees where they were sent, not the clinical note.
    referrals: s.referrals
      .filter((r) => r.fromId === me.id || r.toId === me.id || r.patientId === me.id)
      .map((r) => ({ ...r, note: me.role === 'patient' ? '' : r.note, reply: me.role === 'patient' ? '' : r.reply, patientId: me.role === 'patient' ? me.id : '' })),
    reviews: s.reviews.map((r) => ({ ...r, patientId: r.patientId === me.id ? me.id : '', visitId: r.patientId === me.id ? r.visitId : '' })),
    alerts: s.alerts.filter((a) => a.doctorId === me.id || a.hospitalId === me.id),
    taken: s.visits.filter(holdsSlot).map((v) => slotKey(v.doctorId, v.date, v.time)),
    following: s.follows.filter((f) => f.userId === me.id).map((f) => f.targetId),
    followers,
  };
};

/** Moves what a guest did onto the account they just opened or signed in to. */
export const adoptGuest = (s: CareState, guest: Actor, user: Actor): CareState => {
  const move = <T extends { patientId: string }>(list: T[]) => list.map((x) => (x.patientId === guest.id ? { ...x, patientId: user.id } : x));
  const named = <T extends { patientId: string; patientName: string }>(list: T[]) => list.map((x) => (x.patientId === guest.id ? { ...x, patientName: user.name } : x));
  return {
    ...s, visits: move(named(s.visits)), messages: move(named(s.messages)), referrals: move(s.referrals), reviews: move(s.reviews),
    follows: s.follows.map((f) => (f.userId === guest.id ? { ...f, userId: user.id } : f)),
  };
};

export const DEMO_DOCTOR_IDS = CARE_DOCTORS.map((d) => d.id).filter((id) => id !== DEMO_IDS.doctor);
export const DEMO_HOSPITAL_IDS = CARE_HOSPITALS.map((h) => h.id).filter((id) => id !== DEMO_IDS.hospital);
