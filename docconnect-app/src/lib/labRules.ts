import { labTest, LAB_TESTS, type LabField } from '../data/labTests.ts';
import { amount, count, fail, maybe, oneOf, some, text } from './careRules.ts';
import type { CareState } from './careTypes.ts';
import { byId, need, ofOrg, postOf, put, type Do } from './clinicCore.ts';
import type { LabCategory, LabJob, LabMenuItem, LabStatus } from './clinicTypes.ts';

/** The lab: what it offers, each sample's path, and correcting a signed report. */
export type LabAction = 'lab.step' | 'lab.amend' | 'lab.mark' | 'test.save' | 'supply.save';
export const CATEGORIES: LabCategory[] = ['blood', 'urine', 'xray', 'usg', 'scan', 'heart', 'other'];

/** A job's test as it was offered that day, whatever the list says now. */
export const testOf = (l: Pick<LabJob, 'test' | 'testId'>) => l.test ?? labTest(l.testId) ?? LAB_TESTS[0];
export const categoryOf = (id: string, list: LabMenuItem[] = []): LabCategory => list.find((x) => x.id === id)?.category ?? ({ urine: 'urine', ecg: 'heart', cxr: 'xray', usg: 'usg' } as Record<string, LabCategory>)[id] ?? 'blood';
const asItem = (id: string, orgId: string): LabMenuItem => ({ ...labTest(id)!, orgId, category: categoryOf(id), prep: id === 'fbs' || id === 'lipid' ? 'Nothing but water for 10 hours before' : '', on: true });
/** Everything a lab offers: the common list, with its own prices and tests on top. */
export const menuOf = (s: Pick<CareState, 'labMenu'>, orgId: string, all = false): LabMenuItem[] => {
  const own = s.labMenu.filter((x) => x.orgId === orgId);
  return [...LAB_TESTS.filter((x) => !own.some((o) => o.id === x.id)).map((x) => asItem(x.id, orgId)), ...own].filter((x) => all || x.on);
};
const log = (job: LabJob, what: string, by: string, at: number) => [...(job.log ?? []), { what, by, at }];
const NEXT: Record<LabStatus, LabStatus[]> = { ordered: ['collected'], collected: ['entered', 'ordered'], entered: ['entered', 'collected', 'ready'], ready: [] };

