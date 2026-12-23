import { AVATARS, type Doctor } from './doctorData';
import { addDays, toDateKey } from '../lib/schedule';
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

export const OVERVIEW = [
  { value: '23', label: 'Active Jobs', tint: 'orange', to: '/hospital/jobs' },
  { value: '156', label: 'Applications', tint: 'blue', to: '/hospital/jobs' },
  { value: '28', label: 'Shortlisted', tint: 'green', to: '/hospital/jobs' },
  { value: '9', label: 'Hired', tint: 'green', to: '/hospital/analytics' },
];

export type JobState = 'Active' | 'Draft' | 'Closed';

export interface HospitalJob {
  id: string;
  title: string;
  department: string;
  type: 'Full-time' | 'Part-time' | 'Locum';
  location: string;
  state: JobState;
  posted: string;
  applications: number;
  shortlisted: number;
  interview: number;
  hired: number;
  /** yyyy-mm-dd, for jobs posted in the app. */
  deadline?: string;
  experience: string;
  qualification: string;
  vacancies: number;
  salary: string;
  overview: string;
  requirements: string[];
  responsibilities: string[];
}

export const HOSPITAL_JOBS: HospitalJob[] = [
  {
    id: 'h1', title: 'Consultant Cardiologist', department: 'Cardiology', type: 'Full-time',
    location: 'Dhaka', state: 'Active', posted: '20 Apr 2026',
    applications: 23, shortlisted: 8, interview: 2, hired: 1,
    experience: '5+ Years', qualification: 'FCPS / MD / D-Card', vacancies: 2, salary: 'Negotiable',
    overview: 'We are expanding our Cardiology department and seeking an experienced Consultant Cardiologist for our new Cardiac Cath Lab.',
    requirements: ['MBBS with MD/FCPS in Cardiology', 'Minimum 5 years post-fellowship experience', 'Valid BMDC registration', 'Interventional experience preferred'],
    responsibilities: ['Lead cath lab procedures', 'Manage CCU admissions', 'Supervise registrars and trainees', 'Participate in the on-call rota'],
  },
  {
    id: 'h2', title: 'Medical Officer', department: 'Emergency', type: 'Full-time',
    location: 'Dhaka', state: 'Active', posted: '18 Apr 2026',
    applications: 18, shortlisted: 5, interview: 1, hired: 0,
    experience: '1+ Years', qualification: 'MBBS', vacancies: 4, salary: '৳ 75,000 / month',
    overview: 'Emergency Department seeking Medical Officers for rotating shifts across a 24/7 service.',
    requirements: ['MBBS with valid BMDC registration', 'ACLS certification preferred', 'Willing to work rotating shifts'],
    responsibilities: ['Assess and stabilise emergency presentations', 'Coordinate with on-call consultants', 'Maintain accurate case records'],
  },
  {
    id: 'h3', title: 'Registrar – Medicine', department: 'Medicine', type: 'Full-time',
    location: 'Chattogram', state: 'Draft', posted: 'Created 15 Apr 2026',
    applications: 12, shortlisted: 3, interview: 0, hired: 0,
    experience: '3+ Years', qualification: 'MBBS / FCPS Part-1', vacancies: 1, salary: 'Negotiable',
    overview: 'Registrar post supporting inpatient care, emergency admissions and junior doctor supervision.',
    requirements: ['MBBS with FCPS Part-1', 'Three years post-graduation experience'],
    responsibilities: ['Supervise ward rounds', 'Manage emergency admissions', 'Mentor interns'],
  },
  {
    id: 'h4', title: 'Specialist – Paediatrics', department: 'Paediatrics', type: 'Part-time',
    location: 'Dhaka', state: 'Closed', posted: '02 Mar 2026',
    applications: 31, shortlisted: 9, interview: 4, hired: 2,
    experience: '4+ Years', qualification: 'FCPS (Paediatrics)', vacancies: 2, salary: 'Negotiable',
    overview: 'Paediatric specialist for outpatient clinics three days a week.',
    requirements: ['FCPS or equivalent in Paediatrics', 'Neonatal experience preferred'],
    responsibilities: ['Run paediatric OPD clinics', 'Support the neonatal unit'],
  },
  {
    id: 'h5', title: 'Anaesthesiologist (Locum)', department: 'Anaesthesia', type: 'Locum',
    location: 'Dhaka', state: 'Active', posted: '22 Apr 2026',
    applications: 9, shortlisted: 2, interview: 1, hired: 0,
    experience: '2+ Years', qualification: 'MBBS / DA', vacancies: 2, salary: '৳ 4,500 / shift',
    overview: 'Locum anaesthesia cover for elective theatre lists.',
    requirements: ['DA or MD in Anaesthesiology', 'Valid BMDC registration'],
    responsibilities: ['Provide anaesthesia for elective lists', 'Pre-operative assessment'],
  },
];

