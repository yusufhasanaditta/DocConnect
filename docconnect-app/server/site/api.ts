import type { DatabaseSync } from 'node:sqlite';
import { AREAS, AREA_IDS } from '../../src/data/careData.ts';
import { CareError } from '../../src/lib/careEngine.ts';
import { dhakaDate, plusDays } from '../../src/lib/careSlots.ts';
import type { Actor, CareState } from '../../src/lib/careTypes.ts';
import type { OrgKind } from '../../src/lib/clinicTypes.ts';
import type { Listing } from '../../src/lib/directory.ts';
import { roadKm } from '../../src/lib/geo.ts';
import type { AppsReport, ClaimDone, DirectoryAdmin, FunnelMonth } from '../../src/lib/siteTypes.ts';
import { plusMonths } from '../../src/lib/subRules.ts';
import { createApply } from './apply.ts';
import { collectedFile, createDirectory } from './directory.ts';
import { createPages } from './pages.ts';
import { createSeo } from './seo.ts';
import { createSubs } from './subs.ts';
import { createTraffic, signupTimes } from './traffic.ts';

type Body = Record<string, unknown>;
export interface NewOrgAsk { name: string; kind: OrgKind; area: string; regNo: string; owner: string; phone: string; plan?: 'solo'; at?: { lat: number; lng: number } }
export interface SiteDeps {
  sql: DatabaseSync; getState: () => CareState; site: string; root: string;
  audit: (orgId: string, who: string, what: string, about: string) => void;
  /** Runs an ordinary admin action, with its own checks and its own log line. */
  act: (action: object, actor: Actor) => void;
  createOrg: (actor: Actor, ask: NewOrgAsk) => Promise<ClaimDone & { orgId: string }>;
  /** The clinic somebody already runs with this phone, as its main admin. */
  orgOfOwner: (phone: string) => string | undefined;
  tell: (orgId: string, to: string, about: { title: string; isYes: boolean; reason: string }, by: string) => string;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const FUNNEL_MONTHS = 12;
const MAX_BULK = 500;
const dayIn = (v: unknown, other: string) => (DAY.test(String(v)) && !Number.isNaN(Date.parse(String(v))) ? String(v) : other);
const idsIn = (v: unknown): string[] => { const list = Array.isArray(v) ? v.map(String) : typeof v === 'string' ? [v] : []; if (!list.length || list.length > MAX_BULK) throw new CareError('invalid'); return [...new Set(list)]; };
const fieldsIn = (v: unknown): Body => { if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new CareError('invalid'); return v as Body; };
const why = (v: unknown) => { const s = typeof v === 'string' ? v.trim() : ''; if (s.length < 3 || s.length > 200) throw new CareError('invalid'); return s; };

/** Areas are only known for Dhaka, so an owner elsewhere gets the nearest one
 *  on paper, and the true place on the map. */
const nearestArea = (at: { lat: number; lng: number }) => AREA_IDS.toSorted((a, b) => roadKm(AREAS[a], at) - roadKm(AREAS[b], at))[0];

export const createSite = ({ sql, getState, site, root, audit, act, createOrg, orgOfOwner, tell }: SiteDeps) => {
  const directory = createDirectory(sql);
  const pages = createPages(directory, site);
  const seo = createSeo(sql, directory, pages, site, root);
  const traffic = createTraffic(sql);
  const apply = createApply(sql, directory);
  const districtOf = (orgId: string) => directory.claimedBy(orgId).listings[0]?.district ?? 'Dhaka';
  const subs = createSubs(sql, getState, districtOf);
  const today = () => dhakaDate(Date.now());

  const funnel = (list: AppsReport['list']): FunnelMonth[] => {
    const monthOf = (at: number) => dhakaDate(at).slice(0, 7);
    const signups = signupTimes(getState()).map(monthOf);
    const asked = list.filter((x) => x.from !== 'job').map((x) => monthOf(x.at));
    // An organisation counts once, in the month of its first payment.
    const first = new Map<string, string>();
    for (const x of subs.payments()) if (!first.has(x.orgId) || x.paidOn < first.get(x.orgId)!) first.set(x.orgId, x.paidOn);
    const paid = [...first.values()].map((d) => d.slice(0, 7));
    const now = `${today().slice(0, 7)}-01`;
    return Array.from({ length: FUNNEL_MONTHS }, (_, i) => {
      const month = plusMonths(now, i - FUNNEL_MONTHS + 1).slice(0, 7);
      const n = (l: string[]) => l.filter((m) => m === month).length;
      return { month, visitors: traffic.visitorsIn(month), signups: n(signups), applications: n(asked), paid: n(paid) };
    });
  };
  const apps = (): AppsReport => { const list = apply.list(getState()); return { list, funnel: funnel(list), isSample: getState().staff.some((x) => x.id.startsWith('seed-')) }; };
  let known: { asOf: string; places: number; doctors: number } | undefined;
  const collected = () => { if (!known) { const f = collectedFile(); known = { asOf: f.asOf, places: f.places.length, doctors: f.doctors.length }; } return known; };
  const directoryAdmin = (): DirectoryAdmin => { const { listings, doctors } = directory.all(); return { listings, doctors, runs: directory.runs(), twins: directory.twins(), collected: collected() }; };
  const importNow = (by: string) => directory.load(collectedFile(), by, Date.now());

  /** A yes to a claim: the listing goes to a real account, made now when the
   *  person has none. Nothing is linked before an admin has decided. */
  const approveClaim = async (id: string, actor: Actor): Promise<ClaimDone | undefined> => {
    const c = apply.claim(id);
    if (c.status !== 'pending') throw new CareError('already_booked');
    const now = Date.now();
    const place = directory.all().byId.get(c.targetId);
    const doctor = place ? undefined : directory.all().doctors.find((x) => x.id === c.targetId);
    if (c.about !== 'join' && !place && !doctor) throw new CareError('not_found');
    let done: ClaimDone | undefined;
    let orgId = '';
    if (c.about === 'remove') {
      if (place) directory.setHidden([place.id], true, now); else directory.setDoctorHidden(doctor!.id, true, now);
    } else {
      if (place?.claimedBy || doctor?.claimedBy) throw new CareError('already_booked');
      orgId = orgOfOwner(c.phone) ?? '';
      if (!orgId) {
        const at: Listing | undefined = place ?? directory.all().byId.get(doctor?.places[0] ?? '');
        const isSolo = !place;
        const made = await createOrg(actor, { name: place?.name ?? `${doctor?.name ?? c.name} chamber`.slice(0, 80), kind: place?.type === 'hospital' ? 'hospital' : 'clinic', area: at ? nearestArea(at) : AREA_IDS[0], regNo: c.regNo, owner: c.name, phone: c.phone, ...(isSolo ? { plan: 'solo' as const } : {}), ...(at ? { at: { lat: at.lat, lng: at.lng } } : {}) });
        ({ orgId } = made);
        done = { phone: made.phone, username: made.username, password: made.password, url: made.url, smsId: made.smsId };
      }
      if (place) directory.give(place.id, orgId, now); else if (doctor) directory.giveDoctor(doctor.id, orgId, now);
    }
    apply.put({ ...c, status: 'approved', by: actor.name, decidedAt: now, orgId });
    const title = place?.name ?? doctor?.name ?? c.name;
    // A new account already gets its sign-in by text message.
    if (!done) tell(orgId, c.phone, { title, isYes: true, reason: '' }, actor.name);
    audit(orgId, actor.name, 'claim.yes', `${title}: ${c.about === 'remove' ? 'page removed at their request' : `given to ${c.name}`}`);
    return done;
  };
  const decide = async (b: Body, actor: Actor) => {
    const [from, id] = [String(b.id).split(':')[0], String(b.id).split(':').slice(1).join(':')];
    const isYes = b.yes === true;
    const reason = isYes ? '' : why(b.reason);
    let done: ClaimDone | undefined;
    if (from === 'claim') {
      if (isYes) done = await approveClaim(id, actor);
      else {
        const c = apply.claim(id);
        if (c.status !== 'pending') throw new CareError('already_booked');
        apply.put({ ...c, status: 'rejected', reason, by: actor.name, decidedAt: Date.now() });
        const title = directory.all().byId.get(c.targetId)?.name ?? c.name;
        tell('', c.phone, { title, isYes: false, reason }, actor.name);
        audit('', actor.name, 'claim.no', `${title}: ${reason}`);
      }
    } else if (from === 'org') {
      const row = apply.list(getState()).find((x) => x.id === b.id);
      if (!row) throw new CareError('not_found');
      act({ type: 'tenant.set', orgId: id, state: isYes ? 'active' : 'suspended' }, actor);
      apply.decide(`org:${id}`, isYes ? 'approved' : 'rejected', reason, actor.name, Date.now());
      if (row.phone) tell(id, row.phone, { title: row.title, isYes, reason }, actor.name);
      audit(id, actor.name, isYes ? 'apply.yes' : 'apply.no', `${row.title}${reason ? `: ${reason}` : ''}`);
      // A job is decided by the hospital that offers it.
    } else throw new CareError('forbidden');
    return { ...apps(), done };
  };

  /** Everything the admin console asks for. The caller has checked who asks. */
  const admin = async (b: Body, actor: Actor): Promise<unknown> => {
    const now = Date.now();
    const log = (what: string, about: string, orgId = '') => audit(orgId, actor.name, what, about.slice(0, 300));
    const nameOf = (ids: string[]) => (ids.length === 1 ? directory.listing(ids[0]).name : `${ids.length} listings`);
    const type = String(b.type);
    if (Object.hasOwn(subs.actions, type)) {
      const [orgId, about] = subs.actions[type as keyof typeof subs.actions](b, actor.name, now, today());
      log(type, about, orgId);
      return { rows: subs.rows(today()) };
    }
    switch (type) {
      case 'site.traffic': {
        const to = dayIn(b.to, today());
        const from = dayIn(b.from, plusDays(to, -29));
        return traffic.report(from <= to ? from : to, to, now, getState(), directory.all());
      }
      case 'subs': return { rows: subs.rows(today()) };
      case 'sub.plan': {
        const org = getState().orgs.find((o) => o.id === b.orgId);
        if (!org) throw new CareError('not_found');
        act({ type: 'admin.org', orgId: org.id, name: org.name, regNo: org.regNo, area: org.area, plan: b.plan, modules: b.modules }, actor);
        log('sub.plan', `Plan ${String(b.plan)}, parts: ${Array.isArray(b.modules) && b.modules.length ? b.modules.join(', ') : 'none'}`, org.id);
        return { rows: subs.rows(today()) };
      }
      case 'apps': return apps();
      case 'apps.count': return { waiting: apply.list(getState()).filter((x) => x.status === 'pending' && x.from !== 'job').length };
      case 'app.decide': return decide(b, actor);
      case 'directory': return directoryAdmin();
      case 'directory.import': { const run = importNow(actor.name); log('directory.import', `Places: ${run.places.added} new, ${run.places.changed} changed. Doctors: ${run.doctors.added} new, ${run.doctors.changed} changed`); return directoryAdmin(); }
      case 'listing.save': { const row = b.id ? directory.edit(b.id, fieldsIn(b.fields), now, 'admin') : directory.add(fieldsIn(b.fields), now); log(b.id ? 'listing.save' : 'listing.add', row.name, row.claimedBy); return directoryAdmin(); }
      case 'listing.hide': case 'listing.show': { const ids = idsIn(b.ids); log(type, nameOf(ids)); directory.setHidden(ids, type === 'listing.hide', now); return directoryAdmin(); }
      case 'listing.verify': case 'listing.unverify': { const ids = idsIn(b.ids); log(type, nameOf(ids)); directory.setVerified(ids, type === 'listing.verify', now); return directoryAdmin(); }
      case 'listing.remove': { const ids = idsIn(b.ids); const reason = why(b.reason); if (ids.some((id) => directory.listing(id).claimedBy)) throw new CareError('forbidden'); log(type, `${nameOf(ids)}: ${reason}`); directory.remove(ids, now); return directoryAdmin(); }
      case 'listing.merge': { const [keep, drop] = [directory.listing(b.keep), directory.listing(b.drop)]; directory.merge(keep.id, drop.id, now); log(type, `${drop.name} joined into ${keep.name}`, keep.claimedBy); return directoryAdmin(); }
      case 'listing.release': { const x = directory.listing(b.id); const reason = why(b.reason); directory.give(x.id, '', now); log(type, `${x.name}: ${reason}`, x.claimedBy); return directoryAdmin(); }
      case 'person.save': { const x = directory.editDoctor(b.id, fieldsIn(b.fields), now); log(type, x.name); return directoryAdmin(); }
      case 'person.hide': case 'person.show': { const x = directory.doctor(b.id); directory.setDoctorHidden(x.id, type === 'person.hide', now); log(type, x.name); return directoryAdmin(); }
      case 'person.remove': { const x = directory.doctor(b.id); const reason = why(b.reason); if (x.claimedBy) throw new CareError('forbidden'); directory.removeDoctor(x.id, now); log(type, `${x.name}: ${reason}`); return directoryAdmin(); }
      case 'seo': return seo.report(b);
      case 'seo.save': { const path = seo.save(b.path, fieldsIn(b.fields), now); log(type, path); return seo.report(b); }
      case 'seo.text': { const key = seo.saveText(b.key, b.text, now); log(type, key === 'robots' ? 'robots.txt' : 'llms.txt'); return seo.report(b); }
      case 'seo.sitemap': { seo.rebuild(); log(type, 'sitemap.xml'); return seo.report(b); }
      default: throw new CareError('not_found');
    }
  };

  /** What an owner sees and may change about their own public page. */
  const owner = (orgId: string) => { const { listings, doctors } = directory.claimedBy(orgId); return { listings, doctors }; };
  const ownerSave = (orgId: string, b: Body, who: string) => {
    const x = directory.listing(b.id);
    if (x.claimedBy !== orgId) throw new CareError('forbidden');
    directory.edit(x.id, fieldsIn(b.fields), Date.now(), 'owner');
    audit(orgId, who, 'listing.own', x.name);
    return owner(orgId);
  };

  return {
    admin, owner, ownerSave, importNow, page: seo.page, file: seo.file, directory, subs,
    places: () => ({ version: directory.all().version, json: directory.json() }),
    /** One place or doctor, for a phone that opened a link to it. */
    one: (path: string) => {
      const [, kind, slug] = path.split('/');
      const place = kind === 'place' ? directory.bySlug(slug ?? '') : undefined;
      const doctor = kind === 'doctor' ? directory.doctorBySlug(slug ?? '') : undefined;
      if (!place && !doctor) throw new CareError('not_found');
      const mine = place ? [place] : directory.visible().filter((x) => doctor!.places.includes(x.id));
      return directory.packed(mine, place ? directory.visibleDoctors().filter((x) => x.places.includes(place.id)) : [doctor!]);
    },
    hit: (b: Body, from: { ua: string; city: string }) => traffic.record(b, from, Date.now()),
    claim: (b: Body) => { const c = apply.submit(b, Date.now()); return { ok: true, id: c.id }; },
  };
};
export type Site = ReturnType<typeof createSite>;
