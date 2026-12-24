import { fail, maybe, oneOf, phoneOf, some, text, type Clock } from './careRules.ts';
import type { Actor, CareState } from './careTypes.ts';
import { byId, logVitals, need, patientOnly, put, vitalsOf, type Do } from './clinicCore.ts';
import type { Account, Link, Relative, ShareItem } from './clinicTypes.ts';
import { uidOf } from './person.ts';

/** Joining accounts: a clinic's card to its owner, and relatives to each other.
 *  Nothing is shared until the person asked has said yes. */

const SHARES: ShareItem[] = ['card', 'medicines', 'reports', 'visits'];
const RELATIONS = ['child', 'parent', 'spouse', 'sibling', 'other'] as const;
const sharesOf = (v: unknown) => [...new Set(some(v ?? [], 4, (x) => oneOf(x, SHARES)))];
const byUid = (s: CareState, v: unknown) => { const uid = text(v, 20).toUpperCase(); return s.accounts.find((x) => x.uid === uid) ?? fail('not_found'); };

export const accountOf = (user: Actor, phone: string, at: number, username = ''): Account => ({ id: user.id, uid: uidOf(user.id), name: user.name, phone, username, at });
export const maskName = (name: string) => name.split(/\s+/).map((w) => (w.length < 3 ? w : `${w.slice(0, 2)}${'*'.repeat(Math.min(4, w.length - 2))}`)).join(' ');
export const maskPhone = (phone: string) => (phone ? `${phone.slice(0, 3)}*****${phone.slice(-3)}` : '');
export interface Found { uid: string; name: string; phone: string }
/** By whole number or ID, or by the start of a name. Names and numbers come
 *  back half hidden, enough to recognise somebody you already know. */
export const findPeople = (s: CareState, me: Actor, ask: string): Found[] => {
  const q = ask.trim().toLowerCase();
  if (q.length < 3) return [];
  const digits = q.replace(/\D/g, '');
  return s.accounts.filter((x) => x.id !== me.id && (x.uid.toLowerCase() === q || (digits.length === 11 && x.phone === digits) || (!digits && x.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(q.split(/\s+/)[0])) && x.name.toLowerCase().includes(q))))
    .slice(0, 8).map((x) => ({ uid: x.uid, name: maskName(x.name), phone: maskPhone(x.phone) }));
};

const linkBase = (c: Clock, from: { id: string; name: string }, to: Account) =>
  ({ id: c.id(), status: 'asked' as const, fromId: from.id, fromName: from.name, toId: to.id, toName: to.name, at: c.now });
type LinkAction = 'link.ask' | 'link.answer' | 'link.end' | 'family.ask' | 'family.share' | 'sms.opened' | 'vitals.log';

