/** Demo content for the doctor app. Replaced by API responses once a backend
 *  exists; kept in one module so no screen invents its own fixtures. */

import { addDays, toDateKey } from '../lib/schedule';

const portrait = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=200&h=200&auto=format&fit=crop`;

/* Each portrait was checked against the doctor it represents so the photo and
   the name do not contradict each other. */
export const AVATARS = {
  farhana: portrait('photo-1559839734-2b71ea197ec2'),
  sadia: portrait('photo-1594824476967-48c8b964273f'),
  adnan: portrait('photo-1612349317150-e413f6a5b16d'),
  tania: portrait('photo-1573496359142-b8d87734a5a2'),
  rezaul: portrait('photo-1622253692010-333f2da6031d'),
  nusrat: portrait('photo-1651008376811-b90baee60c1f'),
  mashrur: portrait('photo-1527613426441-4da17471b66d'),
  tahmid: portrait('photo-1582750433449-648ed127bb54'),
};

export type Availability = 'open' | 'locum' | 'employed' | 'unspecified';

export const AVAILABILITY: Record<Availability, { label: string; tone: string }> = {
  open: { label: 'Open to Opportunities', tone: 'success' },
  locum: { label: 'Open to Locum / Part-time', tone: 'warning' },
  employed: { label: 'Currently Employed', tone: 'info' },
  unspecified: { label: 'Not Specified', tone: 'muted' },
};

export const ME = {
  id: 'farhana',
  name: 'Dr. Farhana Islam',
  avatar: AVATARS.farhana,
  degrees: 'MBBS, FCPS (Medicine)',
  title: 'Consultant Physician',
  bmdc: 'A-123456',
  yearsExp: '6+',
  affiliations: 2,
  endorsements: 78,
  about:
    'Consultant Physician with 6+ years of experience in internal medicine and chronic disease management. Passionate about patient care and continuous learning.',
  specializations: ['Internal Medicine', 'Diabetes', 'Hypertension', 'Critical Care'],
  cmeTarget: 50,
  location: 'Dhaka, Bangladesh',
};

export interface Doctor {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  years: number;
  location: string;
  availability: Availability;
  bmdc: string;
}

export const DOCTORS: Doctor[] = [
  { id: 'sadia', name: 'Dr. Sadia Anwar', avatar: AVATARS.sadia, specialty: 'Dermatologist', years: 8, location: 'Dhaka, Bangladesh', availability: 'open', bmdc: 'A-160284' },
  { id: 'adnan', name: 'Dr. Adnan Ahmed', avatar: AVATARS.adnan, specialty: 'Orthopedic Surgeon', years: 15, location: 'Dhaka', availability: 'open', bmdc: 'A-093117' },
  { id: 'tania', name: 'Dr. Tania Rahman', avatar: AVATARS.tania, specialty: 'Cardiologist', years: 8, location: 'Dhaka', availability: 'locum', bmdc: 'A-224551' },
  { id: 'rezaul', name: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul, specialty: 'Anesthesiologist', years: 7, location: 'Sylhet', availability: 'open', bmdc: 'A-176420' },
  { id: 'nusrat', name: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, specialty: 'Pediatrician', years: 6, location: 'Dhaka', availability: 'locum', bmdc: 'A-201338' },
  { id: 'tahmid', name: 'Dr. Tahmid Islam', avatar: AVATARS.tahmid, specialty: 'Cardiologist', years: 12, location: 'Sylhet', availability: 'employed', bmdc: 'A-118902' },
  { id: 'mashrur', name: 'Dr. Mashrur Rahman', avatar: AVATARS.mashrur, specialty: 'Cardiologist', years: 5, location: 'Dhaka', availability: 'employed', bmdc: 'A-255019' },
];

/** Derived from DOCTORS, so a spotlight can never disagree with the profile. */
const spotlight = (id: string, badge: string) => {
  const { name, specialty, years, avatar } = DOCTORS.find((d) => d.id === id)!;
  return { id, badge, name, specialty, years: `${years}+ yrs exp`, avatar };
};

export const SPOTLIGHT = [
  spotlight('tahmid', 'Rising Expert'),
  spotlight('nusrat', 'Research Leader'),
  spotlight('adnan', 'Patient Favorite'),
];

export const STORIES = [
  { id: 'tania', name: 'Dr. Tania', note: 'Case Update', avatar: AVATARS.tania, kind: 'doctor' as const },
  { id: 'greenlife', name: 'Nodi General', note: 'Hospital', avatar: '', kind: 'hospital' as const },
  { id: 'popular', name: 'Shimul Medical', note: 'Health Camp', avatar: '', kind: 'hospital' as const },
  { id: 'adnan', name: 'Dr. Adnan', note: 'Achievement', avatar: AVATARS.adnan, kind: 'doctor' as const },
];

export const POST_KIND_FILTERS = ['Case Discussion', 'Article', 'Achievement', 'Health Camp'] as const;
export type PostKind = (typeof POST_KIND_FILTERS)[number] | 'General Update';

export interface Post {
  id: string;
  /** Links the byline to the author's profile. */
  authorId: string;
  author: string;
  avatar: string;
  specialty: string;
  time: string;
  kind: PostKind;
  title: string;
  body: string;
  likes: number;
  media?: 'ecg' | 'child' | 'camp';
  images?: string[];
  location?: string;
  audience?: 'public' | 'connections' | 'private';
  /** ISO time for posts written in this app; fixtures carry a fixed label. */
  createdAt?: string;
  poll?: string[];
  /** https link. */
  video?: string;
  /** File name only: there is no file storage yet. */
  document?: string;
  /** Case discussions only. Must never hold patient identifiers. */
  caseNotes?: CaseNotes;
}

export interface CaseNotes {
  findings: string;
  differential: string;
  question: string;
  region?: BodyRegion;
}

export const BODY_REGIONS = ['Head', 'Neck', 'Chest', 'Abdomen', 'Pelvis', 'Arm', 'Leg'] as const;
export type BodyRegion = (typeof BODY_REGIONS)[number];

export const POSTS: Post[] = [
  {
    id: 'p1', authorId: 'mashrur', author: 'Dr. Mashrur Rahman', avatar: AVATARS.mashrur, specialty: 'Cardiologist', time: '2h',
    kind: 'Case Discussion', title: 'Interesting case of atypical chest pain',
    body: '45 years old male patient presented with atypical chest pain radiating to the left arm, with a normal initial ECG. Serial troponins told a different story.',
    likes: 14, media: 'ecg',
  },
  {
    id: 'p2', authorId: 'nusrat', author: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, specialty: 'Pediatrician', time: '4h',
    kind: 'Article', title: 'New insights in pediatric asthma management',
    body: 'Recent guidance shifts the emphasis toward as-needed ICS-formoterol for mild asthma in older children. A short summary of what changed and why.',
    likes: 11, media: 'child',
  },
  {
    id: 'p3', authorId: 'adnan', author: 'Dr. Adnan Ahmed', avatar: AVATARS.adnan, specialty: 'Orthopedic Surgeon', time: '1d',
    kind: 'Achievement', title: 'Completed 500th arthroscopic procedure',
    body: 'Grateful to the team at Chattogram Medical for their support over the last six years.',
    likes: 17,
  },
  {
    id: 'p4', authorId: 'sadia', author: 'Dr. Sadia Anwar', avatar: AVATARS.sadia, specialty: 'Dermatologist', time: '2d',
    kind: 'Health Camp', title: 'Free skin screening camp in Mirpur',
    body: 'We are running a free skin screening this Saturday, 8 AM to 4 PM, at Mirpur Community Centre. Volunteers from dermatology and general practice are welcome.',
    likes: 8, media: 'camp',
  },
];

/** Posts already published by the signed-in doctor. */
export const MY_POSTS: Post[] = [
  {
    id: 'me1', authorId: ME.id, author: ME.name, avatar: ME.avatar, specialty: ME.title, time: '3d',
    kind: 'Article', title: 'Starting insulin: five questions patients always ask',
    body: 'Most people worry about pain, weight gain and whether insulin is a last resort. It is not. Started early, it protects the kidneys, eyes and nerves. Here is how I explain it in clinic.',
    likes: 12, audience: 'public',
  },
  {
    id: 'me2', authorId: ME.id, author: ME.name, avatar: ME.avatar, specialty: ME.title, time: '9d',
    kind: 'Article', title: 'Dengue season: when to send a patient to hospital',
    body: 'Belly pain, vomiting that does not stop, bleeding, or feeling faint after the fever falls. Any one of these means hospital today, not tomorrow.',
    likes: 17, audience: 'public',
  },
  {
    id: 'me3', authorId: ME.id, author: ME.name, avatar: ME.avatar, specialty: ME.title, time: '5w',
    kind: 'Article', title: 'Reading blood pressure at home the right way',
    body: 'Sit for five minutes, feet flat, arm at heart height, two readings a minute apart. Write down both, with the time.',
    likes: 9, audience: 'public',
  },
];

export type JobType = 'Full-time' | 'Part-time' | 'Locum';

/** Months are YYYY-MM. An empty end means the post is current. */
export interface ExperienceItem {
  role: string;
  org: string;
  start: string;
  end: string;
  note: string;
}

export const EXPERIENCE: ExperienceItem[] = [
  { role: 'Consultant Physician', org: 'Nodi General Hospital', start: '2022-01', end: '', note: 'Managing OPD, IPD and ICU patients. Specialized in chronic disease management and preventive care.' },
  { role: 'Associate Consultant', org: 'Shimul Medical College Hospital', start: '2020-01', end: '2021-12', note: 'Worked in internal medicine department and managed diverse medical cases.' },
  { role: 'Medical Officer', org: 'Jonaki City Hospital', start: '2018-06', end: '2019-12', note: 'Handled emergency cases and inpatient care.' },
];

export const EDUCATION = [
  { degree: 'FCPS (Medicine)', org: 'Bangladesh College of Physicians & Surgeons', period: '2017 – 2019' },
  { degree: 'MBBS', org: 'Dhaka Medical College', period: '2011 – 2016' },
];

export const CERTIFICATES = [
  { name: 'FCPS (Medicine)', org: 'BCPS', year: '2019' },
  { name: 'Advanced Cardiac Life Support (ACLS)', org: 'American Heart Association', year: '2023' },
  { name: 'Diabetes Management Certificate', org: 'BSMMU', year: '2022' },
];

export const ENDORSEMENTS = [
  { skill: 'Internal Medicine', count: 28 },
  { skill: 'Diabetes Management', count: 24 },
  { skill: 'Hypertension', count: 22 },
  { skill: 'Critical Care', count: 18 },
  { skill: 'Patient Counseling', count: 20 },
  { skill: 'Clinical Research', count: 16 },
];

export const LANGUAGES = [
  { name: 'Bengali', level: 'Native' },
  { name: 'English', level: 'Fluent' },
  { name: 'Hindi', level: 'Conversational' },
];

export const HIGHLIGHTS = [
  { value: '6+', label: 'Years Experience' },
  { value: '1000+', label: 'Patients Treated' },
  { value: '15+', label: 'Research / Articles' },
  { value: '20+', label: 'CME Credits' },
];

export interface Conversation {
  id: string;
  name: string;
  avatar: string;
  role: string;
  preview: string;
  time: string;
  unread: number;
  isHospital?: boolean;
}

export const CONVERSATIONS: Conversation[] = [
  { id: 'greenlife', name: 'Nodi General Hospital', avatar: '', role: 'HR Department', preview: 'We came across your profile and would like to discuss…', time: '10:30 AM', unread: 2, isHospital: true },
  { id: 'sadia', name: 'Dr. Sadia Anwar', avatar: AVATARS.sadia, role: 'Dermatologist', preview: 'I am interested in this position. Here…', time: '9:45 AM', unread: 1 },
  { id: 'nusrat', name: 'Dr. Nusrat Jahan', avatar: AVATARS.nusrat, role: 'Pediatrician', preview: 'When can we schedule the interview?', time: 'Yesterday', unread: 0 },
  { id: 'rezaul', name: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul, role: 'Anesthesiologist', preview: 'Please check your email for details.', time: '2 days ago', unread: 0 },
  { id: 'tahmid', name: 'Dr. Tahmid Islam', avatar: AVATARS.tahmid, role: 'Cardiologist', preview: 'Thank you for considering my profile…', time: '3 days ago', unread: 0 },
];

export const CHAT_THREAD = [
  { id: 'm1', from: 'them' as const, text: 'Hello Dr. Farhana,\n\nWe came across your profile and would like to discuss the Consultant Cardiologist position.\n\nAre you available for a quick conversation?', time: '10:30 AM' },
  { id: 'm2', from: 'me' as const, text: 'Thank you for reaching out.\nYes, I am interested. Please let me know a convenient time.', time: '10:32 AM' },
  { id: 'm3', from: 'them' as const, text: 'Great! How about tomorrow at 4:00 PM?\nWe can connect via video call.', time: '10:33 AM' },
  { id: 'm4', from: 'me' as const, text: 'That works for me.\nTalk to you tomorrow at 4:00 PM.', time: '10:34 AM' },
];

export interface LocumNeed {
  id: string;
  role: string;
  hospital: string;
  location: string;
  /** YYYY-MM-DD and HH:mm, so a shift can be checked against the schedule. */
  date: string;
  start: string;
  end: string;
  responses: number;
  urgent: boolean;
  note?: string;
  /** Total for the shift, in taka. */
  pay?: number;
  /** Posted by the signed-in doctor. */
  mine?: boolean;
}

const today = new Date();

export const LOCUM_REQUESTS: LocumNeed[] = [
  { id: 'l1', role: 'Cardiologist (On-call)', date: toDateKey(today), start: '20:00', end: '08:00', hospital: 'Jonaki City Hospital', location: 'Chattogram', responses: 5, urgent: true, pay: 12000 },
  { id: 'l2', role: 'Medical Officer', date: toDateKey(today), start: '09:00', end: '17:00', hospital: 'Nodi General Hospital', location: 'Dhaka', responses: 3, urgent: false, pay: 4500 },
  { id: 'l3', role: 'Anesthesiologist', date: toDateKey(addDays(today, 1)), start: '08:00', end: '14:00', hospital: 'Shimul Medical College Hospital', location: 'Dhaka', responses: 2, urgent: false, pay: 6000 },
];

export interface CmeActivity {
  id: string;
  name: string;
  org: string;
  credits: number;
  date: string;
}

export const CME_ACTIVITIES: CmeActivity[] = [
  { id: 'c1', name: 'Advanced Cardiac Life Support', org: 'American Heart Association', credits: 12, date: 'Mar 2026' },
  { id: 'c2', name: 'Diabetes Update Symposium', org: 'BSMMU', credits: 8, date: 'Feb 2026' },
  { id: 'c3', name: 'Critical Care Workshop', org: 'BCPS', credits: 14, date: 'Jan 2026' },
  { id: 'c4', name: 'Clinical Research Methods', org: 'icddr,b', credits: 8, date: 'Dec 2025' },
];

export const NETWORK_STATS = [
  { value: '342', label: 'Connections' },
  { value: '28', label: 'Pending' },
  { value: '15', label: 'Following' },
];

export const CONNECTION_REQUESTS = [
  { id: 'sadia', name: 'Dr. Sadia Anwar', avatar: AVATARS.sadia, specialty: 'Dermatologist', mutual: 12 },
  { id: 'rezaul', name: 'Dr. Rezaul Karim', avatar: AVATARS.rezaul, specialty: 'Anesthesiologist', mutual: 8 },
];

export const POST_TYPES = [
  { id: 'general', name: 'General Update', note: 'News, updates, announcements' },
  { id: 'case', name: 'Case Discussion', note: 'Anonymised clinical case' },
  { id: 'article', name: 'Article / Research', note: 'Share findings and reading' },
  { id: 'achievement', name: 'Achievement', note: 'Milestones, awards, success' },
];


/** Cover photography per hospital, so an application or job row shows the
 *  place rather than a generic building glyph. */
export const HOSPITAL_IMAGES: Record<string, string> = {
  'Nodi General Hospital': 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?q=80&w=200&h=200&auto=format&fit=crop',
  'Shimul Medical College Hospital': 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=200&h=200&auto=format&fit=crop',
  'Jonaki City Hospital': 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?q=80&w=200&h=200&auto=format&fit=crop',
  'Kashful Hospital': 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?q=80&w=200&h=200&auto=format&fit=crop',
};

export const hospitalImage = (name: string) => HOSPITAL_IMAGES[name];

export const hospitalSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

