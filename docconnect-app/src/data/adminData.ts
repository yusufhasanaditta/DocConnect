import { AVATARS } from './doctorData';
import { IMG } from './spotlightData';

/* ============================================================================
   DocConnect — Super Admin console fixtures.
   One module so every admin screen reads from the same source. Large lists are
   generated from a seeded PRNG so the file stays small but the console feels
   populated (search, sort, pagination all have something to chew on).
   ========================================================================== */

/* ── tiny seeded PRNG ─────────────────────────────────────────────────── */
const mulberry32 = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T,>(r: () => number, arr: T[]): T => arr[Math.floor(r() * arr.length)];
const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));

const AV = [AVATARS.sadia, AVATARS.adnan, AVATARS.tania, AVATARS.rezaul, AVATARS.nusrat, AVATARS.mashrur, AVATARS.tahmid, AVATARS.farhana];
const LOGOS = [IMG.hospitalExterior, IMG.hospitalLobby, IMG.clinician];

const FIRST = ['Sadia', 'Adnan', 'Tania', 'Rezaul', 'Nusrat', 'Mashrur', 'Tahmid', 'Farhana', 'Kamrul', 'Imtiaz', 'Shirin', 'Habibur', 'Nadia', 'Sabbir', 'Tanvir', 'Rafiqul', 'Rehana', 'Sumaiya', 'Arif', 'Mou', 'Zubair', 'Lamia', 'Fahim', 'Ishrat', 'Nadim', 'Progya', 'Rakib', 'Tasnia'];
const LAST = ['Anwar', 'Ahmed', 'Rahman', 'Karim', 'Jahan', 'Islam', 'Hasan', 'Kabir', 'Chowdhury', 'Akter', 'Haque', 'Parvin', 'Uddin', 'Bhuiyan', 'Sarkar', 'Das', 'Mia', 'Khatun'];
const SPECIALTIES = ['Cardiologist', 'Dermatologist', 'Paediatrician', 'Orthopedic Surgeon', 'Anaesthesiologist', 'Neurologist', 'Gynaecologist', 'General Physician', 'Radiologist', 'Nephrologist', 'Psychiatrist', 'ENT Specialist', 'Oncologist', 'Endocrinologist'];
export const DIVISIONS = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal', 'Rangpur', 'Mymensingh'];
const HOSPITAL_NAMES = ['Green Life Hospital', 'Popular Medical College Hospital', 'City Care Hospital', 'United Hospital', 'Square Hospitals Ltd', 'Labaid Specialized Hospital', 'Ibn Sina Hospital', 'Apollo Imperial Hospital', 'Evercare Hospital', 'BIRDEM General Hospital', 'Central Hospital', 'Delta Medical Centre', 'Ad-din Hospital', 'Bangladesh Specialized Hospital', 'Asgar Ali Hospital', 'Anwer Khan Modern Hospital', 'Universal Medical College', 'Kurmitola General Hospital', 'Chattogram Metropolitan Hospital', 'Sylhet MAG Osmani Hospital'];
const DEPARTMENTS = ['Cardiology', 'Medicine', 'Paediatrics', 'Orthopaedics', 'Neurology', 'Emergency', 'Anaesthesia', 'Radiology', 'Gynaecology', 'Oncology'];

export type AccountStatus = 'Active' | 'Pending' | 'Suspended';
export const statusTone: Record<AccountStatus, string> = { Active: 'success', Pending: 'warning', Suspended: 'danger' };

/* ── KPIs ─────────────────────────────────────────────────────────────── */
export const PLATFORM_KPIS = [
  { label: 'Doctors', value: '8,412', delta: '+4.2%', up: true, tint: 'blue', spark: [61, 63, 66, 65, 70, 74, 78, 82, 84, 88, 92, 97] },
  { label: 'Hospitals', value: '317', delta: '+1.8%', up: true, tint: 'violet', spark: [280, 286, 290, 293, 298, 300, 304, 306, 309, 312, 315, 317] },
  { label: 'Live Jobs', value: '1,204', delta: '+6.5%', up: true, tint: 'orange', spark: [820, 870, 910, 940, 980, 1010, 1050, 1080, 1120, 1160, 1185, 1204] },
  { label: 'MRR', value: '৳ 42.6L', delta: '+9.1%', up: true, tint: 'green', spark: [26, 28, 30, 31, 33, 35, 37, 38, 39, 40, 41, 42.6] },
];
export const OPS_KPIS = [
  { label: 'Open reports', value: '14', delta: '3 urgent', up: false, tint: 'red' },
  { label: 'Pending verifications', value: '23', delta: '+5 today', up: false, tint: 'amber' },
  { label: 'Flagged content', value: '6', delta: '-2', up: true, tint: 'rose' },
  { label: 'Support backlog', value: '31', delta: '+4', up: false, tint: 'slate' },
  { label: 'Risk alerts', value: '9', delta: '2 high', up: false, tint: 'red' },
  { label: 'Uptime (30d)', value: '99.97%', delta: 'stable', up: true, tint: 'green' },
];

