import {
  AVAILABILITY, CERTIFICATES, EDUCATION, ENDORSEMENTS, EXPERIENCE, HIGHLIGHTS, LANGUAGES, ME, MY_POSTS,
  POST_KIND_FILTERS, type Availability, type BodyRegion, type CmeActivity, type LocumNeed, type Post, type PostKind,
} from '../data/doctorData';
import type { Comment } from '../data/feedData';
import { MY_PAY, MY_RENEWALS } from '../data/practiceData';
import { IMG } from '../data/spotlightData';
import {
  HOSPITAL, HOSPITAL_JOBS, HOSPITAL_POSTS, INTERVIEWS, PIPELINE_STAGES, SAVED_DOCTOR_IDS,
  type HospitalJob, type HospitalPost, type Interview, type LocumRequest, type LocumResponse, type Stage,
} from '../data/hospitalData';
import type { PracticeStatus, QueueStatus } from '../types/ecosystem';
import type { PayRecord } from '../lib/pay';
import type { Renewal } from '../lib/renewals';
import type { ScheduleEntry } from '../lib/schedule';

export const STORAGE_KEY = 'docconnect.state.v1';

export interface QueueState {
  status: QueueStatus;
  delayMinutes: number;
  updatedAt: string;
}

/** Everything the doctor can edit about themselves. */
export const DEFAULT_PROFILE = {
  name: ME.name,
  avatar: ME.avatar,
  cover: IMG.hospitalLobby,
  degrees: ME.degrees,
  title: ME.title,
  location: ME.location,
  yearsExp: ME.yearsExp,
  about: ME.about,
  specializations: ME.specializations,
  endorsements: ENDORSEMENTS,
  languages: LANGUAGES,
  highlights: HIGHLIGHTS,
  experience: EXPERIENCE,
  education: EDUCATION,
  certificates: CERTIFICATES,
};
export type EditableProfile = typeof DEFAULT_PROFILE;

export const DEFAULT_HOSPITAL = {
  name: HOSPITAL.name,
  logo: HOSPITAL.logo,
  cover: HOSPITAL.cover,
  type: 'General Hospital',
  phone: '+880 9600 123456',
  email: 'careers@nodihospital.example',
  website: 'nodihospital.example',
  address: 'House 32, Road 8, Dhanmondi, Dhaka 1205',
  city: 'Dhaka',
  about: HOSPITAL.about,
  beds: '500',
  doctors: '250',
};
export type EditableHospital = typeof DEFAULT_HOSPITAL;

/** What the post composer holds, so an unfinished post can be kept. */
export interface ComposerDraft {
  kind: PostKind;
  title: string;
  text: string;
  findings: string;
  differential: string;
  question: string;
  region: BodyRegion | '';
  images: string[];
  video: string;
  document: string;
  poll: string[];
  location: string;
  audience: NonNullable<Post['audience']>;
}

export const EMPTY_DRAFT: ComposerDraft = {
  kind: 'General Update', title: '', text: '', findings: '', differential: '', question: '', region: '',
  images: [], video: '', document: '', poll: [], location: '', audience: 'public',
};

/** The doctor's own story. One at a time, gone after a day. */
export interface MyStory {
  text: string;
  /** CSS gradient, or a photo address when `photo` is set. */
  background: string;
  photo: string;
  createdAt: string;
}

/** Only what the user changed is stored; fixtures are merged in on read.
 *  Nothing here may identify a patient: localStorage is not a place for PHI. */
export interface AppState {
  profile: Partial<EditableProfile>;
  career: Availability;
  visibleToHospitals: boolean;
  practice: PracticeStatus;
  queue: QueueState;
  loggedCme: CmeActivity[];
  locumPosts: LocumNeed[];
  locumResponses: string[];
  schedule: ScheduleEntry[];
  pay: PayRecord[];
  renewals: Renewal[];
  myPosts: Post[];
  myStory: MyStory | null;
  likedPosts: string[];
  savedPosts: string[];
  pendingConnections: string[];
  /** Doctors who agreed to connect. */
  connections: string[];
  /** Whole comment list of a post once somebody has added to it. */
  postComments: Record<string, Comment[]>;
  /** Invitations already accepted or declined. */
  answeredInvites: string[];
  followedDoctors: string[];
  blockedDoctors: string[];
  savedJobs: string[];
  followedHospitals: string[];
  readNotifications: string[];
  readConversations: string[];
  hospitalReadNotifications: string[];
  hospitalReadConversations: string[];
  applicantStages: Record<string, Stage>;
  savedDoctors: string[];
  postDraft: ComposerDraft;
  pollVotes: Record<string, number>;
  hospitalProfile: Partial<EditableHospital>;
  hospitalPosts: HospitalPost[];
  hospitalLocums: LocumRequest[];
  locumDecisions: Record<string, LocumResponse['status']>;
  hospitalJobs: HospitalJob[];
  interviews: Interview[];
  /** Ids of settings switches that are off, e.g. "doctor.email". */
  switchedOff: string[];
}

