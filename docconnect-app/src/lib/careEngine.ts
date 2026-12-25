import { CARE_DOCTORS, CARE_HOSPITALS, DEMO_IDS, careDoctor, careHospital } from '../data/careData.ts';
import { registerDrugs } from '../data/drugs.ts';
import { registerTests } from '../data/labTests.ts';
import { findIdentifiers } from './anonymize.ts';
import { feeFor, reasonOf, takeSlot } from './lineRules.ts';
import { personKey } from './person.ts';
import { CareError, count, fail, newCode, oneOf, some, text, type Clock } from './careRules.ts';
import { dhakaDate, inLine, mainChamber, queueKey, slotKey } from './careSlots.ts';
import type { Actor, CareAction, CareState, CareView, DoctorStatus, Referral, ReferralStep, Visit } from './careTypes.ts';
import { publicBeds } from './bedRules.ts';
import { clinicPatch, isClinicAction, postOf } from './clinicEngine.ts';
import { clinicViewFor, isOpenTo, publicPresence, seesVisit } from './clinicView.ts';

/** The rules of the care side, with no storage or network in them. The server
 *  runs them for everyone; without a server the browser runs the same code. */

export { CareError, type Clock };

const need = (actor: Actor, role: Actor['role']) => { if (actor.role !== role) fail('forbidden'); };
const isLive = (v: Visit) => v.status === 'booked' || v.status === 'serving';
/** A finished visit keeps its serial; only a cancelled one gives it back. */
const holdsSlot = (v: Visit) => v.status !== 'cancelled' && !v.walkIn;
const lastStep = (r: Referral) => r.steps.at(-1)?.step;
const withStep = (r: Referral, step: ReferralStep, at: number, extra: Partial<Referral> = {}): Referral =>
  ({ ...r, ...extra, steps: [...r.steps, { step, at }] });

const bookVisit = (s: CareState, a: Extract<CareAction, { type: 'visit.book' }>, actor: Actor, c: Clock): Partial<CareState> => {
  need(actor, 'patient');
  const doctor = careDoctor(a.doctorId) ?? fail('not_found');
  const mode = oneOf(a.mode, ['chamber', 'video'] as const);
  const chamber = s.chambers.find((x) => x.id === (a.chamberId || mainChamber(doctor.id)) && x.doctorId === doctor.id && isOpenTo(s, x)) ?? fail('not_found');
  const fee = mode === 'video' ? doctor.videoFee ?? fail('invalid') : feeFor(chamber, reasonOf(a.reason));
  const person = a.personId ? s.persons.find((p) => p.id === a.personId && p.ownerId === actor.id) ?? fail('not_found') : undefined;
  if (chamber.online === false) fail('forbidden');
  if (s.visits.some((v) => isLive(v) && v.patientId === actor.id && v.date === a.date && v.time === a.time)) fail('already_booked');
  const serial = takeSlot(s, chamber, a.date, a.time, c.now);
  const reason = reasonOf(a.reason);
  // The lower fees are for people this doctor has already seen.
  if (reason !== 'new' && !s.visits.some((v) => v.doctorId === doctor.id && v.patientId === actor.id && v.status === 'done')) fail('invalid');

  const code = a.referral;
  const referral = code ? s.referrals.find((r) => r.code === code && r.patientId === actor.id && r.toId === doctor.id) ?? fail('bad_code') : undefined;
  const visit: Visit = {
    id: c.id(), doctorId: doctor.id, patientId: actor.id, patientName: person?.name ?? actor.name, mode, date: a.date, time: a.time,
    serial, fee, reason, status: 'booked', referral: referral?.code, createdAt: c.now,
    chamberId: chamber.id, orgId: chamber.orgId, personId: person && person.relation !== 'self' ? person.id : '',
  };
  return {
    visits: [...s.visits, visit],
    referrals: referral ? s.referrals.map((r) => (r === referral ? withStep(r, 'booked', c.now) : r)) : s.referrals,
  };
};

/** Finishes whoever is inside and calls the next serial, or one picked by hand.
 *  The doctor does this, or the front desk of the clinic the chamber is in. */
const callNext = (s: CareState, a: Extract<CareAction, { type: 'queue.next' }>, actor: Actor, c: Clock): Partial<CareState> => {
  const chamber = s.chambers.find((x) => x.id === (a.chamberId || mainChamber(actor.id))) ?? fail('forbidden');
  const post = postOf(s, actor);
  if (chamber.doctorId !== actor.id && !(post?.orgId === chamber.orgId && post.areas.includes('desk'))) fail('forbidden');
  const { doctorId } = chamber;
  const done = s.visits.filter((v) => v.doctorId === doctorId && v.status === 'serving');
  const queue = s.visits.filter((v) => v.chamberId === chamber.id && v.date === a.date && v.status === 'booked' && (!v.hold || v.id === a.visitId)).sort(inLine);
  if (!done.length && !queue.length) fail('not_found');
  const next = a.visitId ? queue.find((v) => v.id === a.visitId) ?? fail('not_found') : queue[0];
  const seen = new Set(done.map((v) => v.referral).filter(Boolean));
  return {
    visits: s.visits.map((v) => {
      if (done.includes(v)) return { ...v, status: 'done', doneAt: c.now };
      return v === next ? { ...v, status: 'serving', hold: false, calledAt: c.now } : v;
    }),
    referrals: s.referrals.map((r) => (seen.has(r.code) ? withStep(r, 'seen', c.now) : r)),
    presence: {
      ...s.presence,
      [doctorId]: {
        ...s.presence[doctorId], status: next ? 'chamber' : 'now', session: a.date, chamberId: chamber.id,
        serving: next?.serial ?? done[0].serial, waiting: Math.max(0, queue.length - 1),
      },
    },
  };
};