export const SIGNUP_SERIES = [180, 210, 240, 265, 300, 340, 390, 430, 460, 520, 580, 640];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const SIGNUP_LABELS = ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'];

/* ── Doctors ──────────────────────────────────────────────────────────── */
export interface AdminUser {
  id: string; name: string; avatar: string; email: string; phone: string;
  specialty: string; city: string; joined: string; status: AccountStatus;
  verified: boolean; bmdc: string; posts: number; applications: number;
  connections: number; reports: number; riskScore: number; plan: string;
  lastActive: string; activity30: number[];
}

const isoDate = (r: () => number) => {
  const day = int(r, 1, 28); const mon = int(r, 0, 8);
  return `${String(day).padStart(2, '0')} ${MONTHS[mon]} 2026`;
};
const ago = (r: () => number) => pick(r, ['2 min ago', '18 min ago', '1 hr ago', '3 hrs ago', 'Yesterday', '2 days ago', '5 days ago', '1 week ago', '3 weeks ago']);

export const ADMIN_USERS: AdminUser[] = Array.from({ length: 64 }, (_, i) => {
  const r = mulberry32(1000 + i);
  const name = `Dr. ${pick(r, FIRST)} ${pick(r, LAST)}`;
  const status: AccountStatus = r() < 0.08 ? 'Suspended' : r() < 0.16 ? 'Pending' : 'Active';
  const verified = status === 'Active' && r() > 0.12;
  return {
    id: `u${i + 1}`,
    name, avatar: pick(r, AV),
    email: `${name.split(' ')[1].toLowerCase()}.${name.split(' ')[2].toLowerCase()}@gmail.com`,
    phone: `+880 1${int(r, 3, 9)}${int(r, 10, 99)} ${int(r, 100, 999)}${int(r, 100, 999)}`,
    specialty: pick(r, SPECIALTIES), city: pick(r, DIVISIONS),
    joined: isoDate(r), status, verified,
    bmdc: `A-${int(r, 100000, 399999)}`,
    posts: int(r, 0, 60), applications: int(r, 0, 14), connections: int(r, 12, 900),
    reports: r() < 0.15 ? int(r, 1, 4) : 0,
    riskScore: Math.round((r() < 0.12 ? 55 + r() * 40 : r() * 45)),
    plan: pick(r, ['Free', 'Free', 'Free', 'Pro']),
    lastActive: ago(r),
    activity30: Array.from({ length: 30 }, () => int(r, 0, 9)),
  };
});

/* ── Hospitals ────────────────────────────────────────────────────────── */
export interface AdminHospital {
  id: string; name: string; logo: string; city: string; joined: string;
  status: AccountStatus; verified: boolean; jobs: number; doctors: number;
  plan: 'Free' | 'Growth' | 'Enterprise'; seats: number; mrr: number;
  fillRate: number; responseHrs: number; hires90: number;
}
export const ADMIN_HOSPITALS: AdminHospital[] = Array.from({ length: 34 }, (_, i) => {
  const r = mulberry32(5000 + i);
  const plan = pick(r, ['Free', 'Growth', 'Growth', 'Enterprise'] as const);
  const status: AccountStatus = r() < 0.06 ? 'Suspended' : r() < 0.14 ? 'Pending' : 'Active';
  return {
    id: `h${i + 1}`,
    name: i < HOSPITAL_NAMES.length ? HOSPITAL_NAMES[i] : `${pick(r, DIVISIONS)} ${pick(r, ['General', 'Specialized', 'Community', 'Central'])} Hospital ${i}`,
    logo: pick(r, LOGOS), city: pick(r, DIVISIONS), joined: isoDate(r),
    status, verified: status !== 'Pending' && r() > 0.1,
    jobs: int(r, 0, 34), doctors: int(r, 8, 480),
    plan, seats: plan === 'Enterprise' ? int(r, 10, 25) : plan === 'Growth' ? int(r, 3, 8) : 1,
    mrr: plan === 'Enterprise' ? int(r, 45000, 120000) : plan === 'Growth' ? int(r, 12000, 30000) : 0,
    fillRate: int(r, 28, 92), responseHrs: int(r, 2, 48), hires90: int(r, 0, 24),
  };
});