export const DEFAULT_STATE: AppState = {
  profile: {},
  career: 'open',
  visibleToHospitals: true,
  practice: 'ACCEPTING_BOOKINGS',
  queue: { status: 'ON_TIME', delayMinutes: 0, updatedAt: '' },
  loggedCme: [],
  locumPosts: [],
  locumResponses: [],
  schedule: [],
  pay: MY_PAY,
  renewals: MY_RENEWALS,
  myPosts: MY_POSTS,
  myStory: null,
  likedPosts: [],
  savedPosts: [],
  pendingConnections: [],
  connections: ['tania', 'adnan', 'mashrur', 'pop-m1', 'cc-o1'],
  postComments: {},
  answeredInvites: [],
  followedDoctors: ['tahmid', 'nusrat', 'tania', 'pop-c2'],
  blockedDoctors: [],
  savedJobs: [],
  followedHospitals: [],
  readNotifications: [],
  readConversations: [],
  hospitalReadNotifications: [],
  hospitalReadConversations: [],
  applicantStages: {},
  savedDoctors: SAVED_DOCTOR_IDS,
  postDraft: EMPTY_DRAFT,
  pollVotes: {},
  hospitalProfile: {},
  hospitalPosts: HOSPITAL_POSTS,
  hospitalLocums: [],
  locumDecisions: {},
  hospitalJobs: HOSPITAL_JOBS,
  interviews: INTERVIEWS,
  switchedOff: ['doctor.email'],
};

type Guard<T> = (v: unknown) => v is T;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === 'string';
const isBoolean = (v: unknown): v is boolean => typeof v === 'boolean';
const oneOf = <T extends string>(...allowed: readonly T[]): Guard<T> => (v): v is T => allowed.includes(v as T);
const listOf = <T>(guard: Guard<T>): Guard<T[]> => (v): v is T[] => Array.isArray(v) && v.every(guard);
/** Checks the fields the UI dereferences; anything optional is left alone. */
const shape = <T>(fields: Record<string, 'string' | 'number' | 'boolean'>): Guard<T> => (v): v is T =>
  isRecord(v) && Object.entries(fields).every(([k, type]) => typeof v[k] === type);

const partialOf = <T extends object>(defaults: T): Guard<Partial<T>> => (v): v is Partial<T> =>
  isRecord(v) && Object.entries(v).every(([k, value]) => {
    const base: unknown = defaults[k as keyof T];
    if (!Array.isArray(base)) return typeof value === typeof base;
    return Array.isArray(value) && value.every((x) => typeof x === typeof (base[0] ?? '') && x !== null);
  });
const isStage = oneOf<Stage>(...PIPELINE_STAGES, 'Rejected');
const isQueueStatus = oneOf<QueueStatus>('ON_TIME', 'DELAYED', 'PAUSED', 'ENDED');
const strings = listOf(isString);

