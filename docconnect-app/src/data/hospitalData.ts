import { AVATARS, type Doctor } from './doctorData';
import { IMG } from './spotlightData';

/** Demo content for the hospital panel. Mirrors doctorData: one module, so no
 *  screen invents its own fixtures. */

export const HOSPITAL = {
  name: 'Nodi General Hospital',
  id: 'GLH-3456',
  role: 'Admin',
  logo: IMG.hospitalExterior,
  cover: IMG.hospitalLobby,
  location: 'Dhanmondi, Dhaka',
  verified: true,
  about:
    'Nodi General Hospital is a multi-specialty tertiary hospital committed to providing advanced healthcare with compassion and excellence. Established 2004, serving over 400,000 patients a year.',
  facts: [
    { value: '250+', label: 'Doctors' },
    { value: '15', label: 'Departments' },
    { value: '24/7', label: 'Emergency' },
    { value: '500+', label: 'Beds' },
  ],
};


export type JobState = 'Active' | 'Draft' | 'Closed';

/** Doctors saved to the talent pool, keyed by the shared doctor records. */
export const SAVED_DOCTOR_IDS = ['rezaul', 'nusrat', 'tania', 'adnan', 'tahmid'];

export interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
  access: 'Admin' | 'Editor' | 'Viewer';
  email: string;
  phone: string;
  department: string;
  joined: string;
  lastActive: string;
  bio: string;
}

export const TEAM: TeamMember[] = [
  { id: 't1', name: 'Dr. Ashraful Islam', avatar: AVATARS.mashrur, role: 'HR Manager', access: 'Admin', email: 'ashraful@greenlife.com', phone: '+880 1711 100200', department: 'Human Resources', joined: 'Jan 2022', lastActive: '2 min ago', bio: 'Leads recruitment and workforce planning across all clinical departments.' },
  { id: 't2', name: 'Nusrat Jahan', avatar: AVATARS.nusrat, role: 'HR Executive', access: 'Editor', email: 'nusrat.hr@greenlife.com', phone: '+880 1711 100201', department: 'Human Resources', joined: 'Mar 2023', lastActive: '1 hr ago', bio: 'Handles applicant screening, interview scheduling and offer letters.' },
  { id: 't3', name: 'Rakib Hasan', avatar: AVATARS.adnan, role: 'HR Executive', access: 'Editor', email: 'rakib@greenlife.com', phone: '+880 1711 100202', department: 'Human Resources', joined: 'Jun 2023', lastActive: 'Yesterday', bio: 'Manages job postings and the locum roster.' },
  { id: 't4', name: 'Sadia Akter', avatar: AVATARS.sadia, role: 'Recruitment Officer', access: 'Viewer', email: 'sadia.r@greenlife.com', phone: '+880 1711 100203', department: 'Administration', joined: 'Sep 2024', lastActive: '3 days ago', bio: 'Coordinates candidate communication and onboarding paperwork.' },
  { id: 't5', name: 'Mahmudul Hasan', avatar: AVATARS.tahmid, role: 'Coordinator', access: 'Viewer', email: 'mahmud@greenlife.com', phone: '+880 1711 100204', department: 'Administration', joined: 'Nov 2024', lastActive: '1 week ago', bio: 'Supports interview logistics and meeting room bookings.' },
];

export const DEPARTMENTS = [
  { id: 'd1', name: 'Cardiology', doctors: 24, open: 2 },
  { id: 'd2', name: 'Medicine', doctors: 38, open: 1 },
  { id: 'd3', name: 'Paediatrics', doctors: 19, open: 0 },
  { id: 'd4', name: 'Orthopaedics', doctors: 16, open: 0 },
  { id: 'd5', name: 'Neurology', doctors: 12, open: 1 },
  { id: 'd6', name: 'Emergency', doctors: 31, open: 4 },
  { id: 'd7', name: 'Anaesthesia', doctors: 21, open: 2 },
  { id: 'd8', name: 'Radiology', doctors: 14, open: 0 },
];


export type PostState = 'Published' | 'Draft';