const sendMessage = (s: CareState, a: Extract<CareAction, { type: 'message.send' }>, actor: Actor, c: Clock): Partial<CareState> => {
  // Notes go one way, from the doctor to somebody they have seen. Patients
  // cannot write to doctors: the spam buried the messages that mattered.
  need(actor, 'doctor');
  const { patientId } = a;
  const known = s.visits.find((v) => v.doctorId === actor.id && v.patientId === patientId) ?? fail('forbidden');
  return {
    messages: [...s.messages, { id: c.id(), doctorId: actor.id, patientId, patientName: known.patientName, from: 'doctor', text: text(a.text, 1000), at: c.now }],
  };
};

const referralBy = (s: CareState, id: string) => s.referrals.find((r) => r.id === id) ?? fail('not_found');
/** The person being sent, as the doctor knows them on the day. */
const aboutOf = (s: CareState, v: Visit, now: number): Referral['about'] => {
  const p = s.persons.find((x) => x.id === personKey(v));
  const f = s.files.find((x) => x.patientId === v.patientId && x.name === v.patientName);
  const born = p?.birthYear || f?.birthYear || 0;
  return { personId: v.personId, name: v.patientName, age: born ? Number(dhakaDate(now).slice(0, 4)) - born : 0, sex: p?.sex ?? f?.sex ?? '', blood: p?.blood || f?.blood || '', allergies: p?.allergies ?? [], conditions: p?.conditions ?? '', phone: p?.phone || f?.phone || s.accounts.find((x) => x.id === v.patientId)?.phone || '' };
};
/** What was opened to the other doctor, and only while they have not said no. */
const recordsOf = (s: CareState, r: Referral): Referral['records'] => {
  if (!r.about || !r.open?.length || lastStep(r) === 'declined') return undefined;
  const key = personKey({ patientId: r.patientId, personId: r.about.personId });
  return {
    rxs: r.open.includes('medicines') ? s.rxs.filter((x) => personKey(x) === key).map((x) => ({ ...x, code: '', openTo: [] })) : [],
    labs: r.open.includes('reports') ? s.labs.filter((x) => personKey(x) === key && x.status === 'ready').map((x) => ({ ...x, told: '', log: [] })) : [],
  };
};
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
    case 'queue.next': return callNext(s, a, actor, c);
    case 'referral.send': {
      need(actor, 'doctor');
      if (!careDoctor(a.toId) || a.toId === actor.id) fail('invalid');
      const note = text(a.note, 600);
      const visit = a.visitId ? s.visits.find((v) => v.id === a.visitId && v.doctorId === actor.id) ?? fail('not_found') : undefined;
      // With nobody attached, the note must not give the person away.
      if (!visit && findIdentifiers(note).length) fail('identifies_patient');
      const open = visit ? [...new Set(some(a.open ?? [], 2, (x) => oneOf(x, ['medicines', 'reports'] as const)))] : [];
      return { referrals: [{
        id: c.id(), code: newCode('DC'), fromId: actor.id, toId: a.toId, note, reply: '', patientId: visit?.patientId ?? '', about: visit && aboutOf(s, visit, c.now), open, says: [],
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
      if (!r.about && findIdentifiers(reply).length) fail('identifies_patient');
      return swap(s, withStep(r, 'replied', c.now, { reply }));
    }
    case 'referral.say': {
      const r = referralBy(s, a.id);
      if (r.toId !== actor.id && r.fromId !== actor.id) fail('forbidden');
      const body = text(a.text, 1000);
      if (!r.about && findIdentifiers(body).length) fail('identifies_patient');
      return swap(s, { ...r, says: [...(r.says ?? []), { from: actor.id, text: body, at: c.now }].slice(-200) });
    }
    /** The doctor who took the patient gives them a time. */
    case 'referral.book': {
      const r = referralBy(s, a.id);
      if (r.toId !== actor.id || !r.about || !r.patientId || lastStep(r) !== 'accepted') fail('forbidden');
      const chamber = s.chambers.find((x) => x.id === a.chamberId && x.doctorId === actor.id) ?? fail('not_found');
      const serial = takeSlot(s, chamber, a.date, a.time, c.now);
      const visit: Visit = { id: c.id(), doctorId: actor.id, patientId: r.patientId, patientName: r.about!.name, mode: 'chamber', date: a.date, time: a.time, serial, fee: chamber.fee, status: 'booked', referral: r.code, createdAt: c.now, chamberId: chamber.id, orgId: chamber.orgId, personId: r.about!.personId };
      return { visits: [...s.visits, visit], ...swap(s, withStep(r, 'booked', c.now, { visitId: visit.id })) };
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
    default: return isClinicAction(a) ? clinicPatch(s, a, actor, c) : fail('invalid');
  }
};

/** Medicines and corrections an admin has let into the list. */
export const approvedMeds = (s: Pick<CareState, 'medFixes'>) => s.medFixes.filter((x) => x.status === 'yes').map((x) => x.drug);

/** Applies one action or throws a CareError. Never changes the state passed in. */
export const applyAction = (state: CareState, action: CareAction, actor: Actor, clock: Clock): CareState => {
  registerDrugs(approvedMeds(state), true);
  registerTests(state.labMenu);
  return { ...state, ...patchFor(state, action, actor, clock) };
};

export const viewFor = (s: CareState, me: Actor, now = Date.now()): CareView => {
  const mine = (x: { patientId?: string; doctorId?: string }) => x.patientId === me.id || (me.role === 'doctor' && x.doctorId === me.id);
  const followers: Record<string, number> = {};
  for (const f of s.follows) followers[f.targetId] = (followers[f.targetId] ?? 0) + 1;
  const queues: Record<string, number[]> = {};
  for (const v of [...s.visits].sort(inLine)) if (v.status === 'serving' || (v.status === 'booked' && !v.hold)) (queues[queueKey(v)] ??= []).push(v.serial);
  const atWork = seesVisit(s, me);
  return {
    ...clinicViewFor(s, me, now),
    me,
    presence: publicPresence(s, me),
    beds: publicBeds(s),
    visits: s.visits.filter((v) => mine(v) || atWork(v)),
    queues,
    messages: s.messages.filter(mine),
    // A patient sees where they were sent, not the clinical note.
    referrals: s.referrals
      .filter((r) => r.fromId === me.id || r.toId === me.id || r.patientId === me.id)
      .map((r) => ({ ...r, note: me.role === 'patient' ? '' : r.note, reply: me.role === 'patient' ? '' : r.reply, patientId: me.role === 'patient' ? me.id : '', says: me.role === 'patient' ? [] : r.says, records: me.id === r.toId ? recordsOf(s, r) : undefined })),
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
  // A visit for a family member keeps that person's name.
  const named = <T extends { patientId: string; patientName: string }>(list: T[]) =>
    list.map((x) => (x.patientId === guest.id ? { ...x, patientId: user.id, patientName: x.patientName === guest.name ? user.name : x.patientName } : x));
  const hasSelf = s.persons.some((p) => p.id === `self:${user.id}`);
  const hasTimes = s.doseTimes.some((t) => t.ownerId === user.id);
  const owned = <T extends { ownerId: string }>(list: T[]) => list.map((x) => (x.ownerId === guest.id ? { ...x, ownerId: user.id } : x));
  return {
    ...s, visits: named(s.visits), messages: named(s.messages), referrals: move(s.referrals), reviews: move(s.reviews),
    follows: s.follows.map((f) => (f.userId === guest.id ? { ...f, userId: user.id } : f)),
    rxs: named(s.rxs), labs: named(s.labs), bills: named(s.bills), orders: named(s.orders), trips: named(s.trips), files: move(s.files),
    persons: owned(s.persons.filter((p) => !(hasSelf && p.id === `self:${guest.id}`))).map((p) => (p.id === `self:${guest.id}` ? { ...p, id: `self:${user.id}` } : p)),
    vaccines: owned(s.vaccines), questions: owned(s.questions), shares: owned(s.shares), holds: move(s.holds), tokens: move(s.tokens), stays: s.stays.map((x) => (x.patientId === guest.id ? { ...x, patientId: user.id } : x)), pastStays: s.pastStays.map((x) => (x.patientId === guest.id ? { ...x, patientId: user.id } : x)),
    doses: owned(s.doses), doseShifts: owned(s.doseShifts), sos: owned(s.sos), uploads: owned(s.uploads), papers: move(s.papers), vitalLogs: move(s.vitalLogs), accounts: s.accounts.filter((x) => x.id !== guest.id),
    links: s.links.filter((x) => !(x.fromId === guest.id && x.toId === user.id) && !(x.toId === guest.id && x.fromId === user.id)).map((x) => ({ ...x, ...(x.fromId === guest.id ? { fromId: user.id, fromName: user.name } : {}), ...(x.toId === guest.id ? { toId: user.id, toName: user.name } : {}) })), doseTimes: owned(s.doseTimes.filter((t) => !(hasTimes && t.ownerId === guest.id))),
    donors: s.donors.map((d) => (d.userId === guest.id ? { ...d, userId: user.id } : d)),
    bloodAsks: s.bloodAsks.map((b) => (b.fromId === guest.id ? { ...b, fromId: user.id, fromName: user.name } : b)),
  };
};

export const DEMO_DOCTOR_IDS = CARE_DOCTORS.map((d) => d.id).filter((id) => id !== DEMO_IDS.doctor);
export const DEMO_HOSPITAL_IDS = CARE_HOSPITALS.map((h) => h.id).filter((id) => id !== DEMO_IDS.hospital);
