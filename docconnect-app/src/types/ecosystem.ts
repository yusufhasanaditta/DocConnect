/** Contracts shared between DocConnect (doctor + hospital) and the Patient App.
 *
 *  Three visibility tiers, one type per tier:
 *    1. Public          PublicDoctorProfile, QueueBroadcast, PatientEducationCard
 *    2. Verified hospital  HospitalDoctorProfile
 *    3. Private to the doctor  never leaves this app, so it has no contract here
 *
 *  Compatibility rule: within a major version, only add optional fields. Never
 *  rename, remove or retype one. Consumers must ignore fields they don't know. */

export const ECOSYSTEM_SCHEMA_VERSION = '1.0';

export interface Versioned {
  schemaVersion: string;
}

export type PracticeStatus =
  | 'ACCEPTING_BOOKINGS'
  | 'TELECONSULT_LIVE'
  | 'RUNNING_LATE'
  | 'ON_LEAVE';

export type CareerAvailability =
  | 'OPEN_TO_OPPORTUNITIES'
  | 'OPEN_TO_LOCUM'
  | 'CURRENTLY_EMPLOYED'
  | 'NOT_SPECIFIED';

/** 0 = Sunday, matching Date.getDay(). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface ChamberSlot {
  slotId: string;
  chamberId: string;
  weekday: Weekday;
  /** 24-hour local time, HH:mm (Asia/Dhaka). */
  startTime: string;
  endTime: string;
  capacity: number;
}

export interface Chamber {
  chamberId: string;
  name: string;
  address: string;
  city: string;
  slots: ChamberSlot[];
}

export interface ConsultationFee {
  amount: number;
  currency: 'BDT';
}

/** Everything a patient may see. Contains no career or employment signal. */
export interface PublicDoctorProfile extends Versioned {
  doctorId: string;
  bmdcNumber: string;
  isVerified: boolean;
  displayName: string;
  specialties: string[];
  languages: string[];
  chambers: Chamber[];
  /** null when the doctor has not published a fee. */
  consultationFee: ConsultationFee | null;
  practiceStatus: PracticeStatus;
  averageWaitMinutes: number | null;
  publicBio: string;
  photoUrl?: string;
}

export interface CareerTimelineEntry {
  title: string;
  organisation: string;
  period: string;
  isCurrent: boolean;
}

export interface LocumPreferences {
  isOpenToLocum: boolean;
  cities: string[];
  minimumNoticeHours: number;
}

/** Public profile plus career data. Only ever built for a verified hospital,
 *  and only while the doctor allows it. */
export interface HospitalDoctorProfile extends PublicDoctorProfile {
  careerAvailability: CareerAvailability;
  experience: CareerTimelineEntry[];
  education: CareerTimelineEntry[];
  locumPreferences: LocumPreferences;
}

export type QueueStatus = 'ON_TIME' | 'DELAYED' | 'PAUSED' | 'ENDED';

/** Live chamber-queue signal pushed to waiting patients. */
export interface QueueBroadcast extends Versioned {
  doctorId: string;
  status: QueueStatus;
  delayMinutes: number;
  /** ISO 8601, UTC. */
  updatedAt: string;
}

/** Plain-language summary of a doctor's article for the Patient App. */
export interface PatientEducationCard extends Versioned {
  cardId: string;
  doctorId: string;
  authorName: string;
  title: string;
  summary: string;
  readMinutes: number;
}

export type ReferralUrgency = 'ROUTINE' | 'URGENT' | 'EMERGENCY';

/** What the patient agreed to share with the receiving doctor. */
export type ConsentScope = 'SUMMARY_ONLY' | 'SUMMARY_AND_REPORTS' | 'FULL_RECORD';

/** Doctor-to-doctor referral. Carries no patient identity: the Patient App
 *  resolves referralId to a person on its own side, after consent. */
export interface ClosedLoopReferral extends Versioned {
  referralId: string;
  fromDoctorId: string;
  toDoctorId: string;
  urgency: ReferralUrgency;
  notesSummary: string;
  consentScope: ConsentScope;
}

/** Expected failures are returned, not thrown. */
export type ContractErrorCode =
  | 'HOSPITAL_NOT_VERIFIED'
  | 'CAREER_DATA_HIDDEN'
  | 'CONTAINS_PATIENT_IDENTIFIERS'
  | 'INVALID_INPUT';

export type ContractResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ContractErrorCode; message: string };