/* ── Jobs ─────────────────────────────────────────────────────────────── */
export type JobStatus = 'Live' | 'Under review' | 'Closed' | 'Flagged';
export interface AdminJob {
  id: string; title: string; hospital: string; department: string;
  applications: number; shortlisted: number; interviews: number; hires: number;
  status: JobStatus; posted: string; featured: boolean; views: number;
}
const JOB_TITLES = ['Consultant Cardiologist', 'Registrar – Medicine', 'Medical Officer', 'Specialist – Paediatrics', 'Anaesthesiologist', 'Emergency Physician', 'Radiologist', 'Nephrology Consultant', 'ICU Registrar', 'Locum Medical Officer', 'Senior Resident – Surgery', 'OPD Physician'];
export const ADMIN_JOBS: AdminJob[] = Array.from({ length: 78 }, (_, i) => {
  const r = mulberry32(9000 + i);
  const apps = int(r, 2, 120);
  const flagged = r() < 0.06;
  const status: JobStatus = flagged ? 'Flagged' : pick(r, ['Live', 'Live', 'Live', 'Under review', 'Closed']);
  return {
    id: `j${i + 1}`,
    title: flagged ? pick(r, ['Guaranteed Income – Work From Home MBBS', 'Urgent!! Doctor needed, pay registration fee', 'Online consultation agents wanted']) : pick(r, JOB_TITLES),
    hospital: pick(r, HOSPITAL_NAMES), department: flagged ? 'Unknown' : pick(r, DEPARTMENTS),
    applications: apps, shortlisted: Math.floor(apps * 0.3), interviews: Math.floor(apps * 0.1), hires: Math.floor(apps * 0.03),
    status, posted: isoDate(r), featured: r() < 0.12, views: apps * int(r, 8, 40),
  };
});

/* ── Content ──────────────────────────────────────────────────────────── */
export type ContentStatus = 'Visible' | 'Hidden';
export interface AdminPost {
  id: string; author: string; avatar: string; kind: 'Doctor' | 'Hospital';
  excerpt: string; likes: number; comments: number; shares: number;
  reports: number; status: ContentStatus; date: string;
}
const EXCERPTS = [
  'Sharing a complex primary PCI case from last night — door-to-balloon in 38 minutes.',
  'We are launching a new 24/7 Cardiac Cath Lab. Walk-in screening this weekend.',
  'Thread: how we cut arthroscopy infection rates to under 0.4% over two years.',
  'Free diabetes screening camp results — 1,200 patients seen, 14 volunteer doctors.',
  'Reminder: BMDC re-registration deadline is next month, do not leave it late.',
  'New guideline summary on paediatric fever management, saved you the reading.',
  'DM me for discounted medicine supply, bulk orders only, nationwide delivery…',
  'Grand rounds recording is up — management of refractory heart failure.',
];
export const ADMIN_POSTS: AdminPost[] = Array.from({ length: 52 }, (_, i) => {
  const r = mulberry32(3000 + i);
  const reports = r() < 0.18 ? int(r, 1, 6) : 0;
  return {
    id: `p${i + 1}`,
    author: r() < 0.35 ? pick(r, HOSPITAL_NAMES) : `Dr. ${pick(r, FIRST)} ${pick(r, LAST)}`,
    avatar: pick(r, AV), kind: r() < 0.35 ? 'Hospital' : 'Doctor',
    excerpt: pick(r, EXCERPTS),
    likes: int(r, 0, 320), comments: int(r, 0, 48), shares: int(r, 0, 30),
    reports, status: reports >= 4 ? 'Hidden' : 'Visible', date: ago(r),
  };
});

