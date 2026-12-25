import { CARE_DOCTORS } from '../data/careData.ts';
import { MODULE_IDS, PLANS, PLANS_FOR } from '../data/plans.ts';
import { fail, maybe, oneOf, some, text } from './careRules.ts';
import type { Actor } from './careTypes.ts';
import { areaOf, byId, put, type Do } from './clinicCore.ts';
import type { AdminMark } from './clinicTypes.ts';

/** What only the platform admin may do. Each one leaves a line in the log. */
export type AdminAction = 'admin.org' | 'admin.cancel' | 'admin.mark' | 'admin.opened';

const superOnly = (me: Actor) => { if (me.role !== 'super') fail('forbidden'); };

/** What each kind of mark may say. */
const VALUES: Record<AdminMark['kind'], readonly string[]> = {
  doctor: ['active', 'suspended'],
  setting: ['on', 'off'],
  // Decisions on the sample application list, kept so they outlive a page.
  check: ['approved', 'rejected', 'pending'],
};
const SETTINGS = ['newClinics', 'newPatients'];

export const ADMIN: { [T in AdminAction]: Do<T> } = {
  'admin.org': (s, a, me) => {
    superOnly(me);
    const org = byId(s.orgs, a.orgId);
    const plan = oneOf(a.plan, PLANS_FOR[org.kind]);
    if (PLANS[plan].doctors < org.doctors.length) fail('plan_limit');
    const fixed = org.kind === 'pharmacy' || org.kind === 'ambulance';
    const modules = fixed ? org.modules : PLANS[plan].modules ? [...new Set(some(a.modules, 4, (m) => oneOf(m, MODULE_IDS)))] : [];
    return [{ orgs: put(s.orgs, { ...org, name: text(a.name, 80), regNo: maybe(a.regNo, 40), area: areaOf(a.area), plan, modules }) }, org.id, 'Details changed by DocConnect'];
  },
  'admin.cancel': (s, a, me) => {
    superOnly(me);
    const visit = byId(s.visits, a.visitId);
    if (visit.status !== 'booked') fail('invalid');
    const why = text(a.why, 200);
    return [{ visits: put(s.visits, { ...visit, status: 'cancelled' }) }, visit.orgId, `Serial ${visit.serial} on ${visit.date} cancelled: ${why}`];
  },
  'admin.mark': (s, a, me, c) => {
    superOnly(me);
    const kind = oneOf(a.kind, ['doctor', 'setting', 'check'] as const);
    const target = text(a.target, 60);
    if (kind === 'doctor' && !CARE_DOCTORS.some((d) => d.id === target)) fail('not_found');
    if (kind === 'setting' && !SETTINGS.includes(target)) fail('invalid');
    const value = oneOf(a.value, VALUES[kind]);
    return [{ adminMarks: put(s.adminMarks, { id: `${kind}:${target}`, kind, value, by: me.name, at: c.now }).slice(-5000) }, '', `${kind} ${target}: ${value}`];
  },
  /** Opening somebody's profile is written down, as at any desk. */
  'admin.opened': (_, a, me) => {
    superOnly(me);
    return [{}, '', `Patient profile ${text(a.patientId, 160).slice(0, 12)}`];
  },
};
