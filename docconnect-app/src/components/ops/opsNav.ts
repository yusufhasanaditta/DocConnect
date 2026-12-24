import {
  Ambulance, BedDouble, Building2, CreditCard, FlaskConical, HeartPulse, History, LayoutDashboard, MessageSquareText, MonitorUp, Pill, Receipt, UserPlus, UsersRound, Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { Pair } from '../../data/careData';
import { JOB_IDS } from '../../data/plans';
import type { Area, Job, Module, Org, Post } from '../../lib/clinicTypes';

export interface OpsPage { path: string; label: Pair; Icon: LucideIcon; areas: Area[]; module?: Module; /** Only the one who owns the place. */ main?: boolean; /** Needs doctors, so a lone pharmacy or ambulance service has no use for it. */ clinic?: boolean }
/** Every screen of the clinic workspace and who may open it. */
export const OPS_PAGES: OpsPage[] = [
  { path: 'front', label: ['Front desk', 'ফ্রন্ট ডেস্ক'], Icon: UserPlus, areas: ['desk'], clinic: true },
  { path: 'pharmacy', label: ['Pharmacy', 'ফার্মেসি'], Icon: Pill, areas: ['pharmacy'], module: 'pharmacy' },
  { path: 'lab', label: ['Lab', 'ল্যাব'], Icon: FlaskConical, areas: ['lab', 'sign'], module: 'lab' },
  { path: 'wards', label: ['Wards', 'ওয়ার্ড'], Icon: BedDouble, areas: ['care', 'desk'], clinic: true },
  { path: 'billing', label: ['Billing', 'বিলিং'], Icon: Receipt, areas: ['money'], clinic: true },
  { path: 'accounts', label: ['Accounts', 'হিসাব'], Icon: Wallet, areas: ['books'] },
  { path: 'screen', label: ['Queue screen', 'লাইনের স্ক্রিন'], Icon: MonitorUp, areas: ['desk', 'lab', 'pharmacy'] },
  { path: 'ambulance', label: ['Ambulances', 'অ্যাম্বুলেন্স'], Icon: Ambulance, areas: ['ambulance'], module: 'ambulance' },
  { path: 'people', label: ['People', 'কর্মী ও ডাক্তার'], Icon: UsersRound, areas: ['setup'] },
  { path: 'messages', label: ['Messages sent', 'পাঠানো বার্তা'], Icon: MessageSquareText, areas: ['desk', 'setup'] },
  { path: 'setup', label: ['Setup', 'সেটআপ'], Icon: Building2, areas: ['setup'] },
  { path: 'plans', label: ['Plan and parts', 'প্ল্যান ও অংশ'], Icon: CreditCard, areas: ['setup'], main: true },
  { path: 'audit', label: ['Activity log', 'কাজের লগ'], Icon: History, areas: ['setup'] },
];
export const OVERVIEW: OpsPage = { path: '', label: ['Today', 'আজ'], Icon: LayoutDashboard, areas: [] };
/** With no wards bought, a nurse still measures people before the doctor. */
const VITALS: OpsPage = { path: 'wards', label: ['Vitals', 'ভাইটাল'], Icon: HeartPulse, areas: ['care'] };
export const isClinic = (org: Org) => org.kind === 'clinic' || org.kind === 'hospital';
export const pagesFor = (post: Post, org: Org) => [OVERVIEW, ...OPS_PAGES.filter((x) => x.areas.some((a) => post.areas.includes(a)) && (!x.module || org.modules.includes(x.module)) && (!x.main || post.main) && (!x.clinic || isClinic(org)) && (x.path !== 'wards' || org.modules.includes('wards') || post.areas.includes('care')))].map((x) => (x.path === 'wards' && !org.modules.includes('wards') ? VITALS : x));

const HOME: Partial<Record<Job, string>> = { reception: 'front', assistant: 'front', nurse: 'wards', lab: 'lab', pathologist: 'lab', pharmacist: 'pharmacy', accountant: 'accounts' };
/** Where a job starts its day. A driver has an app of their own. */
export const homeOf = (job?: Job) => (job === 'driver' ? '/drive' : job && HOME[job] ? `/desk/${HOME[job]}` : '/desk');

const JOB_PART: Partial<Record<Job, Module>> = { lab: 'lab', pathologist: 'lab', pharmacist: 'pharmacy', driver: 'ambulance' };
/** Jobs this place can give. A part it has not bought is never mentioned. */
export const jobsFor = (org: Org, main?: boolean) => JOB_IDS.filter((j) => (j !== 'admin' || main) && (!JOB_PART[j] || org.modules.includes(JOB_PART[j])));