/* ── Moderation reports ───────────────────────────────────────────────── */
export type ReportStatus = 'Open' | 'Resolved' | 'Dismissed';
export interface AdminReport {
  id: string; target: string; targetType: 'Profile' | 'Post' | 'Job' | 'Message';
  reporter: string; category: string; detail: string; date: string;
  status: ReportStatus; severity: 'Low' | 'Medium' | 'High';
}
const CATEGORIES = ['Fake account', 'Spam', 'False medical information', 'Bullying or harassment', 'Hate speech or discrimination', 'Fraud or financial scam', 'Something else'];
const DETAILS = [
  'Unwanted commercial content — selling medicine supplies in the feed.',
  'Advertising fake services or credentials, asks for a registration fee.',
  'Disputed clinical claim in a recent thread.',
  'Aggressive language in a hiring conversation.',
  'Pretending to be a real doctor, mismatched BMDC number.',
  'Outdated registration certificate on the profile.',
];
export const ADMIN_REPORTS: AdminReport[] = Array.from({ length: 41 }, (_, i) => {
  const r = mulberry32(7000 + i);
  const status: ReportStatus = i < 14 ? 'Open' : pick(r, ['Resolved', 'Resolved', 'Dismissed']);
  return {
    id: `r${i + 1}`,
    target: r() < 0.5 ? `Dr. ${pick(r, FIRST)} ${pick(r, LAST)}` : pick(r, [...HOSPITAL_NAMES, ...JOB_TITLES]),
    targetType: pick(r, ['Profile', 'Post', 'Job', 'Message']),
    reporter: r() < 0.3 ? 'Anonymous' : `Dr. ${pick(r, FIRST)} ${pick(r, LAST)}`,
    category: pick(r, CATEGORIES), detail: pick(r, DETAILS), date: ago(r),
    status, severity: pick(r, ['Low', 'Medium', 'Medium', 'High']),
  };
});

/* ── Verifications ────────────────────────────────────────────────────── */
export type VerificationStatus = 'Pending' | 'Approved' | 'Rejected';
export interface AdminVerification {
  id: string; name: string; avatar: string; type: 'Doctor' | 'Hospital';
  ref: string; submitted: string; docs: string[]; status: VerificationStatus;
  checks: { label: string; ok: boolean }[];
}
export const ADMIN_VERIFICATIONS: AdminVerification[] = Array.from({ length: 32 }, (_, i) => {
  const r = mulberry32(2000 + i);
  const type = r() < 0.7 ? 'Doctor' : 'Hospital';
  const status: VerificationStatus = i < 12 ? 'Pending' : pick(r, ['Approved', 'Approved', 'Rejected']);
  return {
    id: `v${i + 1}`,
    name: type === 'Doctor' ? `Dr. ${pick(r, FIRST)} ${pick(r, LAST)}` : pick(r, HOSPITAL_NAMES),
    avatar: type === 'Doctor' ? pick(r, AV) : pick(r, LOGOS), type,
    ref: type === 'Doctor' ? `BMDC A-${int(r, 100000, 399999)}` : `DGHS Reg. ${int(r, 1000, 9999)}`,
    submitted: ago(r),
    docs: type === 'Doctor'
      ? ['BMDC_Certificate.pdf', 'MBBS_Degree.pdf', 'NID.jpg'].slice(0, int(r, 1, 3))
      : ['Trade_License.pdf', 'DGHS_Registration.pdf', 'TIN.pdf'].slice(0, int(r, 1, 3)),
    status,
    checks: [
      { label: 'Document legible', ok: r() > 0.1 },
      { label: 'Name matches ID', ok: r() > 0.15 },
      { label: 'Registry number valid', ok: r() > 0.25 },
      { label: 'No duplicate account', ok: r() > 0.1 },
    ],
  };
});

/* ── Activity / audit log ─────────────────────────────────────────────── */
export interface ActivityEntry {
  id: string; actor: string; action: string; target: string; time: string;
  kind: 'verification' | 'moderation' | 'account' | 'billing' | 'system' | 'security';
  ip?: string;
}
const ACTORS = ['You', 'Admin · Rifat', 'Admin · Nabila', 'Admin · Sabbir', 'System', 'Billing bot'];
const ACTIONS: [ActivityEntry['kind'], string][] = [
  ['moderation', 'suspended account'], ['moderation', 'hid post by'], ['moderation', 'dismissed report on'],
  ['verification', 'approved verification for'], ['verification', 'rejected verification for'],
  ['account', 'merged duplicate accounts'], ['account', 'reset password for'],
  ['billing', 'processed refund for'], ['billing', 'changed plan for'], ['billing', 'renewed subscription for'],
  ['system', 'ran nightly backup'], ['system', 'auto-flagged job'],
  ['security', 'blocked login attempt on'], ['security', 'rotated API key for'],
];
export const ADMIN_ACTIVITY: ActivityEntry[] = Array.from({ length: 120 }, (_, i) => {
  const r = mulberry32(4000 + i);
  const [kind, action] = pick(r, ACTIONS);
  return {
    id: `a${i + 1}`, actor: pick(r, ACTORS), action,
    target: r() < 0.5 ? `Dr. ${pick(r, FIRST)} ${pick(r, LAST)}` : pick(r, HOSPITAL_NAMES),
    time: ago(r), kind,
    ip: `103.${int(r, 1, 250)}.${int(r, 1, 250)}.${int(r, 1, 250)}`,
  };
});

