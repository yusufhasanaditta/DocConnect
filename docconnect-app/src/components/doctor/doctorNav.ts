import {
  Award, Banknote, Building2, ChartNoAxesColumn, ChartNoAxesCombined, FlaskConical, MapPinned, Bell, Bookmark, Briefcase, CalendarDays, FileBadge, Home, Pill, MessageCircle, Network, Send, Settings,
  ShieldAlert, Stethoscope, ToggleRight, UserRoundCheck, Users,
} from 'lucide-react';
import type { NavGroup } from '../shared/Sidebar';

export const DOCTOR_NAV: NavGroup[] = [
  { label: 'Network', items: [
    { to: '/app', label: 'Home', Icon: Home, end: true },
    { to: '/app/network', label: 'My network', Icon: Users },
    { to: '/app/directory', label: 'Directory', Icon: Network },
    { to: '/app/messages', label: 'Messages', Icon: MessageCircle },
    { to: '/app/notifications', label: 'Notifications', Icon: Bell },
  ] },
  { label: 'Patients', items: [
    { to: '/app/patients', label: 'Queue', Icon: UserRoundCheck },
    { to: '/app/labs', label: 'Lab reports', Icon: FlaskConical },
    { to: '/app/medicines', label: 'Medicines', Icon: Pill },
    { to: '/app/referrals', label: 'Referrals', Icon: Send },
    { to: '/app/chambers', label: 'Chambers', Icon: MapPinned },
    { to: '/app/clinic', label: 'My clinic', Icon: Building2 },
    { to: '/app/practice', label: 'Practice numbers', Icon: ChartNoAxesColumn },
    { to: '/app/safety', label: 'Safety', Icon: ShieldAlert },
  ] },
  { label: 'Work', items: [
    { to: '/app/jobs', label: 'Jobs', Icon: Briefcase },
    { to: '/app/locum', label: 'Locum board', Icon: Stethoscope },
    { to: '/app/insights', label: 'Post insights', Icon: ChartNoAxesCombined },
    { to: '/app/schedule', label: 'Schedule', Icon: CalendarDays },
    { to: '/app/pay', label: 'Shift pay', Icon: Banknote },
  ] },
  { label: 'My record', items: [
    { to: '/app/renewals', label: 'Renewals', Icon: FileBadge },
    { to: '/app/cme', label: 'CME credits', Icon: Award },
    { to: '/app/availability', label: 'Availability', Icon: ToggleRight },
    { to: '/app/saved', label: 'Saved', Icon: Bookmark },
    { to: '/app/settings', label: 'Settings', Icon: Settings },
  ] },
];
