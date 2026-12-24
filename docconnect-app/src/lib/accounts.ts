import { applyAction } from './careEngine.ts';
import { PHONE, fail, text, type Clock } from './careRules.ts';
import { dhakaDate } from './careSlots.ts';
import type { Actor, CareState, Visit } from './careTypes.ts';
import { need, postOf } from './clinicCore.ts';
import { maskName, maskPhone, type Found } from './linkRules.ts';
import { DEMO_STAFF } from './clinicSeed.ts';
import type { PatientFile } from './clinicTypes.ts';

/** Things that touch accounts as well as records. The server runs them next to
 *  its user table; without a server the browser runs them on sample data. */

export const UPLOAD_MAX = 3 * 1024 * 1024;
export const UPLOAD_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

export type NewPatient = Pick<PatientFile, 'name' | 'phone' | 'birthYear' | 'sex' | 'blood'>;
export interface FoundPatient { files: PatientFile[]; visits: Visit[]; hasAccount: boolean; /** The account behind it, half hidden, when it is not on a card here yet. */ account?: Found; asked?: boolean }

/** Sample staff only. Real staff always need their password. */
export const staffByName = (s: CareState, username: string) => {
  const name = username.trim().toLowerCase();
  const sample = DEMO_STAFF.find((x) => x.username === name);
  return sample && s.staff.find((x) => x.id === sample.id && x.active);
};

/** Opens a card at the desk; `userId` ties it to the account made with it. */
export const addPatient = (s: CareState, form: NewPatient, me: Actor, c: Clock, userId?: string) => {
  need(s, me, 'desk');
  const next = applyAction(s, { type: 'file.save', file: { name: form.name, phone: form.phone, birthYear: form.birthYear, sex: form.sex, blood: form.blood } }, me, c);
  const file = next.files.at(-1)!;
  return { fileId: file.id, state: userId ? { ...next, files: next.files.map((f) => (f === file ? { ...f, patientId: userId } : f)) } : next };
};

/** Everything today's desk needs from a number alone, from this clinic only. */
export const findByPhone = (s: CareState, me: Actor, ask: string, now: number): FoundPatient => {
  const { org } = need(s, me, 'desk');
  const key = ask.trim().toUpperCase();
  const number = PHONE.test(key) ? key : '';
  const account = s.accounts.find((x) => (number ? x.phone === number : x.uid === key));
  if (!number && !account && !/^(ID|PT)-/.test(key)) fail('invalid');
  const files = s.files.filter((f) => f.orgId === org.id && ((number && f.phone === number) || f.code === key || (account && f.patientId === account.id)));
  const ids = new Set([...files.map((f) => f.patientId), ...s.persons.filter((p) => number && p.phone === number && p.relation === 'self').map((p) => p.ownerId), account?.id].filter(Boolean));
  const today = dhakaDate(now);
  return { files, visits: s.visits.filter((v) => v.orgId === org.id && v.date === today && v.status !== 'cancelled' && ids.has(v.patientId)).sort((a, b) => a.serial - b.serial), hasAccount: Boolean(account),
    ...(account && !files.some((f) => f.patientId === account.id) ? { account: { uid: account.uid, name: maskName(account.name), phone: maskPhone(account.phone) }, asked: s.links.some((x) => x.orgId === org.id && x.toId === account.id && x.status === 'asked') } : {}) };
};

export const addUpload = (s: CareState, me: Actor, f: { name: string; mime: string; size: number }, c: Clock) => {
  if (!UPLOAD_TYPES.includes(f.mime)) fail('invalid');
  if (f.size > UPLOAD_MAX || !f.size) fail('too_big');
  const id = c.id();
  return { id, state: { ...s, uploads: [...s.uploads, { id, ownerId: me.id, orgId: postOf(s, me)?.orgId ?? '', name: text(f.name.slice(0, 100) || 'file', 100), mime: f.mime, size: f.size, at: c.now }] } };
};