/* ── Revenue & billing ───────────────────────────────────────────────── */
export const REVENUE = {
  mrr: 4_260_000, arr: 51_120_000, mrrDelta: 9.1, netRevenueRetention: 112, churnPct: 1.8,
  arpu: 13_438, ltv: 486_000,
  mrrSeries: [2.6, 2.8, 3.0, 3.1, 3.3, 3.5, 3.7, 3.8, 3.9, 4.0, 4.1, 4.26].map((v) => v * 1_000_000),
  planMix: [
    { name: 'Enterprise', value: 18, revenue: 2_900_000 },
    { name: 'Growth', value: 96, revenue: 1_360_000 },
    { name: 'Free', value: 203, revenue: 0 },
  ],
  mrrMovement: [
    { label: 'New', value: 320_000 }, { label: 'Expansion', value: 145_000 },
    { label: 'Contraction', value: -38_000 }, { label: 'Churn', value: -72_000 },
  ],
};
export type InvoiceStatus = 'Paid' | 'Due' | 'Failed' | 'Refunded';
export interface Invoice {
  id: string; hospital: string; plan: string; amount: number; date: string;
  status: InvoiceStatus; method: string;
}
export const INVOICES: Invoice[] = Array.from({ length: 46 }, (_, i) => {
  const r = mulberry32(6000 + i);
  const status: InvoiceStatus = r() < 0.08 ? 'Failed' : r() < 0.16 ? 'Due' : r() < 0.2 ? 'Refunded' : 'Paid';
  const plan = pick(r, ['Enterprise', 'Growth', 'Growth']);
  return {
    id: `INV-2026-${String(1400 + i)}`,
    hospital: pick(r, HOSPITAL_NAMES), plan,
    amount: plan === 'Enterprise' ? int(r, 45000, 120000) : int(r, 12000, 30000),
    date: isoDate(r), status, method: pick(r, ['bKash', 'Card •• 4242', 'Bank transfer', 'Nagad']),
  };
});

/* ── Announcements ───────────────────────────────────────────────────── */
export type AnnouncementStatus = 'Sent' | 'Scheduled' | 'Draft';
export interface Announcement {
  id: string; title: string; body: string; audience: string;
  channels: string[]; status: AnnouncementStatus; when: string;
  reach: number; openRate: number; clickRate: number;
}
export const ANNOUNCEMENTS: Announcement[] = [
  { id: 'an1', title: 'Scheduled maintenance — Sat 2 AM', body: 'The platform will be read-only for ~20 minutes during a database upgrade.', audience: 'All users', channels: ['Banner', 'Email', 'Push'], status: 'Scheduled', when: 'in 2 days', reach: 8729, openRate: 0, clickRate: 0 },
  { id: 'an2', title: 'New: department-wise doctor directory', body: 'Hospitals can now browse doctors grouped by department across the network.', audience: 'Hospitals', channels: ['Banner', 'Email'], status: 'Sent', when: '3 days ago', reach: 317, openRate: 64.2, clickRate: 21.8 },
  { id: 'an3', title: 'BMDC re-registration reminder', body: 'Verify your registration before the deadline to keep your verified badge.', audience: 'Unverified doctors', channels: ['Email', 'Push'], status: 'Sent', when: '1 week ago', reach: 1204, openRate: 51.3, clickRate: 33.0 },
  { id: 'an4', title: 'Locum board beta feedback', body: 'Tell us what is working and what is not in the new locum board.', audience: 'Active doctors', channels: ['Push'], status: 'Draft', when: '—', reach: 0, openRate: 0, clickRate: 0 },
  { id: 'an5', title: 'Holiday support hours', body: 'Support will run reduced hours over the Eid holidays.', audience: 'All users', channels: ['Banner'], status: 'Sent', when: '2 weeks ago', reach: 8590, openRate: 44.1, clickRate: 8.4 },
];
export const AUDIENCE_SEGMENTS = ['All users', 'All doctors', 'All hospitals', 'Active doctors', 'Unverified doctors', 'Suspended accounts', 'Enterprise hospitals', 'Free hospitals'];
export const ANNOUNCE_CHANNELS = ['Banner', 'Email', 'Push', 'SMS'];