export const LAB: { [T in LabAction]: Do<T> } = {
  'lab.step': (s, a, me, c) => {
    const status = oneOf(a.status, ['ordered', 'collected', 'entered', 'ready'] as const);
    const { org } = need(s, me, status === 'ready' ? 'sign' : 'lab');
    const job = ofOrg(s.labs, a.id, org.id);
    if (!NEXT[job.status].includes(status)) fail('invalid');
    // Going back is either a sample that is no good or a second look.
    const back = (status === 'ordered' && job.status === 'collected') || (status === 'collected' && job.status === 'entered');
    const next: LabJob = { ...job, status, log: log(job, back ? (status === 'ordered' ? 'rejected' : 'recheck') : status, me.name, c.now) };
    if (back) next.note = text(a.note, 400);
    else if (status === 'collected') next.note = '';
    if (status === 'entered') {
      next.values = some(a.values, 40, (v) => text(v, 400));
      if (next.values.length !== testOf(job).fields.length) fail('invalid');
      next.note = maybe(a.note, 400);
      if (a.fileId) next.fileId = ofOrg(s.uploads, a.fileId, org.id).id;
    }
    if (status === 'ready') {
      if (a.note !== undefined) next.note = maybe(a.note, 1000);
      next.signedBy = me.name;
      next.readyAt = c.now;
    }
    return [{ labs: put(s.labs, next) }, org.id, `${job.code}: ${back ? next.log!.at(-1)!.what : status}`];
  },
  /** A signed report is never written over: what it said stays under it. */
  'lab.amend': (s, a, me, c) => {
    const { org } = need(s, me, 'sign');
    const job = ofOrg(s.labs, a.id, org.id);
    if (job.status !== 'ready') fail('invalid');
    const values = some(a.values, 40, (v) => text(v, 400));
    if (values.length !== testOf(job).fields.length) fail('invalid');
    const why = text(a.why, 200);
    const was = [...(job.was ?? []), { values: job.values, note: job.note, by: job.signedBy, at: job.readyAt, why }];
    return [{ labs: put(s.labs, { ...job, values, note: maybe(a.note, 1000), was, signedBy: me.name, readyAt: c.now, seen: false, log: log(job, 'corrected', me.name, c.now) }) }, org.id, `${job.code}: corrected, ${why}`];
  },
  'lab.mark': (s, a, me) => {
    const job = byId(s.labs, a.id);
    const post = postOf(s, me);
    const inside = Boolean(post && job.orgId === post.orgId && post.areas.some((x) => x === 'lab' || x === 'sign' || x === 'desk'));
    if (!inside && job.doctorId !== me.id) fail('not_found');
    const next = { ...job };
    if (a.urgent !== undefined) next.urgent = a.urgent === true;
    if (a.marks) {
      if (!inside || !post!.areas.includes('sign') || job.status === 'ready') fail('forbidden');
      next.marks = some(a.marks, 20, (m) => { const x = m as { x: number; y: number; text: string }; return { x: amount(x?.x, 1), y: amount(x.y, 1), text: text(x.text, 120) }; });
    }
    if (a.fileId !== undefined) {
      if (!inside || job.status === 'ready' || !post!.areas.some((x) => x === 'lab' || x === 'sign')) fail('forbidden');
      next.fileId = a.fileId ? ofOrg(s.uploads, a.fileId, post!.orgId).id : '';
    }
    const patch = { labs: put(s.labs, next) };
    return job.orgId ? [patch, job.orgId, `${job.code}: ${a.urgent === undefined ? 'picture notes' : next.urgent ? 'urgent' : 'not urgent'}`] : patch;
  },
  'test.save': (s, { test: x }, me, c) => {
    const { org } = need(s, me, 'setup', 'sign');
    if (!org.modules.includes('lab')) fail('plan_limit');
    const old = x.id ? menuOf(s, org.id, true).find((t) => t.id === x.id) ?? fail('not_found') : undefined;
    const pair = (v: unknown): [string, string] => { const [en, bn] = some(v, 2, (y) => maybe(y, 80)); return en || bn ? [en || bn, bn || en] : fail('invalid'); };
    const limit = (v: unknown) => (v === undefined || v === null ? undefined : amount(v, 1_000_000, -1000));
    const fields = some(x.fields, 40, (v): LabField => { const f = v as LabField; return { name: text(f?.name, 80), unit: maybe(f.unit, 30), low: limit(f.low), high: limit(f.high), alarmLow: limit(f.alarmLow), alarmHigh: limit(f.alarmHigh) }; });
    if (!fields.length) fail('invalid');
    const next: LabMenuItem = { id: old?.id ?? `t-${c.id()}`, orgId: org.id, name: pair(x.name), sample: pair(x.sample), price: count(x.price, 1_000_000), hours: amount(x.hours, 720), fields, category: oneOf(x.category, CATEGORIES), prep: maybe(x.prep, 200), on: x.on !== false };
    const priceLog = old && old.price !== next.price ? [{ id: c.id(), orgId: org.id, what: next.name[0], was: old.price, now: next.price, by: me.name, at: c.now }, ...s.priceLog] : s.priceLog;
    return [{ labMenu: [...s.labMenu.filter((t) => t.orgId !== org.id || t.id !== next.id), next], priceLog }, org.id, `Test ${next.name[0]}: ${next.on ? `${next.price} taka` : 'not offered'}`];
  },
  'supply.save': (s, { supply: x }, me, c) => {
    const { org } = need(s, me, 'lab', 'sign');
    const old = x.id ? ofOrg(s.supplies, x.id, org.id) : undefined;
    const next = { id: old?.id ?? c.id(), orgId: org.id, name: text(x.name, 80), unit: maybe(x.unit, 20), qty: count(x.qty, 1_000_000), low: count(x.low, 1_000_000) };
    return [{ supplies: put(s.supplies, next) }, org.id, `${next.name}: ${next.qty} ${next.unit}`];
  },
};