export interface HospitalPost {
  id: string;
  state: PostState;
  kind: string;
  date: string;
  body: string;
  images: string[];
  likes: number;
}

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export const HOSPITAL_POSTS: HospitalPost[] = [
  {
    id: 'hp1', state: 'Published', kind: 'Department Update', date: daysAgo(6),
    body: 'We are excited to announce the launch of our new Cardiac Cath Lab, equipped with advanced imaging technology and staffed around the clock.',
    images: [IMG.surgery, IMG.hospitalLobby, IMG.ward], likes: 15,
  },
  {
    id: 'hp2', state: 'Published', kind: 'Health Camp', date: daysAgo(33),
    body: 'Our free Diabetes Screening Camp was successfully held at Mirpur Community Centre. Thank you to all 12 volunteer doctors who joined.',
    images: [IMG.camp, IMG.clinician], likes: 10,
  },
  {
    id: 'hp3', state: 'Draft', kind: 'Achievement', date: `Saved ${daysAgo(2)}`,
    body: 'Nodi General Hospital has been awarded national accreditation for patient safety standards.',
    images: [IMG.hospitalExterior], likes: 0,
  },
];

export const POST_KINDS = [
  { id: 'general', name: 'General Update', note: 'News, updates, announcements' },
  { id: 'achievement', name: 'Achievement', note: 'Milestones, awards, success stories' },
  { id: 'camp', name: 'Health Camp', note: 'Camps, awareness, community service' },
  { id: 'department', name: 'Department Update', note: 'New departments, services, facilities' },
];

export interface LocumRequest {
  id: string;
  role: string;
  when: string;
  department: string;
  rate: string;
  responses: number;
  urgent: boolean;
  state: 'Active' | 'Filled' | 'Completed';
  filledBy?: string;
}

export const HOSPITAL_LOCUMS: LocumRequest[] = [
  { id: 'l1', role: 'Cardiologist (On-call)', when: 'Today, 8 PM – Tomorrow, 8 AM', department: 'ICU', rate: '৳ 12,000 / shift', responses: 5, urgent: true, state: 'Active' },
  { id: 'l2', role: 'Medical Officer', when: 'Tomorrow, 9 AM – 5 PM', department: 'Emergency', rate: '৳ 4,500 / shift', responses: 3, urgent: false, state: 'Active' },
  { id: 'l3', role: 'Anaesthesiologist', when: '26 Apr, 8 AM – 2 PM', department: 'Theatre', rate: '৳ 6,000 / shift', responses: 2, urgent: false, state: 'Filled', filledBy: 'Dr. Rezaul Karim' },
  { id: 'l4', role: 'Paediatrician', when: '18 Apr, 8 AM – 8 PM', department: 'Paediatrics', rate: '৳ 5,500 / shift', responses: 6, urgent: false, state: 'Completed', filledBy: 'Dr. Nusrat Jahan' },
];

export interface LocumResponse {
  id: string;
  doctorId: string;
  name: string;
  avatar: string;
  specialty: string;
  years: number;
  location: string;
  respondedAt: string;
  note: string;
  status: 'Pending' | 'Accepted' | 'Declined';
}

/** Who has responded to each open locum request, keyed by request id. */
export const LOCUM_RESPONSES: Record<string, LocumResponse[]> = {
  l1: [
    { id: 'lr1', doctorId: 'tahmid', name: 'Dr. Tahmid Islam', avatar: AVATARS.tahmid, specialty: 'Cardiologist', years: 12, location: 'Sylhet', respondedAt: '25 min ago', note: 'Available for the full overnight shift. ACLS certified.', status: 'Pending' },
    { id: 'lr2', doctorId: 'rezaul', name: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul, specialty: 'Anaesthesiologist', years: 7, location: 'Sylhet', respondedAt: '40 min ago', note: 'Can cover from 10 PM if that helps.', status: 'Pending' },
    { id: 'lr3', doctorId: 'tania', name: 'Dr. Tania Rahman', avatar: AVATARS.tania, specialty: 'Consultant Cardiologist', years: 8, location: 'Dhaka', respondedAt: '1 hr ago', note: 'Done several primary PCI on-call nights here before.', status: 'Accepted' },
    { id: 'lr4', doctorId: 'adnan', name: 'Dr. Adnan Ahmed', avatar: AVATARS.adnan, specialty: 'Orthopedic Surgeon', years: 15, location: 'Chattogram', respondedAt: '2 hrs ago', note: 'Interested, though I would need travel time.', status: 'Declined' },
    { id: 'lr5', doctorId: 'nusrat', name: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, specialty: 'Paediatrician', years: 6, location: 'Dhaka', respondedAt: '3 hrs ago', note: 'Flexible on timing this week.', status: 'Pending' },
  ],
  l2: [
    { id: 'lr6', doctorId: 'mashrur', name: 'Dr. Mashrur Rahman', avatar: AVATARS.mashrur, specialty: 'Cardiologist', years: 5, location: 'Dhaka', respondedAt: '15 min ago', note: 'Available all day tomorrow. ATLS + ACLS.', status: 'Pending' },
    { id: 'lr7', doctorId: 'sadia', name: 'Dr. Sadia Anwar', avatar: AVATARS.sadia, specialty: 'Dermatologist', years: 8, location: 'Dhaka', respondedAt: '1 hr ago', note: 'Can do the morning half.', status: 'Pending' },
    { id: 'lr8', doctorId: 'nusrat', name: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, specialty: 'Paediatrician', years: 6, location: 'Dhaka', respondedAt: '2 hrs ago', note: 'Happy to help in Emergency.', status: 'Pending' },
  ],
};