export const LINKS: { [T in LinkAction]: Do<T> } = {
  /** The desk found an account. Its owner decides whether the card joins it. */
  'link.ask': (s, a, me, c) => {
    const { org } = need(s, me, 'desk');
    const to = byUid(s, a.uid);
    if (s.files.some((f) => f.orgId === org.id && f.patientId === to.id) || s.links.some((x) => x.orgId === org.id && x.toId === to.id && x.status === 'asked')) fail('already_booked');
    const fileId = c.id();
    const person = s.persons.find((p) => p.id === `self:${to.id}`);
    const file = { id: fileId, orgId: org.id, name: to.name, phone: to.phone, birthYear: person?.birthYear ?? 0, sex: person?.sex ?? 'other' as const, blood: person?.blood ?? '', code: `PT-${fileId.replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase()}`, patientId: `file-${fileId}`, at: c.now };
    return [{ files: [...s.files, file], links: [{ ...linkBase(c, { id: org.id, name: org.name }, to), kind: 'desk', orgId: org.id, fileId, relation: 'other', fromShare: [], toShare: [] }, ...s.links] }, org.id, `Asked to link ${to.uid}`];
  },
  'link.answer': (s, a, me) => {
    patientOnly(me);
    const link = byId(s.links, a.id);
    if (link.toId !== me.id || link.status !== 'asked') fail('forbidden');
    const next: Link = { ...link, status: a.yes === true ? 'yes' : 'no', toShare: a.yes === true && link.kind === 'family' ? sharesOf(a.share) : [] };
    const links = put(s.links, next);
    if (link.kind === 'family' || next.status === 'no') return { links };
    const file = byId(s.files, link.fileId);
    const move = <T extends { patientId: string }>(list: T[]) => list.map((x) => (x.patientId === file.patientId ? { ...x, patientId: me.id } : x));
    return [{ links, files: move(s.files), visits: move(s.visits), rxs: move(s.rxs), labs: move(s.labs), bills: move(s.bills), messages: move(s.messages), papers: move(s.papers), vitalLogs: move(s.vitalLogs) }, link.orgId, `${file.code} linked by the patient`];
  },
  'family.ask': (s, a, me, c) => {
    patientOnly(me);
    const to = byUid(s, a.uid);
    if (to.id === me.id) fail('invalid');
    if (s.links.some((x) => x.kind === 'family' && (x.status === 'asked' || x.status === 'yes') && ((x.fromId === me.id && x.toId === to.id) || (x.fromId === to.id && x.toId === me.id)))) fail('already_booked');
    if (s.links.filter((x) => x.fromId === me.id && x.status === 'asked').length >= 10) fail('too_many');
    return { links: [{ ...linkBase(c, me, to), kind: 'family', orgId: '', fileId: '', relation: oneOf(a.relation, RELATIONS), fromShare: sharesOf(a.share), toShare: [] }, ...s.links] };
  },
  'family.share': (s, a, me) => {
    const link = byId(s.links, a.id);
    if (link.kind !== 'family' || (link.fromId !== me.id && link.toId !== me.id) || link.status === 'no' || link.status === 'ended') fail('forbidden');
    return { links: put(s.links, { ...link, [link.fromId === me.id ? 'fromShare' : 'toShare']: sharesOf(a.share) }) };
  },
  /** Takes back a request, or ends a link. Either side may. */
  'link.end': (s, a, me) => {
    const link = byId(s.links, a.id);
    if (link.kind !== 'family' || (link.fromId !== me.id && !(link.toId === me.id && link.status === 'yes'))) fail('forbidden');
    return { links: put(s.links, { ...link, status: 'ended', fromShare: [], toShare: [] }) };
  },
  /** The phone's own messaging app was opened. Whether it was sent is unknown. */
  'sms.opened': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'setup');
    return [{ sms: [{ id: c.id(), orgId: org.id, to: phoneOf(a.to), kind: oneOf(a.kind, ['login', 'reset', 'notice'] as const), text: maybe(a.about, 160), status: 'opened', via: 'phone', tries: 1, error: '', by: me.name, at: c.now }, ...s.sms] }, org.id, 'Message opened on this phone'];
  },
  'vitals.log': (s, a, me, c) => {
    patientOnly(me);
    const personId = maybe(a.personId, 80);
    if (personId && !s.persons.some((p) => p.id === personId && p.ownerId === me.id)) fail('not_found');
    const vitals = vitalsOf(a.vitals);
    if (!Object.keys(vitals).length) fail('invalid');
    return { vitalLogs: logVitals(s, c, me, { patientId: me.id, personId, orgId: '', visitId: '', place: '' }, vitals) };
  },
};

const mirror = { child: 'parent', parent: 'child', spouse: 'spouse', sibling: 'sibling', other: 'other', self: 'other' } as const;
/** What each accepted relative lets this person see, and no more. */
export const relativesOf = (s: CareState, me: Actor): Relative[] => s.links.filter((x) => x.kind === 'family' && x.status === 'yes' && (x.fromId === me.id || x.toId === me.id)).map((x) => {
  const mine = x.fromId === me.id;
  const id = mine ? x.toId : x.fromId;
  const shares = mine ? x.toShare : x.fromShare;
  const theirs = (r: { patientId: string; personId: string }) => r.patientId === id && (!r.personId || r.personId === `self:${id}`);
  const has = (k: ShareItem) => shares.includes(k);
  return {
    linkId: x.id, name: mine ? x.toName : x.fromName, uid: uidOf(id), relation: mine ? x.relation : mirror[x.relation], shares,
    person: has('card') ? s.persons.find((p) => p.id === `self:${id}`) : undefined,
    rxs: has('medicines') ? s.rxs.filter(theirs).map((r) => ({ ...r, code: '', openTo: [] })) : [],
    labs: has('reports') ? s.labs.filter((l) => theirs(l) && l.status === 'ready').map((l) => ({ ...l, told: '', fileId: '' })) : [],
    visits: has('visits') ? s.visits.filter(theirs).map((v) => ({ date: v.date, time: v.time, doctorId: v.doctorId, status: v.status })) : [],
    vitals: has('reports') ? s.vitalLogs.filter(theirs) : [],
  };
});
