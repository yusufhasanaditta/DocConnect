import {
  Ambulance, BedDouble, Building2, FlaskConical, History, LayoutDashboard, MonitorUp, Pill, Receipt, UserPlus, UsersRound,
  type LucideIcon,
} from 'lucide-react';
import type { Pair } from '../../data/careData';
import type { Area, Module, Org, Post } from '../../lib/clinicTypes';

export interface OpsPage { path: string; label: Pair; Icon: LucideIcon; areas: Area[]; module?: Module }
/** Every screen of the clinic workspace and who may open it. */
export const OPS_PAGES: OpsPage[] = [
  { path: 'front', label: ['Front desk', 'ফ্রন্ট ডেস্ক'], Icon: UserPlus, areas: ['desk'] },
  { path: 'screen', label: ['Queue screen', 'লাইনের স্ক্রিন'], Icon: MonitorUp, areas: ['desk'] },
  { path: 'billing', label: ['Billing', 'বিলিং'], Icon: Receipt, areas: ['money'] },
  { path: 'lab', label: ['Lab', 'ল্যাব'], Icon: FlaskConical, areas: ['lab', 'sign'], module: 'lab' },
  { path: 'pharmacy', label: ['Pharmacy', 'ফার্মেসি'], Icon: Pill, areas: ['pharmacy'], module: 'pharmacy' },
  { path: 'ambulance', label: ['Ambulances', 'অ্যাম্বুলেন্স'], Icon: Ambulance, areas: ['ambulance'], module: 'ambulance' },
  { path: 'wards', label: ['Wards and beds', 'ওয়ার্ড ও বেড'], Icon: BedDouble, areas: ['care'] },
  { path: 'people', label: ['People', 'কর্মী ও ডাক্তার'], Icon: UsersRound, areas: ['setup'] },
  { path: 'setup', label: ['Clinic setup', 'ক্লিনিক সেটআপ'], Icon: Building2, areas: ['setup'] },
  { path: 'audit', label: ['Activity log', 'কাজের লগ'], Icon: History, areas: ['setup'] },
];
export const OVERVIEW: OpsPage = { path: '', label: ['Today', 'আজ'], Icon: LayoutDashboard, areas: [] };
export const pagesFor = (post: Post, org: Org) => [OVERVIEW, ...OPS_PAGES.filter((x) => x.areas.some((a) => post.areas.includes(a)) && (!x.module || org.modules.includes(x.module)))];
