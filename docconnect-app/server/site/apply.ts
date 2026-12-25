import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { careHospital } from '../../src/data/careData.ts';
import { CareError } from '../../src/lib/careEngine.ts';
import type { CareState } from '../../src/lib/careTypes.ts';
import type { JobStage } from '../../src/lib/clinicTypes.ts';
import { DOCTOR_FIELDS, type ListingType } from '../../src/lib/directory.ts';
import type { Application, ApplyKind, ApplyStatus, Claim } from '../../src/lib/siteTypes.ts';
import type { Directory } from './directory.ts';

/** Everybody who asked for something and waits for a yes: owners of a listing,
 *  doctors, new clinics, and doctors who applied for a job. */

const PHONE = /^01[3-9]\d{8}$/;
const fail = (): never => { throw new CareError('invalid'); };
const line = (v: unknown, max: number, min = 0) => { const s = typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : ''; return s.length < min || s.length > max ? fail() : s; };
export const KIND_OF: Record<ListingType, ApplyKind> = { hospital: 'hospital', clinic: 'clinic', dental: 'clinic', diagnostic: 'clinic', chamber: 'doctor' };
/** An id made for a real account. Everything a demo brings has a plain name. */
const isReal = (id: string) => /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(id);
const jobStatus = (stage: JobStage): ApplyStatus => (stage === 'Hired' ? 'approved' : stage === 'Rejected' || stage === 'Withdrawn' ? 'rejected' : 'pending');

interface Decision { id: string; status: ApplyStatus; reason: string; who: string; at: number }

export const createApply = (sql: DatabaseSync, directory: Directory) => {
  const claims = () => (sql.prepare('SELECT json FROM claims ORDER BY at DESC LIMIT 5000').all() as { json: string }[]).map((r) => JSON.parse(r.json) as Claim);
  const put = (x: Claim) => sql.prepare('INSERT INTO claims (id, at, status, targetId, json) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET status = excluded.status, json = excluded.json').run(x.id, x.at, x.status, x.targetId, JSON.stringify(x));
  const decisions = () => new Map((sql.prepare('SELECT * FROM decisions').all() as unknown as Decision[]).map((x) => [x.id, x]));

  return {
    claims,
    claim: (id: string) => claims().find((x) => x.id === id) ?? (() => { throw new CareError('not_found'); })(),
    put,
    decide: (id: string, status: ApplyStatus, reason: string, who: string, at: number) => sql.prepare('INSERT INTO decisions (id, status, reason, who, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET status = excluded.status, reason = excluded.reason, who = excluded.who, at = excluded.at').run(id, status, reason, who, at),
    /** Somebody without an account asks. Nothing changes until an admin says yes. */
    submit: (b: Record<string, unknown>, now: number): Claim => {
      const about = (['listing', 'doctor', 'join', 'remove'] as const).find((x) => x === b.about) ?? fail();
      const target = about === 'join' ? undefined : (b.kind === 'doctor' || about === 'doctor') ? directory.doctorBySlug(String(b.slug)) : directory.bySlug(String(b.slug));
      if (about !== 'join' && !target) throw new CareError('not_found');
      if (target?.claimedBy && about !== 'remove') throw new CareError('already_booked');
      const phone = PHONE.test(String(b.phone).trim()) ? String(b.phone).trim() : fail();
      const old = claims().find((x) => x.status === 'pending' && x.phone === phone && x.about === about && x.targetId === (target?.id ?? ''));
      if (old) throw new CareError('already_booked');
      const claim: Claim = {
        id: randomUUID(), about, targetId: target?.id ?? '', name: line(b.name, 60, 2), phone, role: line(b.role, 60), regNo: line(b.regNo, 40, about === 'remove' ? 0 : 4), note: line(b.note, 500, about === 'remove' ? 5 : 0),
        specialty: about === 'join' && String(b.specialty) in DOCTOR_FIELDS ? String(b.specialty) : '', status: 'pending', reason: '', by: '', at: now, decidedAt: 0, orgId: '',
      };
      put(claim);
      return claim;
    },
    list: (s: CareState): Application[] => {
      const made = decisions();
      const orgs = s.orgs.filter((o) => !careHospital(o.id)).map((o): Application => {
        const d = made.get(`org:${o.id}`);
        const owner = s.staff.find((x) => x.orgId === o.id && x.main) ?? s.staff.find((x) => x.orgId === o.id && x.job === 'admin');
        return { id: `org:${o.id}`, from: 'org', kind: o.ownerId ? 'doctor' : o.kind, about: 'account', title: o.name, person: owner?.name ?? '', phone: owner?.phone ?? '', regNo: o.regNo, note: '', status: d?.status === 'rejected' && o.state !== 'active' ? 'rejected' : o.state === 'checking' ? 'pending' : 'approved', reason: d?.reason ?? '', by: d?.who ?? '', at: o.since, decidedAt: d?.at ?? 0, targetId: o.id, targetSlug: '', isSample: !isReal(o.id) };
      });
      const { byId, doctors } = directory.all();
      const asked = claims().map((c): Application => {
        const place = byId.get(c.targetId);
        const doctor = place ? undefined : doctors.find((x) => x.id === c.targetId);
        return { id: `claim:${c.id}`, from: 'claim', kind: place ? KIND_OF[place.type] : 'doctor', about: c.about, title: place?.name ?? doctor?.name ?? c.name, person: c.role ? `${c.name}, ${c.role}` : c.name, phone: c.phone, regNo: c.regNo, note: c.note, status: c.status, reason: c.reason, by: c.by, at: c.at, decidedAt: c.decidedAt, targetId: c.targetId, targetSlug: place ? `/place/${place.slug}` : doctor ? `/doctor/${doctor.slug}` : '', isSample: false };
      });
      // The hospital that posted the job decides. DocConnect only counts these.
      const jobs = s.applies.map((a): Application => { const last = a.log.at(-1); return { id: `job:${a.id}`, from: 'job', kind: 'job', about: 'job', title: `${a.jobTitle}, ${a.place}`, person: a.name, phone: '', regNo: '', note: '', status: jobStatus(a.stage), reason: '', by: last?.by ?? '', at: a.at, decidedAt: 0, targetId: a.orgId, targetSlug: '', isSample: !isReal(a.id) }; });
      return [...asked, ...orgs, ...jobs].sort((a, b) => b.at - a.at);
    },
  };
};
export type Apply = ReturnType<typeof createApply>;
