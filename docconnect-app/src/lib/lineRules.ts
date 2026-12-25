import { careDoctor } from '../data/careData.ts';
import { count, dateOf, fail, maybe, oneOf, some, text } from './careRules.ts';
import { BOOKING_DAYS, dhakaDate, plusDays, slotTime, slotsOn } from './careSlots.ts';
import type { CareState, Visit } from './careTypes.ts';
import { byId, clash, linesOf, need, newBill, ofOrg, postOf, put, type Do } from './clinicCore.ts';
import { isSuspended } from './platformView.ts';
import type { Area, Chamber, Token, TokenDesk, VisitReason } from './clinicTypes.ts';

/** Lines: the doctor's queue, the counters with no doctor, rooms, and moving
 *  somebody to another day. */
export type LineAction = 'visit.move' | 'queue.set' | 'token.take' | 'token.call' | 'token.set' | 'board.set' | 'room.assign' | 'fee.take';

const DESKS: Record<TokenDesk, Area> = { reception: 'desk', lab: 'lab', pharmacy: 'pharmacy' };
const deskOf = (v: unknown) => oneOf(v, Object.keys(DESKS) as TokenDesk[]);

/** Which place in the day a time is, and that nobody has it. */
export const takeSlot = (s: CareState, ch: Chamber, date: string, time: string, now: number, but = ''): number => {
  const today = dhakaDate(now);
  if (isSuspended(s, ch.doctorId)) fail('forbidden');
  if (s.presence[ch.doctorId]?.status === 'leave' && date === today) fail('on_leave');
  const index = typeof date === 'string' && date >= today && date < plusDays(today, BOOKING_DAYS) ? slotsOn(ch, date).indexOf(time) + 1 : 0;
  if (!index || slotTime(date, time) <= now) fail('invalid');
  const day = s.visits.filter((v) => v.id !== but && v.status !== 'cancelled' && v.doctorId === ch.doctorId && v.date === date);
  if (day.some((v) => !v.walkIn && v.time === time)) fail('slot_taken');
  const here = day.filter((v) => v.chamberId === ch.id);
  if (ch.limit && here.length >= ch.limit) fail('day_full');
  // Changed hours can leave an old serial on this number already.
  return here.some((v) => v.serial === index) ? Math.max(slotsOn(ch, date).length, ...here.map((v) => v.serial)) + 1 : index;
};
/** Coming back and showing a report have their own fees, for people the
 *  doctor has seen before. */
export const feeFor = (ch: Chamber, reason: VisitReason) => (reason === 'follow' ? ch.followFee ?? ch.fee : reason === 'report' ? ch.reportFee ?? ch.followFee ?? ch.fee : ch.fee);
export const reasonOf = (v: unknown): VisitReason => oneOf(v ?? 'new', ['new', 'follow', 'report'] as const);

