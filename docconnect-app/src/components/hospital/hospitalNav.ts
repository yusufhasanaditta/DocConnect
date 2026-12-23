import {
  Activity, Bell, ClipboardList, Bookmark, Building2, CalendarCheck, ChartNoAxesCombined, FileText, KanbanSquare, LayoutDashboard,
  MessageCircle, Network, PenLine, Search, Settings, Stethoscope, Users,
} from 'lucide-react';
import type { NavGroup } from '../shared/Sidebar';

export const HOSPITAL_NAV: NavGroup[] = [
  { label: 'Patients', items: [
    { to: '/hospital/clinic', label: 'Clinic workspace', Icon: ClipboardList },
  ] },
  { label: 'Hiring', items: [
    { to: '/hospital', label: 'Dashboard', Icon: LayoutDashboard, end: true },
    { to: '/hospital/jobs', label: 'Jobs', Icon: FileText },
    { to: '/hospital/pipeline', label: 'Pipeline', Icon: KanbanSquare },
    { to: '/hospital/interviews', label: 'Interviews', Icon: CalendarCheck },
    { to: '/hospital/locum', label: 'Locum board', Icon: Stethoscope },
  ] },
  { label: 'Doctors', items: [
    { to: '/hospital/doctors', label: 'Find doctors', Icon: Search },
    { to: '/hospital/talent-pool', label: 'Talent pool', Icon: Bookmark },
    { to: '/hospital/directory', label: 'Directory', Icon: Network },
    { to: '/hospital/messages', label: 'Messages', Icon: MessageCircle },
    { to: '/hospital/notifications', label: 'Notifications', Icon: Bell },
  ] },
  { label: 'Hospital', items: [
    { to: '/hospital/live', label: 'Live status', Icon: Activity },
    { to: '/hospital/posts', label: 'Posts', Icon: PenLine },
    { to: '/hospital/analytics', label: 'Analytics', Icon: ChartNoAxesCombined },
    { to: '/hospital/departments', label: 'Departments', Icon: Building2 },
    { to: '/hospital/team', label: 'Team', Icon: Users },
    { to: '/hospital/settings', label: 'Settings', Icon: Settings },
  ] },
];
