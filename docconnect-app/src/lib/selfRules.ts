import { careDoctor } from '../data/careData.ts';
import { drugOf } from '../data/drugs.ts';
import { labTest } from '../data/labTests.ts';
import { amount, clockOf, count, dateOf, fail, maybe, newCode, oneOf, phoneOf, some, text, type Clock } from './careRules.ts';
import { dhakaDate, plusDays } from './careSlots.ts';
import type { Actor, CareState } from './careTypes.ts';
import { byId, doctorOnly, need, ofOrg, patientOnly, postOf, put, type Do } from './clinicCore.ts';
import type { JobApply, JobPost, JobStage, RxItem, ShareItem } from './clinicTypes.ts';

/** What a person keeps for themselves: a doctor's own ways of working, a
 *  patient's own lists, and job applications between the two sides. */
export type SelfAction =
  | 'pin.set' | 'pin.drop' | 'kit.save' | 'kit.drop' | 'form.set' | 'draft.save' | 'safety.set' | 'safety.sos' | 'safety.over' | 'vaccine.save' | 'vaccine.drop'
  | 'question.save' | 'question.drop' | 'share.make' | 'share.end' | 'job.save' | 'job.drop' | 'job.met' | 'job.apply' | 'job.withdraw' | 'job.stage' | 'job.say' | 'worker.save' | 'worker.mark' | 'org.leave';

/** One prescription line, checked. Nobody's dose is guessed: none at all needs
 *  a word on when to take it. */
export const itemOf = (x: unknown, was: RxItem[] = []): RxItem => {
  const i = x as RxItem;
  const kept = was.find((o) => o.drugId === i?.drugId)?.med;
  const dose = some(i?.dose, 3, (n) => { const v = amount(n, 10); return Number.isInteger(v * 2) ? v : fail('invalid'); });
  const med = kept ?? drugOf(i.drugId) ?? fail('invalid');
  if (dose.length !== 3 || (!dose.some(Boolean) && !maybe(i.note, 160))) fail('no_dose');
  return { drugId: med.id, med, why: maybe(i.why, 120), dose: dose as RxItem['dose'], days: count(i.days, 180) || fail('invalid'), food: oneOf(i.food, ['before', 'after', 'any'] as const), note: maybe(i.note, 160), eat: maybe(i.eat, 120), avoid: maybe(i.avoid, 120) };
};
const mine = <T extends { id: string; ownerId: string }>(list: T[], id: unknown, me: Actor): T => list.find((x) => x.id === id && x.ownerId === me.id) ?? fail('not_found');
const personOf = (s: CareState, v: unknown, me: Actor) => { const id = maybe(v, 80); return !id || s.persons.some((p) => p.id === id && p.ownerId === me.id) ? id : fail('not_found'); };
const SHARES: ShareItem[] = ['card', 'medicines', 'reports', 'visits'];

/** Where an application can go from each stage. */
export const STAGE_ORDER: JobStage[] = ['Applied', 'Shortlisted', 'Interview', 'Offered', 'Hired'];
export const NEXT_STAGE: Record<JobStage, JobStage[]> = { Applied: ['Shortlisted', 'Interview', 'Rejected'], Shortlisted: ['Interview', 'Offered', 'Rejected'], Interview: ['Interview', 'Offered', 'Rejected'], Offered: ['Hired', 'Rejected'], Hired: [], Rejected: ['Shortlisted'], Withdrawn: [] };
const staged = (x: JobApply, stage: JobStage, note: string, by: string, c: Clock): JobApply => ({ ...x, stage, log: [...x.log, { stage, note, by, at: c.now }] });
/** The hospital side of an application: whoever may change its settings. */
const hiring = (s: CareState, me: Actor, x: JobApply) => { const at = need(s, me, 'setup'); if (at.org.id !== x.orgId) fail('not_found'); return at; };