/* ── Support tickets ─────────────────────────────────────────────────── */
export type TicketStatus = 'Open' | 'Pending' | 'Solved';
export interface Ticket {
  id: string; subject: string; requester: string; avatar: string;
  type: 'Account' | 'Billing' | 'Verification' | 'Bug' | 'Abuse' | 'Other';
  priority: 'Low' | 'Normal' | 'High' | 'Urgent'; status: TicketStatus;
  assignee: string; updated: string; slaHrs: number;
  messages: { from: 'user' | 'agent'; text: string; time: string }[];
}
const SUBJECTS = ['Cannot upload BMDC certificate', 'Payment failed but card was charged', 'Duplicate profile of my name', 'Job post not showing to doctors', 'Reset password email not arriving', 'How do I add team seats?', 'Report abusive message', 'App crashes on story upload'];
export const TICKETS: Ticket[] = Array.from({ length: 38 }, (_, i) => {
  const r = mulberry32(8000 + i);
  const status: TicketStatus = i < 13 ? 'Open' : i < 22 ? 'Pending' : 'Solved';
  return {
    id: `T-${4200 + i}`, subject: pick(r, SUBJECTS),
    requester: `Dr. ${pick(r, FIRST)} ${pick(r, LAST)}`, avatar: pick(r, AV),
    type: pick(r, ['Account', 'Billing', 'Verification', 'Bug', 'Abuse', 'Other']),
    priority: pick(r, ['Low', 'Normal', 'Normal', 'High', 'Urgent']),
    status, assignee: pick(r, ['Rifat', 'Nabila', 'Sabbir', 'Unassigned']),
    updated: ago(r), slaHrs: int(r, -6, 22),
    messages: [
      { from: 'user', text: pick(r, DETAILS), time: '2 days ago' },
      { from: 'agent', text: 'Thanks for reaching out — looking into this now.', time: '1 day ago' },
    ],
  };
});
export const CANNED_REPLIES = [
  'Thanks for reaching out — I have escalated this to the team and will update you shortly.',
  'Your verification has been re-queued. Expect a decision within 24 hours.',
  'I have issued a refund; it should appear in 3–5 business days.',
  'This is resolved on our side. Please clear your cache and try again.',
];

/* ── Risk & fraud (creative module) ──────────────────────────────────── */
export interface RiskAlert {
  id: string; subject: string; avatar: string; kind: string;
  score: number; signals: string[]; status: 'Active' | 'Cleared' | 'Actioned'; opened: string;
}
export const RISK_ALERTS: RiskAlert[] = [
  { id: 'rk1', subject: 'Dr. "Imran Hossain"', avatar: AV[5], kind: 'Identity mismatch', score: 91, signals: ['BMDC number belongs to another doctor', 'Selfie fails liveness check', 'Disposable email domain'], status: 'Active', opened: '20 min ago' },
  { id: 'rk2', subject: 'City Health Point', avatar: LOGOS[2], kind: 'Fake institution', score: 84, signals: ['Trade licence not found in registry', 'Address is a residential flat', '5 doctor invites in 10 minutes'], status: 'Active', opened: '2 hrs ago' },
  { id: 'rk3', subject: 'Dr. Sultana Begum', avatar: AV[1], kind: 'Account takeover', score: 78, signals: ['Login from new country', 'Password + email changed in 1 session', '3 failed 2FA attempts'], status: 'Active', opened: '5 hrs ago' },
  { id: 'rk4', subject: '8 doctor signups', avatar: AV[6], kind: 'Signup velocity', score: 66, signals: ['Same device fingerprint', 'Sequential BMDC numbers', 'Same referral link'], status: 'Cleared', opened: 'Yesterday' },
  { id: 'rk5', subject: 'Dr. Rafiq Uddin', avatar: AV[2], kind: 'Payment fraud', score: 73, signals: ['3 chargebacks in 30 days', 'Card country ≠ profile country'], status: 'Actioned', opened: '2 days ago' },
  { id: 'rk6', subject: 'Job: "Registration fee required"', avatar: LOGOS[0], kind: 'Scam job post', score: 88, signals: ['Asks candidates for money', 'Off-platform contact in description', 'Poster account is 2 days old'], status: 'Active', opened: '3 days ago' },
];
export const RISK_TREND = [4, 6, 5, 8, 7, 9, 6, 11, 9, 12, 10, 9];

