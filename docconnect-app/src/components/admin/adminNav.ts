import {
  BadgeCheck, BadgeDollarSign, Building2, CalendarDays, ChartNoAxesCombined, FileText, Flag, FlaskConical, LayoutDashboard, Eye, Inbox, LifeBuoy, ListPlus, MapPinned, SearchCheck, Megaphone, MessageSquareText,
  Pill, ScrollText, Settings, ShieldAlert, ShieldCheck, Siren, Stethoscope, Users, Wallet, type LucideIcon,
} from 'lucide-react';
import type { Pair } from '../../data/careData';

export interface NavItem { to: string; end?: boolean; label: Pair; Icon: LucideIcon; /** Which live count is shown beside it. */ count?: 'checking' | 'calls' | 'meds' | 'sms' | 'apps' }
export interface NavGroup { label: Pair; items: NavItem[]; /** Pages that still run on invented records; hidden on a real server. */ isSample?: boolean }

export const NAV: NavGroup[] = [
  { label: ['Dashboard', 'ড্যাশবোর্ড'], items: [
    { to: '/admin', end: true, label: ['Overview', 'এক নজরে'], Icon: LayoutDashboard },
    { to: '/admin/reports', label: ['Reports', 'রিপোর্ট'], Icon: ChartNoAxesCombined },
  ] },
  { label: ['People and places', 'মানুষ ও প্রতিষ্ঠান'], items: [
    { to: '/admin/hospitals', label: ['Hospitals', 'হাসপাতাল'], Icon: Building2, count: 'checking' },
    { to: '/admin/doctors', label: ['Doctors', 'ডাক্তার'], Icon: Stethoscope },
    { to: '/admin/patients', label: ['Patients', 'রোগী'], Icon: Users },
  ] },
  { label: ['Business and site', 'ব্যবসা ও সাইট'], items: [
    { to: '/admin/subscriptions', label: ['Subscriptions', 'সাবস্ক্রিপশন'], Icon: BadgeDollarSign },
    { to: '/admin/applications', label: ['Applications', 'আবেদন'], Icon: Inbox, count: 'apps' },
    { to: '/admin/visitors', label: ['Visitors and app', 'ভিজিটর ও অ্যাপ'], Icon: Eye },
    { to: '/admin/directory', label: ['Public directory', 'পাবলিক তালিকা'], Icon: MapPinned },
    { to: '/admin/seo', label: ['SEO and AI search', 'এসইও ও এআই সার্চ'], Icon: SearchCheck },
  ] },
  { label: ['Daily work', 'প্রতিদিনের কাজ'], items: [
    { to: '/admin/appointments', label: ['Appointments', 'অ্যাপয়েন্টমেন্ট'], Icon: CalendarDays },
    { to: '/admin/payments', label: ['Payments', 'পেমেন্ট ও আয়'], Icon: Wallet },
    { to: '/admin/pharmacy', label: ['Pharmacy', 'ফার্মেসি'], Icon: Pill },
    { to: '/admin/emergency', label: ['Emergency', 'জরুরি ও অ্যাম্বুলেন্স'], Icon: Siren, count: 'calls' },
  ] },
  { label: ['Control', 'নিয়ন্ত্রণ'], items: [
    { to: '/admin/roles', label: ['Users and roles', 'ব্যবহারকারী ও ভূমিকা'], Icon: ShieldCheck },
    { to: '/admin/activity', label: ['Activity log', 'কাজের লগ'], Icon: ScrollText },
    { to: '/admin/medicines', label: ['Medicine list', 'ওষুধের তালিকা'], Icon: ListPlus, count: 'meds' },
    { to: '/admin/messages', label: ['Text messages', 'এসএমএস'], Icon: MessageSquareText, count: 'sms' },
    { to: '/admin/settings', label: ['Settings', 'সেটিংস'], Icon: Settings },
  ] },
  { label: ['Sample pages', 'নমুনা পাতা'], isSample: true, items: [
    { to: '/admin/verifications', label: ['Verifications', 'যাচাই'], Icon: BadgeCheck },
    { to: '/admin/analytics', label: ['Growth', 'বৃদ্ধি'], Icon: ChartNoAxesCombined },
    { to: '/admin/network/doctors', label: ['Doctor network', 'ডাক্তার নেটওয়ার্ক'], Icon: Stethoscope },
    { to: '/admin/network/hospitals', label: ['Hiring hospitals', 'নিয়োগদাতা হাসপাতাল'], Icon: Building2 },
    { to: '/admin/jobs', label: ['Jobs', 'চাকরি'], Icon: FileText },
    { to: '/admin/content', label: ['Posts', 'পোস্ট'], Icon: ScrollText },
    { to: '/admin/moderation', label: ['Reported posts', 'রিপোর্ট করা পোস্ট'], Icon: Flag },
    { to: '/admin/risk', label: ['Risk', 'ঝুঁকি'], Icon: ShieldAlert },
    { to: '/admin/revenue', label: ['Sample revenue', 'নমুনা আয়'], Icon: Wallet },
    { to: '/admin/announcements', label: ['Announcements', 'ঘোষণা'], Icon: Megaphone },
    { to: '/admin/support', label: ['Support', 'সহায়তা'], Icon: LifeBuoy },
    { to: '/admin/experiments', label: ['Experiments', 'পরীক্ষা'], Icon: FlaskConical },
  ] },
];