export type Stage = 'Applied' | 'Shortlisted' | 'Interview' | 'Offered' | 'Hired' | 'Rejected';

export const PIPELINE_STAGES: Stage[] = ['Applied', 'Shortlisted', 'Interview', 'Offered', 'Hired'];

export interface Applicant {
  id: string;
  jobId: string;
  name: string;
  avatar: string;
  specialty: string;
  years: number;
  location: string;
  appliedOn: string;
  stage: Stage;
  bmdc: string;
  about: string;
  resume: string;
}

export const APPLICANTS: Applicant[] = [
  { id: 'ap1', jobId: 'h1', name: 'Dr. Tania Rahman', avatar: AVATARS.tania, specialty: 'Consultant Cardiologist', years: 8, location: 'Dhaka', appliedOn: '20 Apr 2026', stage: 'Shortlisted', bmdc: 'A-224551', about: 'Interventional cardiologist with a focus on primary PCI and structural heart disease.', resume: 'Tania_Rahman_CV.pdf' },
  { id: 'ap2', jobId: 'h1', name: 'Dr. Tahmid Islam', avatar: AVATARS.tahmid, specialty: 'Cardiologist', years: 12, location: 'Sylhet', appliedOn: '19 Apr 2026', stage: 'Interview', bmdc: 'A-118902', about: 'Leads the interventional cardiology unit at Jonaki City Hospital, Sylhet.', resume: 'Tahmid_Islam_CV.pdf' },
  { id: 'ap3', jobId: 'h1', name: 'Dr. Adnan Ahmed', avatar: AVATARS.adnan, specialty: 'Orthopedic Surgeon', years: 15, location: 'Chattogram', appliedOn: '19 Apr 2026', stage: 'Applied', bmdc: 'A-093117', about: 'Fifteen years in orthopaedic and arthroscopic surgery.', resume: 'Adnan_Ahmed_CV.pdf' },
  { id: 'ap4', jobId: 'h1', name: 'Dr. Sadia Anwar', avatar: AVATARS.sadia, specialty: 'Dermatologist', years: 8, location: 'Dhaka', appliedOn: '18 Apr 2026', stage: 'Applied', bmdc: 'A-160284', about: 'Clinical dermatology, cosmetic procedures and laser therapy.', resume: 'Sadia_Anwar_CV.pdf' },
  { id: 'ap5', jobId: 'h1', name: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, specialty: 'Paediatrician', years: 6, location: 'Dhaka', appliedOn: '18 Apr 2026', stage: 'Hired', bmdc: 'A-201338', about: 'Paediatric respiratory research and general paediatrics.', resume: 'Nusrat_Jahan_CV.pdf' },
  { id: 'ap6', jobId: 'h2', name: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul, specialty: 'Anaesthesiologist', years: 7, location: 'Sylhet', appliedOn: '17 Apr 2026', stage: 'Shortlisted', bmdc: 'A-176420', about: 'Theatre and ICU anaesthesia across elective and emergency lists.', resume: 'Rezaul_Karim_CV.pdf' },
  { id: 'ap7', jobId: 'h2', name: 'Dr. Mashrur Rahman', avatar: AVATARS.mashrur, specialty: 'Cardiologist', years: 5, location: 'Dhaka', appliedOn: '16 Apr 2026', stage: 'Rejected', bmdc: 'A-255019', about: 'Emergency medicine with ACLS and ATLS certification.', resume: 'Mashrur_Rahman_CV.pdf' },
];

export interface Interview {
  id: string;
  applicantId: string;
  name: string;
  avatar: string;
  role: string;
  /** YYYY-MM-DD and HH:mm. */
  date: string;
  time: string;
  duration: string;
  mode: 'Online' | 'In person';
  link: string;
  reminder: string;
  notes: string;
  /** Doctor ids on the panel. */
  interviewers: string[];
  status: 'Scheduled' | 'Completed';
}

export const INTERVIEWS: Interview[] = [
  {
    id: 'iv1', applicantId: 'ap2', name: 'Dr. Tahmid Islam', avatar: AVATARS.tahmid,
    role: 'Consultant Cardiologist · 12 yrs · Sylhet', date: toDateKey(addDays(new Date(), 3)), time: '11:00',
    duration: '45 mins', mode: 'Online', link: 'https://meet.docconnect.com/abc-def-ghj',
    reminder: '1 hour before',
    notes: 'Please discuss experience in cardiac ICU and interventional cases.',
    interviewers: ['sadia', 'tahmid', 'adnan'], status: 'Scheduled',
  },
  {
    id: 'iv2', applicantId: 'ap6', name: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul,
    role: 'Anaesthesiologist · 7 yrs · Sylhet', date: toDateKey(addDays(new Date(), 5)), time: '15:30',
    duration: '30 mins', mode: 'In person', link: 'Board Room, Level 4',
    reminder: '1 day before',
    notes: 'Bring the theatre rota to discuss shift preferences.',
    interviewers: ['sadia', 'tahmid', 'adnan'], status: 'Scheduled',
  },
];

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