/* ── System health (creative module) ─────────────────────────────────── */
export const SERVICES = [
  { name: 'API', status: 'Operational', uptime: 99.98, latencyMs: 128 },
  { name: 'Web app', status: 'Operational', uptime: 99.99, latencyMs: 92 },
  { name: 'Database', status: 'Operational', uptime: 99.97, latencyMs: 14 },
  { name: 'File storage', status: 'Degraded', uptime: 99.42, latencyMs: 640 },
  { name: 'Search', status: 'Operational', uptime: 99.95, latencyMs: 210 },
  { name: 'Notifications', status: 'Operational', uptime: 99.9, latencyMs: 340 },
  { name: 'Payments', status: 'Operational', uptime: 100, latencyMs: 410 },
];
export const LATENCY_SERIES = [120, 118, 130, 145, 140, 138, 150, 165, 158, 149, 162, 140, 135, 128];
export const ERROR_SERIES = [0.2, 0.3, 0.2, 0.4, 0.6, 0.5, 0.3, 0.9, 0.7, 0.5, 0.4, 0.3, 0.3, 0.2];
export const JOBS_QUEUE = [
  { name: 'Email digest', pending: 1240, rate: '820/min', state: 'Running' },
  { name: 'Search reindex', pending: 3, rate: '—', state: 'Idle' },
  { name: 'Verification OCR', pending: 12, rate: '3/min', state: 'Running' },
  { name: 'Image thumbnails', pending: 0, rate: '—', state: 'Idle' },
];
export const INCIDENTS = [
  { id: 'in1', title: 'Elevated file-upload latency', severity: 'Minor', status: 'Monitoring', started: 'Today, 09:12', note: 'Storage provider degraded; uploads retry automatically.' },
  { id: 'in2', title: 'Push notifications delayed', severity: 'Minor', status: 'Resolved', started: '2 days ago', note: 'Queue backlog cleared after worker scale-up.' },
  { id: 'in3', title: 'Partial API outage (5xx)', severity: 'Major', status: 'Resolved', started: '11 days ago', note: 'Bad deploy rolled back within 8 minutes.' },
];

/* ── Experiments & feature flags (creative module) ───────────────────── */
export const FEATURE_FLAGS = [
  { id: 'ff1', name: 'Doctor stories', note: '24-hour photo updates on the doctor feed', on: true, rollout: 100 },
  { id: 'ff2', name: 'Locum board', note: 'Short-notice shift marketplace', on: true, rollout: 100 },
  { id: 'ff3', name: 'AI job matching', note: 'Rank applicants for hospitals automatically', on: false, rollout: 15 },
  { id: 'ff4', name: 'Public hospital pages', note: 'Index hospital profiles for search engines', on: true, rollout: 100 },
  { id: 'ff5', name: 'New signups', note: 'Allow new doctor and hospital registration', on: true, rollout: 100 },
  { id: 'ff6', name: 'In-app video calls', note: 'Interview calls without leaving the app', on: false, rollout: 5 },
];
export interface Experiment {
  id: string; name: string; hypothesis: string; status: 'Running' | 'Completed' | 'Draft';
  metric: string; variants: { name: string; users: number; conv: number }[]; lift: number; confidence: number;
}
export const EXPERIMENTS: Experiment[] = [
  { id: 'ex1', name: 'Onboarding checklist', hypothesis: 'A guided checklist lifts profile completion.', status: 'Running', metric: 'Profile completion', variants: [{ name: 'Control', users: 2140, conv: 41.2 }, { name: 'Checklist', users: 2098, conv: 52.6 }], lift: 27.7, confidence: 96 },
  { id: 'ex2', name: 'Job card layout', hypothesis: 'Showing salary upfront increases applies.', status: 'Running', metric: 'Apply rate', variants: [{ name: 'Control', users: 5600, conv: 8.1 }, { name: 'Salary-first', users: 5540, conv: 9.0 }], lift: 11.1, confidence: 82 },
  { id: 'ex3', name: 'Verification nudge copy', hypothesis: 'Loss-framed copy drives more BMDC uploads.', status: 'Completed', metric: 'Verification start', variants: [{ name: 'Control', users: 3300, conv: 22.4 }, { name: 'Loss-framed', users: 3280, conv: 31.9 }], lift: 42.4, confidence: 99 },
];

/* ── Roles & permissions (creative module) ──────────────────────────── */
export const PERMISSION_MODULES = ['Doctors', 'Hospitals', 'Jobs', 'Content', 'Moderation', 'Verifications', 'Revenue', 'Announcements', 'Support', 'Settings'];
export interface AdminRole { id: string; name: string; members: number; perms: Record<string, 'none' | 'view' | 'manage'>; }
const permFor = (level: 'owner' | 'mod' | 'support' | 'analyst'): Record<string, 'none' | 'view' | 'manage'> =>
  Object.fromEntries(PERMISSION_MODULES.map((m) => {
    if (level === 'owner') return [m, 'manage'];
    if (level === 'mod') return [m, ['Content', 'Moderation', 'Verifications', 'Doctors', 'Hospitals'].includes(m) ? 'manage' : 'view'];
    if (level === 'support') return [m, ['Support', 'Doctors', 'Hospitals'].includes(m) ? 'manage' : m === 'Revenue' ? 'view' : 'none'];
    return [m, ['Settings', 'Support'].includes(m) ? 'none' : 'view'];
  }));