export const locumResponsesFor = (id: string) => LOCUM_RESPONSES[id] ?? [];

export const HOSPITAL_CONVERSATIONS = [
  { id: 'tania', name: 'Dr. Tania Rahman', avatar: AVATARS.tania, role: 'Consultant Cardiologist', preview: 'Thank you for considering my profile...', time: '10:30 AM', unread: 2, group: 'Applicants' },
  { id: 'tahmid', name: 'Dr. Tahmid Islam', avatar: AVATARS.tahmid, role: 'Cardiologist', preview: 'Yes, 11 AM on the 22nd works for me.', time: '9:45 AM', unread: 1, group: 'Applicants' },
  { id: 'nusrat', name: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, role: 'Paediatrician', preview: 'I have signed the offer letter.', time: 'Yesterday', unread: 0, group: 'Applicants' },
  { id: 'team-hr', name: 'HR Team', avatar: '', role: 'Internal group', preview: 'Meeting at 4 PM today in conference room.', time: 'Yesterday', unread: 0, group: 'Team', isTeam: true },
  { id: 'rezaul', name: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul, role: 'Anaesthesiologist', preview: 'Please check your email for details.', time: '2 days ago', unread: 0, group: 'Applicants' },
];

/** Advanced doctor-search filter definitions, rendered in a sheet. */
export const SEARCH_FILTERS = {
  specialities: ['Cardiology', 'Medicine', 'Paediatrics', 'Orthopaedics', 'Neurology', 'Anaesthesia', 'Dermatology'],
  experience: ['0-2 Years', '2-5 Years', '5-10 Years', '10+ Years'],
  locations: ['Dhaka, Bangladesh', 'Chattogram, Bangladesh', 'Sylhet, Bangladesh', 'Rajshahi, Bangladesh'],
  availability: ['Open to Opportunities', 'Open to Locum / Part-time', 'Any status'],
  sort: ['Most Relevant', 'Most Experienced', 'Recently Active', 'Nearest'],
};

export const savedDoctors = (all: Doctor[]) => all.filter((d) => SAVED_DOCTOR_IDS.includes(d.id));


/** Department accent + glyph, so a list of jobs reads by department at a
 *  glance instead of repeating the same hospital photo on every row. */
export const DEPARTMENT_ACCENT: Record<string, { tint: string; glyph: string }> = {
  Cardiology: { tint: 'rose', glyph: 'heart' },
  Medicine: { tint: 'blue', glyph: 'stethoscope' },
  Paediatrics: { tint: 'amber', glyph: 'baby' },
  Orthopaedics: { tint: 'teal', glyph: 'bone' },
  Neurology: { tint: 'slate', glyph: 'brain' },
  Emergency: { tint: 'red', glyph: 'siren' },
  Anaesthesia: { tint: 'teal', glyph: 'syringe' },
  Radiology: { tint: 'slate', glyph: 'scan' },
};

export const departmentAccent = (name: string) =>
  DEPARTMENT_ACCENT[name] ?? { tint: 'slate', glyph: 'stethoscope' };