export const ANALYTICS = {
  kpis: [
    { value: '156', label: 'Total Applications', delta: '+18.5%', up: true },
    { value: '28', label: 'Shortlisted', delta: '+12.3%', up: true },
    { value: '9', label: 'Hired', delta: '+8.2%', up: true },
    { value: '6.2', label: 'Avg. Days to Hire', delta: '-10.3%', up: false },
  ],
  /** Applications per week across the month, for the trend line. */
  series: [22, 18, 31, 27, 44, 38, 52, 61, 48, 66, 72, 69],
  labels: ['1 Apr', '8 Apr', '15 Apr', '22 Apr', '30 Apr'],
  topSpecialities: [
    { name: 'Cardiologist', value: 45 },
    { name: 'Medical Officer', value: 38 },
    { name: 'Paediatrician', value: 32 },
    { name: 'Anaesthesiologist', value: 28 },
    { name: 'Neurologist', value: 17 },
  ],
  sources: [
    { name: 'Job search', value: 62 },
    { name: 'Direct invite', value: 21 },
    { name: 'Talent pool', value: 17 },
  ],
};

export type PostState = 'Published' | 'Draft';

export interface HospitalPost {
  id: string;
  state: PostState;
  kind: string;
  date: string;
  body: string;
  images: string[];
  likes: number;
  comments: number;
}

export const HOSPITAL_POSTS: HospitalPost[] = [
  {
    id: 'hp1', state: 'Published', kind: 'Department Update', date: '20 Apr 2026',
    body: 'We are excited to announce the launch of our new Cardiac Cath Lab, equipped with advanced imaging technology and staffed around the clock.',
    images: [IMG.surgery, IMG.hospitalLobby, IMG.ward], likes: 126, comments: 18,
  },
  {
    id: 'hp2', state: 'Published', kind: 'Health Camp', date: '15 Apr 2026',
    body: 'Our free Diabetes Screening Camp was successfully held at Mirpur Community Centre. Thank you to all 12 volunteer doctors who joined.',
    images: [IMG.camp, IMG.clinician], likes: 93, comments: 12,
  },
  {
    id: 'hp3', state: 'Draft', kind: 'Achievement', date: 'Saved 24 Apr 2026',
    body: 'Nodi General Hospital has been awarded national accreditation for patient safety standards.',
    images: [IMG.hospitalExterior], likes: 0, comments: 0,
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

export const HOSPITAL_NOTIFICATIONS = [
  { id: 'n1', kind: 'application' as const, text: 'New application received for Consultant Cardiologist', time: '2 min ago', unread: true, to: '/hospital/jobs/h1/pipeline' },
  { id: 'n2', kind: 'invite' as const, text: 'Dr. Adnan Ahmed accepted your invitation for Medical Officer', time: '15 min ago', unread: true, to: '/hospital/jobs/h2/pipeline' },
  { id: 'n3', kind: 'interview' as const, text: 'Interview scheduled with Dr. Tania Rahman', time: '1 hr ago', unread: true, to: '/hospital/interviews' },
  { id: 'n4', kind: 'job' as const, text: 'Your job post "Registrar – Medicine" is expiring in 3 days', time: '2 hrs ago', unread: false, to: '/hospital/jobs' },
  { id: 'n5', kind: 'message' as const, text: 'Dr. Nusrat Jahan sent you a message', time: '3 hrs ago', unread: false, to: '/hospital/messages' },
  { id: 'n6', kind: 'system' as const, text: 'Your hospital profile verification is complete', time: '1 day ago', unread: false, to: '/hospital/profile' },
];

/** Advanced doctor-search filter definitions, rendered in a sheet. */
export const SEARCH_FILTERS = {
  specialities: ['Cardiology', 'Medicine', 'Paediatrics', 'Orthopaedics', 'Neurology', 'Anaesthesia', 'Dermatology'],
  experience: ['0-2 Years', '2-5 Years', '5-10 Years', '10+ Years'],
  locations: ['Dhaka, Bangladesh', 'Chattogram, Bangladesh', 'Sylhet, Bangladesh', 'Rajshahi, Bangladesh'],
  availability: ['Open to Opportunities', 'Open to Locum / Part-time', 'Any status'],
  sort: ['Most Relevant', 'Most Experienced', 'Recently Active', 'Nearest'],
};

export const stageTone: Record<Stage, string> = {
  Applied: 'info',
  Shortlisted: 'warning',
  Interview: 'accent',
  Offered: 'info',
  Hired: 'success',
  Rejected: 'danger',
};

export const applicantsFor = (jobId: string) => APPLICANTS.filter((a) => a.jobId === jobId);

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

/** Days left before a posting closes, for the urgency chip on a job card. */
export const JOB_DEADLINES: Record<string, number> = {
  h1: 12, h2: 5, h3: 0, h4: 0, h5: 3,
};
