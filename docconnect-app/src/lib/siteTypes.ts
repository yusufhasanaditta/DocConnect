import type { AreaId } from '../data/careData.ts';
import type { Module, OrgKind, Plan } from './clinicTypes.ts';
import type { DirectoryDoctor, Listing } from './directory.ts';

/** What the site admin reads about the business and the public site. */

export const PAY_METHODS = ['bkash', 'nagad', 'bank', 'card', 'cash'] as const;
export type PayMethod = (typeof PAY_METHODS)[number];
export interface SubPayment { id: string; orgId: string; amount: number; method: PayMethod; txn: string; paidOn: string; months: number; plan: Plan; modules: Module[]; by: string; at: number; isSample: boolean }
/** One organisation's own dates. The plan itself lives with the organisation. */
export interface SubTerm { orgId: string; starts: string; ends: string; state: 'on' | 'paused' | 'cancelled'; pausedOn: string; autoRenew: boolean; note: string }
export const SUB_STATUS = ['active', 'free', 'unpaid', 'paused', 'expired', 'cancelled'] as const;
export type SubStatus = (typeof SUB_STATUS)[number];
export interface SubRow extends SubTerm { name: string; kind: OrgKind; area: AreaId; district: string; plan: Plan; modules: Module[]; price: number; monthly: number; status: SubStatus; payments: SubPayment[] }

export const APPLY_KINDS = ['hospital', 'clinic', 'doctor', 'pharmacy', 'ambulance', 'job'] as const;
export type ApplyKind = (typeof APPLY_KINDS)[number];
export type ApplyStatus = 'pending' | 'approved' | 'rejected';
export interface Claim {
  id: string; about: 'listing' | 'doctor' | 'join' | 'remove'; targetId: string; name: string; phone: string; role: string; regNo: string; note: string; specialty: string;
  status: ApplyStatus; reason: string; by: string; at: number; decidedAt: number; orgId: string;
}
export interface Application {
  id: string; from: 'org' | 'claim' | 'job'; kind: ApplyKind; about: Claim['about'] | 'account' | 'job'; title: string; person: string; phone: string; regNo: string; note: string;
  status: ApplyStatus; reason: string; by: string; at: number; decidedAt: number; targetId: string; targetSlug: string; isSample: boolean;
}

export interface Count { key: string; name: string; n: number }
export interface TrafficDay { day: string; visits: number; visitors: number; fresh: number; views: number; android: number; ios: number; web: number; installs: number; signups: number; appointments: number; searches: number; mapSearches: number; emergencies: number }
export interface Window { visits: number; visitors: number; fresh: number }
export interface TrafficReport {
  from: string; to: string; since: string; live: number; all: Window; today: Window; week: Window; month: Window; range: Window; days: TrafficDay[];
  pages: Count[]; sources: Count[]; devices: Count[]; browsers: Count[]; cities: Count[]; downloadPages: Count[]; versions: Count[]; doctors: Count[]; places: Count[]; specialties: Count[];
  isSample: boolean;
}
export interface FunnelMonth { month: string; visitors: number; signups: number; applications: number; paid: number }

export interface SeoFields { title: string; titleBn: string; description: string; keywords: string; canonical: string; robots: string; image: string }
export const NO_SEO: SeoFields = { title: '', titleBn: '', description: '', keywords: '', canonical: '', robots: '', image: '' };
export interface SeoPage { path: string; name: string; group: 'page' | 'district' | 'place' | 'doctor'; own: SeoFields; used: SeoFields; types: string[]; issues: string[]; twin: 'exists' | 'missing' | 'stale' }
export interface SeoReport {
  siteUrl: string; pages: SeoPage[]; found: number; counts: Record<SeoPage['group'], number>; indexed: number;
  sitemap: { urls: number; at: number; isStale: boolean }; robots: { text: string; isOwn: boolean }; llms: { text: string; isOwn: boolean };
  schema: { type: string; pages: number }[]; broken: { from: string; to: string }[]; missing: { path: string; issue: string }[]; issueCounts: { issue: string; n: number }[]; images: { checked: number; problems: { file: string; line: number }[] };
  search: { connected: false };
}

export interface ImportRun { id: string; at: number; by: string; asOf: string; places: { added: number; changed: number; same: number; skipped: number }; doctors: { added: number; changed: number; same: number; skipped: number } }
export interface DirectoryAdmin {
  listings: Listing[]; doctors: DirectoryDoctor[]; runs: ImportRun[]; twins: [string, string][];
  collected: { asOf: string; places: number; doctors: number };
}
export interface AppsReport { list: Application[]; funnel: FunnelMonth[]; isSample: boolean }
/** Shown once after a yes, when an account had to be made. */
export interface ClaimDone { phone: string; username: string; password: string; url: string; smsId: string }
