import { Ambulance, Bell, CalendarCheck, Droplet, HeartPulse, HelpCircle, Hospital, Pill, Receipt, Share2, Syringe, UsersRound, House, MessageSquareText, Newspaper, Search, Siren, Stethoscope, UserRound } from 'lucide-react';
import type { Lang } from '../../hooks/usePrefs';
import type { NavGroup } from '../shared/Sidebar';

export const careNav = ({ t }: Lang): NavGroup[] => [
  { label: t('Find care', 'চিকিৎসা খুঁজুন'), items: [
    { to: '/care', label: t('Home', 'হোম'), Icon: House, end: true },
    { to: '/care/search', label: t('Doctors', 'ডাক্তার'), Icon: Search },
    { to: '/care/places', label: t('Hospitals and pharmacies', 'হাসপাতাল ও ফার্মেসি'), Icon: Hospital },
    { to: '/care/symptoms', label: t('Which doctor?', 'কোন ডাক্তার?'), Icon: Stethoscope },
    { to: '/care/emergency', label: t('Emergency', 'জরুরি'), Icon: Siren },
    { to: '/care/ambulance', label: t('Ambulance', 'অ্যাম্বুলেন্স'), Icon: Ambulance },
    { to: '/care/blood', label: t('Blood donors', 'রক্তদাতা'), Icon: Droplet },
  ] },
  { label: t('Mine', 'আমার'), items: [
    { to: '/care/health', label: t('My health', 'আমার স্বাস্থ্য'), Icon: HeartPulse },
    { to: '/care/medicines', label: t('Medicine list', 'ওষুধের তালিকা'), Icon: Pill },
    { to: '/care/visits', label: t('Visits', 'ভিজিট'), Icon: CalendarCheck },
    { to: '/care/costs', label: t('Health costs', 'চিকিৎসার খরচ'), Icon: Receipt },
    { to: '/care/vaccines', label: t('Vaccines', 'টিকা'), Icon: Syringe },
    { to: '/care/questions', label: t('Questions to ask', 'জিজ্ঞাসার তালিকা'), Icon: HelpCircle },
    { to: '/care/notes', label: t('Notes from doctors', 'ডাক্তারের নোট'), Icon: MessageSquareText },
    { to: '/care/family', label: t('Family', 'পরিবার'), Icon: UsersRound },
    { to: '/care/share', label: t('Share my record', 'রেকর্ড শেয়ার'), Icon: Share2 },
    { to: '/care/notifications', label: t('Notifications', 'নোটিফিকেশন'), Icon: Bell },
    { to: '/care/feed', label: t('Health feed', 'স্বাস্থ্য ফিড'), Icon: Newspaper },
    { to: '/care/me', label: t('Account', 'অ্যাকাউন্ট'), Icon: UserRound },
  ] },
];