export const SELF: { [T in SelfAction]: Do<T> } = {
  'pin.set': (s, { pin: p }, me, c) => {
    doctorOnly(me);
    const own = s.pins.filter((x) => x.doctorId === me.id);
    const id = own.find((x) => x.drugId === p.drugId)?.id ?? `${me.id}|${text(p.drugId, 80)}`;
    if (own.length >= 300 && !own.some((x) => x.id === id)) fail('too_many');
    const i = itemOf({ ...p, note: p.note || 'As directed' });
    return { pins: put(s.pins, { id, doctorId: me.id, drugId: i.drugId, med: i.med!, dose: i.dose, days: i.days, food: i.food, note: maybe(p.note, 160), eat: i.eat!, avoid: i.avoid!, why: i.why!, group: maybe(p.group, 40), at: c.now }) };
  },
  'pin.drop': (s, a, me) => ({ pins: s.pins.filter((x) => x.doctorId !== me.id || x.drugId !== a.drugId) }),
  'kit.save': (s, { kit: k }, me, c) => {
    doctorOnly(me);
    const old = k.id ? s.rxKits.find((x) => x.id === k.id && x.doctorId === me.id) ?? fail('not_found') : undefined;
    if (!old && s.rxKits.filter((x) => x.doctorId === me.id).length >= 100) fail('too_many');
    const next = { id: old?.id ?? c.id(), doctorId: me.id, name: text(k.name, 60), complaints: maybe(k.complaints, 600), findings: maybe(k.findings, 600), diagnosis: maybe(k.diagnosis, 200), items: some(k.items, 20, (x) => itemOf(x, old?.items)), tests: some(k.tests, 12, (x) => labTest(x as string)?.id ?? fail('invalid')), advice: maybe(k.advice, 1000), followUp: count(k.followUp, 365) };
    return { rxKits: put(s.rxKits, next) };
  },
  'kit.drop': (s, a, me) => ({ rxKits: s.rxKits.filter((x) => x.id !== a.id || x.doctorId !== me.id) }),
  'form.set': (s, a, me) => {
    doctorOnly(me);
    const sections = some(a.sections, 30, (x) => { const v = x as { id: string; title: string; on: boolean }; return { id: text(v?.id, 40), title: text(v.title, 60), on: v.on === true }; });
    if (new Set(sections.map((x) => x.id)).size !== sections.length) fail('invalid');
    return { rxForms: put(s.rxForms, { id: me.id, sections }) };
  },
  'draft.save': (s, a, me, c) => {
    const visit = byId(s.visits, a.visitId);
    if (visit.doctorId !== me.id) fail('forbidden');
    const data = maybe(a.data, 40_000);
    const rest = s.drafts.filter((x) => x.id !== visit.id && x.at > c.now - 14 * 86_400_000);
    return { drafts: data ? [...rest, { id: visit.id, doctorId: me.id, data, at: c.now }] : rest };
  },
  'safety.set': (s, a, me) => {
    doctorOnly(me);
    return { safetyPlans: put(s.safetyPlans, { id: me.id, contacts: some(a.contacts, 5, (x) => { const v = x as { name: string; phone: string }; return { name: text(v?.name, 60), phone: phoneOf(v.phone) }; }), text: maybe(a.text, 200) }) };
  },
  'safety.sos': (s, a, me, c) => {
    doctorOnly(me);
    const plan = s.safetyPlans.find((x) => x.id === me.id);
    if (!plan?.contacts.length) fail('not_found');
    const at = a.lat === undefined ? {} : { lat: amount(a.lat, 90, -90), lng: amount(a.lng, 180, -180) };
    const place = a.lat === undefined ? '' : ` Map: https://maps.google.com/?q=${a.lat.toFixed(5)},${a.lng!.toFixed(5)}`;
    const body = `${a.test === true ? 'TEST, nothing is wrong. ' : ''}${me.name}: ${maybe(a.note, 200) || plan!.text || 'I need help where I work.'}${place}`;
    return { sos: [{ id: c.id(), ownerId: me.id, kind: a.test === true ? 'test' as const : 'duty' as const, text: body, to: plan!.contacts, at: c.now, over: 0, ...at }, ...s.sos].slice(0, 500) };
  },
  'safety.over': (s, a, me, c) => ({ sos: put(s.sos, { ...mine(s.sos, a.id, me), over: c.now }) }),
  'vaccine.save': (s, { vaccine: v }, me, c) => {
    patientOnly(me);
    const old = v.id ? mine(s.vaccines, v.id, me) : undefined;
    const next = { id: old?.id ?? c.id(), ownerId: me.id, personId: personOf(s, v.personId, me), name: text(v.name, 80), dose: maybe(v.dose, 40), date: dateOf(v.date), next: v.next ? dateOf(v.next) : '', place: maybe(v.place, 80) };
    if (next.next && next.next <= next.date) fail('invalid');
    return { vaccines: put(s.vaccines, next) };
  },
  'vaccine.drop': (s, a, me) => { const x = mine(s.vaccines, a.id, me); return { vaccines: s.vaccines.filter((v) => v !== x) }; },
  'question.save': (s, { question: q }, me, c) => {
    patientOnly(me);
    const old = q.id ? mine(s.questions, q.id, me) : undefined;
    if (q.doctorId && !careDoctor(q.doctorId)) fail('not_found');
    return { questions: put(s.questions, { id: old?.id ?? c.id(), ownerId: me.id, personId: personOf(s, q.personId, me), doctorId: maybe(q.doctorId, 80), text: text(q.text, 300), answer: maybe(q.answer, 600), done: q.done === true, at: old?.at ?? c.now }) };
  },
  'question.drop': (s, a, me) => { const x = mine(s.questions, a.id, me); return { questions: s.questions.filter((v) => v !== x) }; },
  'share.make': (s, a, me, c) => {
    patientOnly(me);
    const items = [...new Set(some(a.items, 4, (x) => oneOf(x, SHARES)))];
    if (!items.length || s.shares.filter((x) => x.ownerId === me.id && x.until > c.now).length >= 10) fail('invalid');
    const personId = personOf(s, a.personId, me);
    const until = c.now + (count(a.hours, 24 * 30) || fail('invalid')) * 3_600_000;
    return { shares: [{ id: c.id(), ownerId: me.id, personId, name: s.persons.find((p) => p.id === (personId || `self:${me.id}`))?.name ?? me.name, token: newCode('SH', 24), items, until, at: c.now, opened: 0 }, ...s.shares.filter((x) => x.until > c.now - 30 * 86_400_000)] };
  },
  'share.end': (s, a, me, c) => ({ shares: put(s.shares, { ...mine(s.shares, a.id, me), until: c.now }) }),

  'job.save': (s, { job: j }, me, c) => {
    const { org } = need(s, me, 'setup');
    const old = j.id ? ofOrg(s.jobs, j.id, org.id) : undefined;
    if (!old && s.jobs.filter((x) => x.orgId === org.id).length >= 200) fail('too_many');
    const next: JobPost = {
      id: old?.id ?? c.id(), orgId: org.id, place: org.name, at: old?.at ?? c.now,
      title: text(j.title, 120), department: text(j.department, 60), type: oneOf(j.type, ['Full-time', 'Part-time', 'Locum'] as const), location: text(j.location, 80),
      state: oneOf(j.state, ['Active', 'Draft', 'Closed'] as const), deadline: j.deadline ? dateOf(j.deadline) : '', experience: maybe(j.experience, 60), qualification: maybe(j.qualification, 120),
      vacancies: count(j.vacancies, 500) || fail('invalid'), salary: maybe(j.salary, 80), overview: maybe(j.overview, 2000),
      requirements: some(j.requirements, 20, (x) => text(x, 200)), responsibilities: some(j.responsibilities, 20, (x) => text(x, 200)),
    };
    return [{ jobs: old ? put(s.jobs, next) : [next, ...s.jobs] }, org.id, `Job: ${next.title}, ${next.state}`];
  },
  /** A job somebody applied for is closed, not deleted: the doctor still needs its record. */
  'job.drop': (s, a, me) => {
    const { org } = need(s, me, 'setup');
    const x = ofOrg(s.jobs, a.id, org.id);
    if (s.applies.some((y) => y.jobId === x.id)) fail('forbidden');
    return [{ jobs: s.jobs.filter((y) => y !== x) }, org.id, `Job deleted: ${x.title}`];
  },
  'job.met': (s, a, me) => {
    const x = byId(s.applies, a.id);
    const { org } = hiring(s, me, x);
    if (!x.interview) fail('invalid');
    return [{ applies: put(s.applies, { ...x, interview: { ...x.interview!, met: true } }) }, org.id, `${x.name}, interview held`];
  },
  'job.apply': (s, a, me, c) => {
    doctorOnly(me);
    const job = byId(s.jobs, a.jobId);
    if (job.state !== 'Active' || (job.deadline && job.deadline < dhakaDate(c.now))) fail('not_found');
    if (s.applies.some((x) => x.jobId === job.id && x.doctorId === me.id && x.stage !== 'Withdrawn')) fail('already_booked');
    const files = some(a.files, 6, (x) => { const f = x as JobApply['files'][number]; return { id: mine(s.uploads, f?.id, me).id, name: text(f.name, 120) }; });
    const base = { id: c.id(), jobId: job.id, jobTitle: job.title, orgId: job.orgId, place: job.place, doctorId: me.id, name: me.name, note: maybe(a.note, 3000), files, phone: phoneOf(a.phone), years: count(a.years, 70), notice: maybe(a.notice, 40), stage: 'Applied' as const, log: [], says: [], at: c.now };
    return { applies: [staged(base, 'Applied', '', me.name, c), ...s.applies] };
  },
  'job.withdraw': (s, a, me, c) => {
    const x = byId(s.applies, a.id);
    if (x.doctorId !== me.id || x.stage === 'Hired' || x.stage === 'Withdrawn') fail('forbidden');
    return { applies: put(s.applies, staged(x, 'Withdrawn', '', me.name, c)) };
  },
  'job.stage': (s, a, me, c) => {
    const x = byId(s.applies, a.id);
    const { org } = hiring(s, me, x);
    const stage = oneOf(a.stage, ['Shortlisted', 'Interview', 'Offered', 'Hired', 'Rejected'] as const);
    if (!NEXT_STAGE[x.stage].includes(stage)) fail('invalid');
    const i = a.interview;
    if (stage === 'Interview' && !i) fail('invalid');
    const interview = i ? { date: dateOf(i.date), time: clockOf(i.time), place: text(i.place, 200), note: maybe(i.note, 400), online: i.online === true, minutes: count(i.minutes ?? 30, 240), panel: some(i.panel ?? [], 10, (n) => text(n, 80)) } : x.interview;
    if (i && interview!.date < dhakaDate(c.now)) fail('invalid');
    return [{ applies: put(s.applies, { ...staged(x, stage, maybe(a.note, 500), me.name, c), interview }) }, org.id, `${x.name}, ${x.jobTitle}: ${stage}`];
  },
  'job.say': (s, a, me, c) => {
    const x = byId(s.applies, a.id);
    const from = x.doctorId === me.id ? 'doctor' as const : (hiring(s, me, x), 'place' as const);
    return { applies: put(s.applies, { ...x, says: [...x.says, { from, text: text(a.text, 1000), at: c.now }].slice(-200) }) };
  },
  'worker.save': (s, { worker: w }, me, c) => {
    const { org } = need(s, me, 'books');
    const old = w.id ? ofOrg(s.workers, w.id, org.id) : undefined;
    const staffId = w.staffId ? ofOrg(s.staff, w.staffId, org.id).id : '';
    const next = { id: old?.id ?? c.id(), orgId: org.id, name: text(w.name, 60), role: text(w.role, 60), phone: w.phone ? phoneOf(w.phone) : '', salary: count(w.salary, 10_000_000), joined: dateOf(w.joined), note: maybe(w.note, 300), staffId, left: w.left ? dateOf(w.left) : '', here: old?.here };
    return [{ workers: put(s.workers, next) }, org.id, `${next.name}: ${next.left ? `left on ${next.left}` : `${next.salary} taka a month`}`];
  },
  /** Who came in. Two months are kept, enough to settle a salary. */
  'worker.mark': (s, a, me, c) => {
    const { org } = need(s, me, 'books', 'setup');
    const who = ofOrg(s.workers, a.id, org.id);
    const today = dhakaDate(c.now);
    const date = dateOf(a.date);
    if (date > today || date < plusDays(today, -62) || who.left) fail('invalid');
    const here = Object.fromEntries(Object.entries({ ...who.here, [date]: oneOf(a.state, ['in', 'leave', 'absent'] as const) }).filter(([d]) => d >= plusDays(today, -62)));
    return { workers: put(s.workers, { ...who, here }) };
  },
  'org.leave': (s, a, me, c) => {
    doctorOnly(me);
    const org = s.orgs.find((o) => o.id === a.orgId && o.doctors.includes(me.id)) ?? fail('not_found');
    if (org.ownerId === me.id) fail('forbidden');
    const today = dhakaDate(c.now);
    if (s.visits.some((v) => v.doctorId === me.id && v.orgId === org.id && v.date >= today && (v.status === 'booked' || v.status === 'serving'))) fail('already_booked');
    return [{ orgs: put(s.orgs, { ...org, doctors: org.doctors.filter((d) => d !== me.id), past: [{ doctorId: me.id, how: 'left', at: c.now }, ...(org.past ?? [])] }), chambers: s.chambers.map((x) => (x.orgId === org.id && x.doctorId === me.id ? { ...x, open: false, room: '' } : x)) }, org.id, `${me.name} left`];
  },
};
export const canHire = (s: CareState, me: Actor) => { const post = postOf(s, me); return post?.areas.includes('setup') ? post.orgId : ''; };