export const LINES: { [T in LineAction]: Do<T> } = {
  'visit.move': (s, a, me, c) => {
    const visit = byId(s.visits, a.id);
    const mine = visit.patientId === me.id || visit.doctorId === me.id;
    if (!mine && need(s, me, 'desk').org.id !== visit.orgId) fail('not_found');
    if (visit.status !== 'booked') fail('invalid');
    const ch = byId(s.chambers, a.chamberId || visit.chamberId);
    if (ch.doctorId !== visit.doctorId || (ch.id !== visit.chamberId && (!mine || !ch.open))) fail('invalid');
    const date = dateOf(a.date);
    const serial = takeSlot(s, ch, date, text(a.time, 5), c.now, visit.id);
    const next: Visit = { ...visit, chamberId: ch.id, orgId: ch.orgId, date, time: a.time, serial, arrived: false, walkIn: false, hold: false, skipped: 0 };
    const patch = { visits: put(s.visits, next) };
    return visit.orgId ? [patch, visit.orgId, `Serial ${visit.serial} moved to ${date} ${a.time}`] : patch;
  },
  'queue.set': (s, a, me, c) => {
    const visit = byId(s.visits, a.visitId);
    if (visit.doctorId !== me.id && need(s, me, 'desk').org.id !== visit.orgId) fail('not_found');
    const to = oneOf(a.to, ['hold', 'back', 'skip', 'urgent', 'recall'] as const);
    if (visit.status === 'done' || visit.status === 'cancelled' || (to === 'recall') !== (visit.status === 'serving')) fail('invalid');
    const next = to === 'recall' ? { ...visit, calledAt: c.now }
      : to === 'hold' ? { ...visit, hold: true } : to === 'back' ? { ...visit, hold: false, urgent: false, skipped: 0 }
        : to === 'skip' ? { ...visit, skipped: c.now, urgent: false } : { ...visit, urgent: !visit.urgent, hold: false };
    const patch = { visits: put(s.visits, next) };
    return visit.orgId ? [patch, visit.orgId, `Serial ${visit.serial}: ${to}`] : patch;
  },
  'token.take': (s, a, me, c) => {
    const desk = deskOf(a.desk);
    const { org } = need(s, me, 'desk', DESKS[desk]);
    if (desk !== 'reception' && !org.modules.includes(desk)) fail('plan_limit');
    const file = a.fileId ? ofOrg(s.files, a.fileId, org.id) : undefined;
    const date = dhakaDate(c.now);
    const no = Math.max(0, ...s.tokens.filter((x) => x.orgId === org.id && x.desk === desk && x.date === date).map((x) => x.no)) + 1;
    const token: Token = { id: c.id(), orgId: org.id, desk, no, name: file?.name ?? maybe(a.name, 60), patientId: file?.patientId ?? '', date, status: 'waiting', urgent: a.urgent === true, counter: '', calledAt: 0, at: c.now };
    return [{ tokens: [...s.tokens.filter((x) => x.date >= plusDays(date, -7)), token] }, org.id, `${desk} token ${no}`];
  },
  /** Finishes whoever stands at this counter and calls the next. */
  'token.call': (s, a, me, c) => {
    const desk = deskOf(a.desk);
    const { org } = need(s, me, DESKS[desk]);
    const counter = text(a.counter, 20);
    const line = s.tokens.filter((x) => x.orgId === org.id && x.desk === desk && x.date === dhakaDate(c.now));
    const next = a.id ? byId(line, a.id) : line.filter((x) => x.status === 'waiting').sort(byTurn)[0];
    if (next && next.status === 'done') fail('invalid');
    const done = line.filter((x) => x.status === 'serving' && x.counter === counter && x !== next);
    if (!next && !done.length) fail('not_found');
    return [{ tokens: s.tokens.map((x) => (x === next ? { ...x, status: 'serving' as const, counter, calledAt: c.now } : done.includes(x) ? { ...x, status: 'done' as const } : x)) }, org.id, next ? `${desk} token ${next.no} called to ${counter}` : `${desk}: last one done`];
  },
  'token.set': (s, a, me, c) => {
    const { org } = need(s, me, 'desk', 'lab', 'pharmacy');
    const x = ofOrg(s.tokens, a.id, org.id);
    if (!postOf(s, me)!.areas.some((k) => k === 'desk' || k === DESKS[x.desk])) fail('forbidden');
    const to = oneOf(a.to, ['hold', 'back', 'skip', 'done', 'urgent', 'recall'] as const);
    if (x.status === 'done' || (to === 'recall' && x.status !== 'serving')) fail('invalid');
    // Sent on to another counter, it goes to the end of that line.
    if (a.desk && deskOf(a.desk) !== x.desk) {
      const desk = deskOf(a.desk);
      if (desk !== 'reception' && !org.modules.includes(desk)) fail('plan_limit');
      const no = Math.max(0, ...s.tokens.filter((y) => y.orgId === org.id && y.desk === desk && y.date === x.date).map((y) => y.no)) + 1;
      return [{ tokens: put(s.tokens, { ...x, desk, no, status: 'waiting', counter: '', calledAt: 0 }) }, org.id, `${x.desk} token ${x.no} sent to ${desk}, now ${no}`];
    }
    const next: Token = to === 'recall' ? { ...x, calledAt: c.now } : to === 'urgent' ? { ...x, urgent: !x.urgent, status: 'waiting' } : { ...x, status: ({ hold: 'hold', back: 'waiting', skip: 'skipped', done: 'done' } as const)[to] };
    return [{ tokens: put(s.tokens, next) }, org.id, `${x.desk} token ${x.no}: ${to}`];
  },
  'board.set': (s, a, me) => {
    const { org } = need(s, me, 'desk', 'setup');
    const board = { paused: a.paused === true, note: maybe(a.note, 120) };
    return [{ orgs: put(s.orgs, { ...org, board }) }, org.id, `Queue screen: ${board.paused ? 'paused' : 'running'}${board.note ? `, ${board.note}` : ''}`];
  },
  /** The hospital says which room, which days and which hours. */
  'room.assign': (s, a, me, c) => {
    const { org } = need(s, me, 'setup');
    const ch = ofOrg(s.chambers, a.chamberId, org.id);
    const room = maybe(a.room, 60);
    if (room && !org.rooms.includes(room)) fail('invalid');
    const next: Chamber = {
      ...ch, room, days: a.days ? [...new Set(some(a.days, 7, (d) => count(d, 6)))].sort() : ch.days, start: a.start ?? ch.start, end: a.end ?? ch.end, open: a.days ? true : ch.open,
      fee: a.fee === undefined ? ch.fee : count(a.fee, 50_000), followFee: a.followFee === undefined ? ch.followFee : count(a.followFee, 50_000), reportFee: a.reportFee === undefined ? ch.reportFee : count(a.reportFee, 50_000),
    };
    if (!next.days.length || !/^([01]\d|2[0-3]):[0-5]\d$/.test(next.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(next.end) || next.start >= next.end) fail('invalid');
    checkPlace(s, next);
    const who = careDoctor(ch.doctorId)?.name[0] ?? 'Doctor';
    return [{ chambers: put(s.chambers, next), priceLog: feeLog(s, ch, next, me.name, c) }, org.id, `${who}: ${room || 'no room'}, ${next.start} to ${next.end}`];
  },
  /** A doctor's own chamber has no desk, so the doctor takes the fee. */
  'fee.take': (s, a, me, c) => {
    const visit = byId(s.visits, a.visitId);
    if (visit.doctorId !== me.id || visit.orgId) fail('forbidden');
    if (s.bills.some((b) => b.visitId === visit.id && !b.void)) fail('already_booked');
    const bill = newBill(s, c, me, { orgId: '', kind: 'chamber', doctorId: me.id, visitId: visit.id, patientId: visit.patientId, patientName: visit.patientName, lines: linesOf(a.lines), discount: count(a.discount, 1_000_000), paid: a.paid, by: oneOf(a.by, ['cash', 'bkash', 'card'] as const), trx: maybe(a.trx, 20) });
    return { bills: [...s.bills, bill] };
  },
};
export const byTurn = (a: Token, b: Token) => Number(b.urgent) - Number(a.urgent) || a.no - b.no;

/** One doctor in one place at a time, and one doctor in a room at a time. */
export const checkPlace = (s: CareState, next: Chamber) => {
  if (!next.open) return;
  const others = s.chambers.filter((o) => o.id !== next.id && o.open && clash(o, next));
  if (others.some((o) => o.doctorId === next.doctorId)) fail('already_booked');
  if (next.room && others.some((o) => o.orgId === next.orgId && o.room === next.room)) fail('room_busy');
};
const FEES = [['fee', 'new patient'], ['followFee', 'follow-up'], ['reportFee', 'report']] as const;
/** What a fee was before. Bills already made keep their own price. */
export const feeLog = (s: CareState, was: Chamber | undefined, now: Chamber, by: string, c: { now: number; id: () => string }) => (!now.orgId || !was ? s.priceLog : [
  ...FEES.filter(([k]) => (was[k] ?? was.fee) !== (now[k] ?? now.fee)).map(([k, name]) => ({ id: c.id(), orgId: now.orgId, what: `${careDoctor(now.doctorId)?.name[0] ?? 'Doctor'}, ${name}`, was: was[k] ?? was.fee, now: now[k] ?? now.fee, by, at: c.now })), ...s.priceLog,
]);
