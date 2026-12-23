import type { Availability, Post } from '../data/doctorData';
import { findIdentifiers } from '../lib/anonymize';
import { formatPeriod } from '../lib/schedule';
import {
  ECOSYSTEM_SCHEMA_VERSION,
  type CareerAvailability, type Chamber, type ClosedLoopReferral, type ConsultationFee, type ContractErrorCode,
  type ContractResult, type HospitalDoctorProfile, type LocumPreferences, type PatientEducationCard,
  type PracticeStatus, type PublicDoctorProfile, type QueueBroadcast,
} from '../types/ecosystem';

/** Turns this app's own records into the contracts other apps receive.
 *
 *  Every builder names each field it lets out. Never spread a source object
 *  here: that is how a private field ends up in front of a patient.
 *
 *  These checks shape what the interface shows. A server must repeat them
 *  before any real data leaves it, because a browser cannot enforce access. */

export interface ProfileSource {
  doctorId: string;
  bmdcNumber: string;
  isVerified: boolean;
  displayName: string;
  photoUrl?: string;
  specialties: string[];
  languages: string[];
  bio: string;
  practice: {
    status: PracticeStatus;
    chambers: Chamber[];
    fee: ConsultationFee | null;
    averageWaitMinutes: number | null;
  };
  career: {
    /** The doctor's own switch: may verified hospitals see any of this? */
    isShared: boolean;
    availability: Availability;
    experience: { role: string; org: string; start: string; end: string }[];
    education: { degree: string; org: string; period: string }[];
    locum: Omit<LocumPreferences, 'isOpenToLocum'>;
  };
}

const CAREER: Record<Availability, CareerAvailability> = {
  open: 'OPEN_TO_OPPORTUNITIES',
  locum: 'OPEN_TO_LOCUM',
  employed: 'CURRENTLY_EMPLOYED',
  unspecified: 'NOT_SPECIFIED',
};

const SUMMARY_LENGTH = 180;
const WORDS_PER_MINUTE = 200;
const schemaVersion = ECOSYSTEM_SCHEMA_VERSION;

const fail = (code: ContractErrorCode, message: string) => ({ ok: false, code, message }) as const;

export const toPublicProfile = (s: ProfileSource): PublicDoctorProfile => ({
  schemaVersion,
  doctorId: s.doctorId,
  bmdcNumber: s.bmdcNumber,
  isVerified: s.isVerified,
  displayName: s.displayName,
  photoUrl: s.photoUrl,
  specialties: s.specialties,
  languages: s.languages,
  chambers: s.practice.chambers,
  consultationFee: s.practice.fee,
  practiceStatus: s.practice.status,
  averageWaitMinutes: s.practice.averageWaitMinutes,
  publicBio: s.bio,
});

export const toHospitalProfile = (
  s: ProfileSource, viewer: { isVerified: boolean },
): ContractResult<HospitalDoctorProfile> => {
  if (!viewer.isVerified) return fail('HOSPITAL_NOT_VERIFIED', 'Career details open once your hospital is verified.');
  if (!s.career.isShared) return fail('CAREER_DATA_HIDDEN', 'This doctor is not sharing career details with hospitals.');
  const { availability, experience, education, locum } = s.career;
  return {
    ok: true,
    data: {
      ...toPublicProfile(s),
      careerAvailability: CAREER[availability],
      experience: experience.map((e) => ({
        title: e.role, organisation: e.org, period: formatPeriod(e.start, e.end), isCurrent: !e.end,
      })),
      education: education.map((e) => ({ title: e.degree, organisation: e.org, period: e.period, isCurrent: false })),
      locumPreferences: {
        isOpenToLocum: availability === 'locum',
        cities: locum.cities,
        minimumNoticeHours: locum.minimumNoticeHours,
      },
    },
  };
};

export const toQueueBroadcast = (
  doctorId: string, queue: Pick<QueueBroadcast, 'status' | 'delayMinutes' | 'updatedAt'>,
): QueueBroadcast => ({
  schemaVersion,
  doctorId,
  status: queue.status,
  delayMinutes: queue.status === 'DELAYED' ? Math.max(0, queue.delayMinutes) : 0,
  updatedAt: queue.updatedAt,
});

/** Only public articles reach patients. Case discussions never do. */
export const toEducationCard = (post: Post): ContractResult<PatientEducationCard> => {
  if (post.kind !== 'Article' || post.caseNotes || (post.audience ?? 'public') !== 'public') {
    return fail('INVALID_INPUT', 'Only public articles can be shown to patients.');
  }
  if (findIdentifiers(`${post.title} ${post.body}`).length) {
    return fail('CONTAINS_PATIENT_IDENTIFIERS', 'Remove anything that identifies a patient first.');
  }
  const words = post.body.trim().split(/\s+/);
  const summary = post.body.length <= SUMMARY_LENGTH
    ? post.body
    : `${post.body.slice(0, SUMMARY_LENGTH).replace(/\s+\S*$/, '')}…`;
  return {
    ok: true,
    data: {
      schemaVersion,
      cardId: post.id,
      doctorId: post.authorId,
      authorName: post.author,
      title: post.title,
      summary,
      readMinutes: Math.max(1, Math.round(words.length / WORDS_PER_MINUTE)),
    },
  };
};

/** The Patient App matches referralId to a person on its own side, so notes
 *  that identify someone are refused, not cleaned up. */
export const toReferral = (
  input: Omit<ClosedLoopReferral, 'schemaVersion'>,
): ContractResult<ClosedLoopReferral> => {
  const notesSummary = input.notesSummary.trim();
  if (!input.referralId || !input.fromDoctorId || !input.toDoctorId || !notesSummary) {
    return fail('INVALID_INPUT', 'A referral needs both doctors and a short summary.');
  }
  if (input.fromDoctorId === input.toDoctorId) return fail('INVALID_INPUT', 'Choose a different doctor to refer to.');
  const found = findIdentifiers(notesSummary);
  if (found.length) return fail('CONTAINS_PATIENT_IDENTIFIERS', `The summary contains ${found.join(', ')}. Remove it first.`);
  return {
    ok: true,
    data: {
      schemaVersion,
      referralId: input.referralId,
      fromDoctorId: input.fromDoctorId,
      toDoctorId: input.toDoctorId,
      urgency: input.urgency,
      notesSummary,
      consentScope: input.consentScope,
    },
  };
};