/** What the person with a shared link reads. Nothing past what was ticked. */
export const sharedView = (s: CareState, token: string, now: number) => {
  const x = s.shares.find((v) => v.token === token && v.until > now);
  if (!x) return undefined;
  const key = x.personId && !x.personId.startsWith('self:') ? x.personId : '';
  const theirs = (r: { patientId: string; personId: string }) => r.patientId === x.ownerId && (key ? r.personId === key : !r.personId || r.personId.startsWith('self:'));
  const has = (k: ShareItem) => x.items.includes(k);
  const p = s.persons.find((v) => v.id === (key || `self:${x.ownerId}`));
  return {
    id: x.id, name: x.name, until: x.until, items: x.items,
    card: has('card') && p ? { birthYear: p.birthYear, sex: p.sex, blood: p.blood, allergies: p.allergies, conditions: p.conditions } : undefined,
    rxs: has('medicines') ? s.rxs.filter(theirs).map((r) => ({ ...r, code: '', openTo: [], patientId: '', visitId: '' })) : [],
    labs: has('reports') ? s.labs.filter((l) => theirs(l) && l.status === 'ready').map((l) => ({ ...l, told: '', fileId: '', patientId: '', log: [] })) : [],
    visits: has('visits') ? s.visits.filter(theirs).map((v) => ({ date: v.date, doctorId: v.doctorId, status: v.status })) : [],
  };
};
export type SharedView = NonNullable<ReturnType<typeof sharedView>>;