export const ADMIN_ROLES: AdminRole[] = [
  { id: 'ro1', name: 'Owner', members: 1, perms: permFor('owner') },
  { id: 'ro2', name: 'Moderator', members: 3, perms: permFor('mod') },
  { id: 'ro3', name: 'Support Lead', members: 2, perms: permFor('support') },
  { id: 'ro4', name: 'Data Analyst', members: 2, perms: permFor('analyst') },
];
export const ADMIN_TEAM = [
  { id: 'ad1', name: 'You', avatar: AVATARS.farhana, role: 'Owner', lastActive: 'now', twoFA: true },
  { id: 'ad2', name: 'Rifat Chowdhury', avatar: AVATARS.mashrur, role: 'Moderator', lastActive: '10 min ago', twoFA: true },
  { id: 'ad3', name: 'Nabila Karim', avatar: AVATARS.nusrat, role: 'Support Lead', lastActive: '1 hr ago', twoFA: true },
  { id: 'ad4', name: 'Sabbir Ahmed', avatar: AVATARS.adnan, role: 'Moderator', lastActive: 'Yesterday', twoFA: false },
  { id: 'ad5', name: 'Progya Das', avatar: AVATARS.tania, role: 'Data Analyst', lastActive: '3 days ago', twoFA: true },
];

/* ── Analytics deep-dive ─────────────────────────────────────────────── */
export const FUNNEL = [
  { label: 'Visited signup', value: 12400 },
  { label: 'Created account', value: 7300 },
  { label: 'Completed profile', value: 5100 },
  { label: 'Verified', value: 3400 },
  { label: 'Applied / posted', value: 2100 },
];
export const RETENTION = [
  { cohort: 'Apr', size: 640, weeks: [100, 62, 48, 41, 37, 34] },
  { cohort: 'May', size: 710, weeks: [100, 65, 51, 44, 39, 0] },
  { cohort: 'Jun', size: 790, weeks: [100, 68, 55, 47, 0, 0] },
  { cohort: 'Jul', size: 860, weeks: [100, 70, 58, 0, 0, 0] },
  { cohort: 'Aug', size: 930, weeks: [100, 72, 0, 0, 0, 0] },
  { cohort: 'Sep', size: 1010, weeks: [100, 0, 0, 0, 0, 0] },
];
export const GEO_BREAKDOWN = DIVISIONS.map((name, i) => ({
  name,
  doctors: [3120, 1740, 980, 720, 610, 430, 380, 432][i] ?? 300,
  hospitals: [128, 61, 34, 26, 22, 15, 14, 17][i] ?? 12,
  fillRate: [71, 64, 58, 55, 52, 49, 47, 60][i] ?? 50,
}));
export const SPECIALTY_DEMAND = [
  { name: 'Medicine', openings: 210, applicants: 1840 },
  { name: 'Cardiology', openings: 96, applicants: 720 },
  { name: 'Paediatrics', openings: 88, applicants: 910 },
  { name: 'Emergency', openings: 140, applicants: 640 },
  { name: 'Anaesthesia', openings: 74, applicants: 300 },
  { name: 'Radiology', openings: 52, applicants: 210 },
];
export const ENGAGEMENT = { dau: 3120, wau: 9840, mau: 21400, stickiness: 14.6 };

/* ── helpers ─────────────────────────────────────────────────────────── */
export const platformCounts = () => ({
  users: ADMIN_USERS.length,
  hospitals: ADMIN_HOSPITALS.length,
  jobs: ADMIN_JOBS.length,
  content: ADMIN_POSTS.length,
  openReports: ADMIN_REPORTS.filter((r) => r.status === 'Open').length,
  pendingVerifications: ADMIN_VERIFICATIONS.filter((v) => v.status === 'Pending').length,
  openTickets: TICKETS.filter((t) => t.status === 'Open').length,
  riskAlerts: RISK_ALERTS.filter((r) => r.status === 'Active').length,
  failedInvoices: INVOICES.filter((i) => i.status === 'Failed').length,
});

export const taka = (n: number) => {
  if (n >= 10_000_000) return `৳ ${(n / 10_000_000).toFixed(2)} Cr`;
  if (n >= 100_000) return `৳ ${(n / 100_000).toFixed(1)}L`;
  if (n >= 1000) return `৳ ${(n / 1000).toFixed(0)}k`;
  return `৳ ${n}`;
};