const GUARDS: { [K in keyof AppState]: Guard<AppState[K]> } = {
  profile: partialOf(DEFAULT_PROFILE),
  career: oneOf<Availability>(...(Object.keys(AVAILABILITY) as Availability[])),
  visibleToHospitals: isBoolean,
  practice: oneOf<PracticeStatus>('ACCEPTING_BOOKINGS', 'TELECONSULT_LIVE', 'RUNNING_LATE', 'ON_LEAVE'),
  queue: (v): v is QueueState =>
    isRecord(v) && isQueueStatus(v.status) && typeof v.delayMinutes === 'number' && isString(v.updatedAt),
  loggedCme: listOf(shape<CmeActivity>({ id: 'string', name: 'string', org: 'string', credits: 'number', date: 'string' })),
  locumPosts: listOf(shape<LocumNeed>({ id: 'string', role: 'string', hospital: 'string', location: 'string', date: 'string', start: 'string', end: 'string', responses: 'number' })),
  locumResponses: strings,
  schedule: listOf(shape<ScheduleEntry>({ id: 'string', kind: 'string', title: 'string', place: 'string', date: 'string', start: 'string', end: 'string' })),
  pay: listOf(shape<PayRecord>({ id: 'string', title: 'string', place: 'string', date: 'string', start: 'string', end: 'string', amount: 'number', due: 'string', paidOn: 'string' })),
  renewals: listOf(shape<Renewal>({ id: 'string', name: 'string', expires: 'string' })),
  myPosts: listOf(shape<Post>({ id: 'string', title: 'string', body: 'string', kind: 'string', authorId: 'string', author: 'string' })),
  myStory: (v): v is MyStory | null =>
    v === null || shape<MyStory>({ text: 'string', background: 'string', photo: 'string', createdAt: 'string' })(v),
  likedPosts: strings,
  savedPosts: strings,
  pendingConnections: strings,
  connections: strings,
  postComments: (v): v is AppState['postComments'] => isRecord(v) && Object.values(v).every(listOf(shape<Comment>({ id: 'string', author: 'string', avatar: 'string', role: 'string', text: 'string', time: 'string', likes: 'number' }))),
  answeredInvites: strings,
  followedDoctors: strings,
  blockedDoctors: strings,
  savedJobs: strings,
  followedHospitals: strings,
  readNotifications: strings,
  readConversations: strings,
  hospitalReadNotifications: strings,
  hospitalReadConversations: strings,
  applicantStages: (v): v is Record<string, Stage> => isRecord(v) && Object.values(v).every(isStage),
  savedDoctors: strings,
  postDraft: (v): v is ComposerDraft =>
    partialOf(EMPTY_DRAFT)(v)
    && Object.keys(EMPTY_DRAFT).every((k) => k in v)
    && oneOf<PostKind>(...POST_KIND_FILTERS, 'General Update')(v.kind),
  pollVotes: (v): v is Record<string, number> => isRecord(v) && Object.values(v).every((n) => typeof n === 'number'),
  hospitalProfile: partialOf(DEFAULT_HOSPITAL),
  hospitalPosts: listOf((v): v is HospitalPost =>
    shape<HospitalPost>({ id: 'string', state: 'string', kind: 'string', date: 'string', body: 'string', likes: 'number' })(v)
    && strings(v.images)),
  hospitalLocums: listOf(shape<LocumRequest>({ id: 'string', role: 'string', when: 'string', department: 'string', rate: 'string', responses: 'number', state: 'string' })),
  locumDecisions: (v): v is AppState['locumDecisions'] =>
    isRecord(v) && Object.values(v).every(oneOf<LocumResponse['status']>('Pending', 'Accepted', 'Declined')),
  hospitalJobs: listOf((v): v is HospitalJob =>
    shape<HospitalJob>({
      id: 'string', title: 'string', department: 'string', type: 'string', location: 'string', state: 'string', posted: 'string',
      applications: 'number', shortlisted: 'number', interview: 'number', hired: 'number', experience: 'string',
      qualification: 'string', vacancies: 'number', salary: 'string', overview: 'string',
    })(v) && strings((v as HospitalJob).requirements) && strings((v as HospitalJob).responsibilities)),
  interviews: listOf((v): v is Interview =>
    shape<Interview>({
      id: 'string', applicantId: 'string', name: 'string', avatar: 'string', role: 'string', date: 'string', time: 'string',
      duration: 'string', mode: 'string', link: 'string', reminder: 'string', notes: 'string', status: 'string',
    })(v) && strings((v as Interview).interviewers)),
  switchedOff: strings,
};

/** Storage can be stale, hand-edited or from an older build, so each field is
 *  checked on its own and a bad one falls back without losing the rest. */
export const parseState = (raw: string | null): AppState => {
  if (!raw) return DEFAULT_STATE;
  let stored: unknown;
  try {
    stored = JSON.parse(raw);
  } catch {
    return DEFAULT_STATE;
  }
  if (!isRecord(stored)) return DEFAULT_STATE;
  const source = stored;
  const entries = (Object.keys(DEFAULT_STATE) as (keyof AppState)[]).map((k) => [
    k,
    GUARDS[k](source[k]) ? source[k] : DEFAULT_STATE[k],
  ]);
  return Object.fromEntries(entries) as AppState;
};

const queueNow = (status: QueueStatus, delayMinutes = 0): QueueState => ({
  status, delayMinutes, updatedAt: new Date().toISOString(),
});

/** Practice status and the queue broadcast describe the same reality to
 *  patients, so they are only ever changed together. */
export const practicePatch = (practice: PracticeStatus, delayMinutes = 15): Pick<AppState, 'practice' | 'queue'> => {
  if (practice === 'RUNNING_LATE') return { practice, queue: queueNow('DELAYED', delayMinutes) };
  if (practice === 'ON_LEAVE') return { practice, queue: queueNow('ENDED') };
  return { practice, queue: queueNow('ON_TIME') };
};

export const pausePatch = (): Pick<AppState, 'queue'> => ({ queue: queueNow('PAUSED') });

export const toggleId = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
