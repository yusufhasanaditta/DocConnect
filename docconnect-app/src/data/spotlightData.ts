import { AVATARS, STORIES } from './doctorData';

/** Spotlight is a story rail, not a doctor list. A card can be a doctor, a
 *  hospital announcement, a health camp, a CME course or a sponsored ad, and
 *  each opens full screen with its own frames and its own call to action. */

const shot = (id: string, w = 800, h = 1200) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&h=${h}&auto=format&fit=crop`;

export const IMG = {
  hospitalExterior: shot('photo-1586773860418-d37222d8fce3'),
  hospitalLobby: shot('photo-1519494026892-80bbd2d6fd0d'),
  ward: shot('photo-1538108149393-fbbd81895907'),
  surgery: shot('photo-1551190822-a9333d879b1f'),
  lab: shot('photo-1579165466741-7f35e4755660'),
  medicine: shot('photo-1584308666744-24d5c474f2ae'),
  pills: shot('photo-1471864190281-a93a3070b6de'),
  pharmacy: shot('photo-1587854692152-cbe660dbde88'),
  camp: shot('photo-1576091160550-2173dba999ef'),
  conference: shot('photo-1540575467063-178a50c2df87'),
  stethoscope: shot('photo-1584982751601-97dcc096659c'),
  ecg: shot('photo-1628348070889-cb656235b4eb'),
  clinician: shot('photo-1576091160399-112ba8d25d1d'),
  ambulance: shot('photo-1587745416684-47953f16f02f'),
  xray: shot('photo-1516069677018-378515003435'),
  coat: shot('photo-1532938911079-1b06ac7ceec7'),
};

export type SpotlightKind = 'doctor' | 'hospital' | 'camp' | 'course' | 'ad';

export interface SpotlightSlide {
  /** Photo address. Empty when the slide is a plain `background`. */
  image: string;
  background?: string;
  headline: string;
  body: string;
}

export interface Spotlight {
  id: string;
  kind: SpotlightKind;
  /** Rail thumbnail */
  cover: string;
  /** Rail caption */
  title: string;
  subtitle: string;
  /** Small chip on the card and in the story header */
  badge: string;
  /** Story header identity */
  author: string;
  authorAvatar?: string;
  posted: string;
  slides: SpotlightSlide[];
  cta: { label: string; to: string };
  sponsored?: boolean;
}

/** Each kind gets its own action verb — a doctor card should not say
 *  "Learn more" and an ad should never say "View profile". */
export const KIND_LABEL: Record<SpotlightKind, string> = {
  doctor: 'Doctor',
  hospital: 'Hospital',
  camp: 'Health Camp',
  course: 'CME Course',
  ad: 'Sponsored',
};

export const SPOTLIGHTS: Spotlight[] = [
  {
    id: 'tahmid',
    kind: 'doctor',
    cover: IMG.ecg,
    title: 'Dr. Tahmid Islam',
    subtitle: 'Rising Expert · Cardiology',
    badge: 'Rising Expert',
    author: 'Dr. Tahmid Islam',
    authorAvatar: AVATARS.tahmid,
    posted: '2h ago',
    slides: [
      {
        image: IMG.ecg,
        headline: '500+ cardiac cases this year',
        body: 'Dr. Tahmid Islam leads the interventional cardiology unit at Jonaki City Hospital, Sylhet.',
      },
      {
        image: IMG.surgery,
        headline: 'Pioneering primary PCI in Sylhet',
        body: 'Door-to-balloon times cut to under 60 minutes across the last two quarters.',
      },
      {
        image: IMG.coat,
        headline: 'Open to collaboration',
        body: 'Currently mentoring three FCPS trainees and open to joint research on acute coronary syndromes.',
      },
    ],
    cta: { label: 'View Profile', to: '/app/doctor/tahmid' },
  },
  {
    id: 'greenlife-cathlab',
    kind: 'hospital',
    cover: IMG.hospitalExterior,
    title: 'Nodi General Hospital',
    subtitle: 'New Cardiac Cath Lab',
    badge: 'New Dept.',
    author: 'Nodi General Hospital',
    posted: '5h ago',
    slides: [
      {
        image: IMG.hospitalExterior,
        headline: 'Our new Cardiac Cath Lab is open',
        body: 'State-of-the-art catheterisation suite now running 24/7 at our Dhanmondi campus.',
      },
      {
        image: IMG.hospitalLobby,
        headline: 'Built around the patient',
        body: 'Dedicated recovery bays, on-site imaging and a same-day discharge pathway.',
      },
      {
        image: IMG.surgery,
        headline: 'We are hiring',
        body: 'Two Consultant Cardiologist positions are open for the new unit.',
      },
    ],
    cta: { label: 'View Openings', to: '/app/jobs' },
  },
  {
    id: 'diabetes-camp',
    kind: 'camp',
    cover: IMG.clinician,
    title: 'Free Diabetes Camp',
    subtitle: 'Volunteers needed · Dhaka',
    badge: 'Health Camp',
    author: 'Shimul Medical College',
    posted: '8h ago',
    slides: [
      {
        image: IMG.camp,
        headline: 'Free diabetes screening camp',
        body: 'Saturday, 8 AM – 4 PM at Mirpur Community Centre. Open to all residents.',
      },
      {
        image: IMG.clinician,
        headline: '12 volunteer doctors needed',
        body: 'Internal medicine, endocrinology and general practice. CME credits provided.',
      },
    ],
    cta: { label: 'Join as Volunteer', to: '/app/locum' },
  },
  {
    id: 'cardiocare-ad',
    kind: 'ad',
    cover: IMG.pharmacy,
    title: 'CardioCare 40mg',
    subtitle: 'Now in Bangladesh',
    badge: 'Sponsored',
    author: 'Meridian Pharmaceuticals',
    posted: 'Promoted',
    sponsored: true,
    slides: [
      {
        image: IMG.pharmacy,
        headline: 'CardioCare 40mg is now available',
        body: 'Once-daily atorvastatin, bioequivalence-tested and available across 3,000 pharmacies nationwide.',
      },
      {
        image: IMG.pills,
        headline: 'Request a sample pack',
        body: 'Free clinical sample packs and prescribing information for registered practitioners.',
      },
    ],
    cta: { label: 'Learn More', to: '/app/notifications' },
  },
  {
    id: 'acls-course',
    kind: 'course',
    cover: IMG.conference,
    title: 'ACLS Certification',
    subtitle: '12 CME credits',
    badge: 'CME Course',
    author: 'Bangladesh Heart Foundation',
    posted: '1d ago',
    slides: [
      {
        image: IMG.conference,
        headline: 'Advanced Cardiac Life Support',
        body: 'Two-day certification course, 14–15 September, BICC Dhaka. 12 CME credits on completion.',
      },
      {
        image: IMG.stethoscope,
        headline: 'Hands-on simulation',
        body: 'Megacode scenarios, airway management and rhythm recognition with live instructor feedback.',
      },
    ],
    cta: { label: 'Enrol Now', to: '/app/cme' },
  },
  {
    id: 'nusrat',
    kind: 'doctor',
    cover: IMG.lab,
    title: 'Dr. Nusrat Jahan',
    subtitle: 'Research Leader · Paediatrics',
    badge: 'Research',
    author: 'Dr. Nusrat Jahan',
    authorAvatar: AVATARS.nusrat,
    posted: '1d ago',
    slides: [
      {
        image: IMG.lab,
        headline: 'Published in the Lancet Regional Health',
        body: 'A three-year cohort study on childhood asthma outcomes across urban Dhaka.',
      },
      {
        image: IMG.ward,
        headline: '1,200 children followed',
        body: 'The study links indoor air quality to exacerbation frequency in under-tens.',
      },
    ],
    cta: { label: 'View Profile', to: '/app/doctor/nusrat' },
  },
  {
    id: 'urgent-locum',
    kind: 'hospital',
    cover: IMG.ambulance,
    title: 'Urgent Locum',
    subtitle: 'Tonight · Chattogram',
    badge: 'Urgent',
    author: 'Jonaki City Hospital',
    posted: '3h ago',
    slides: [
      {
        image: IMG.ambulance,
        headline: 'Cardiologist needed tonight',
        body: 'On-call cover, 8 PM to 8 AM in the CCU. Transport and accommodation provided.',
      },
      {
        image: IMG.xray,
        headline: 'Five doctors have responded',
        body: 'Respond through the Locum Board and our team will confirm within the hour.',
      },
    ],
    cta: { label: 'Respond Now', to: '/app/locum' },
  },
];

const STORY_DETAIL: Record<string, { posted: string; slides: SpotlightSlide[] }> = {
  tania: {
    posted: '1h ago',
    slides: [
      { image: IMG.ecg, headline: 'Case update: chest pain with a normal ECG', body: 'Serial troponins changed the plan. The full discussion is in the feed.' },
      { image: IMG.ward, headline: 'What we changed on the ward', body: 'Repeat ECG and troponin at three hours for every atypical presentation.' },
    ],
  },
  greenlife: { posted: '5h ago', slides: SPOTLIGHTS.find((s) => s.id === 'greenlife-cathlab')!.slides },
  popular: { posted: '8h ago', slides: SPOTLIGHTS.find((s) => s.id === 'diabetes-camp')!.slides },
  adnan: {
    posted: '1d ago',
    slides: [
      { image: IMG.surgery, headline: '500th arthroscopic procedure', body: 'Grateful to the team at Chattogram Medical for their support over the last six years.' },
    ],
  },
};

/** The Home stories, in the shape the story player reads. */
export const STORY_ITEMS: Spotlight[] = STORIES.map((s) => {
  const { posted, slides } = STORY_DETAIL[s.id];
  const isHospital = s.kind === 'hospital';
  return {
    id: s.id, kind: s.kind, cover: slides[0].image, title: s.name, subtitle: s.note, badge: s.note,
    author: s.name, authorAvatar: s.avatar || undefined, posted, slides,
    cta: isHospital
      ? { label: 'View Hospital', to: `/app/hospital/${s.id}` }
      : { label: 'View Profile', to: `/app/doctor/${s.id}` },
  };
});

/** Pathao-style promo tiles. Each carries its own tint so the rail reads as a
 *  set of distinct destinations rather than a row of identical buttons. */
export interface QuickTile {
  id: string;
  label: string;
  title: string;
  note: string;
  to: string;
  tint: 'orange' | 'blue' | 'green' | 'teal';
  badge?: string;
  image: string;
}

export const QUICK_TILES: QuickTile[] = [
  {
    id: 'jobs', label: 'Jobs', title: 'Find your next role', note: '',
    to: '/app/jobs', tint: 'orange', image: IMG.hospitalExterior,
  },
  {
    id: 'locum', label: 'Locum Board', title: 'Pick up a shift', note: '',
    to: '/app/locum', tint: 'blue', image: IMG.ambulance,
  },
  {
    id: 'cme', label: 'CME Tracker', title: 'Track your credits', note: '',
    to: '/app/cme', tint: 'green', image: IMG.conference,
  },
  {
    id: 'network', label: 'My Network', title: 'Grow your circle', note: '',
    to: '/app/network', tint: 'teal', image: IMG.clinician,
  },
  {
    id: 'pay', label: 'Shift Pay', title: 'See who owes you', note: '',
    to: '/app/pay', tint: 'orange', image: IMG.clinician,
  },
];
