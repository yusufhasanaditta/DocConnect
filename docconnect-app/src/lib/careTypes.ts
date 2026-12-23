export type Role = 'patient' | 'doctor' | 'hospital';
export interface Actor { id: string; role: Role; name: string }

/** now: free to take someone. chamber: seeing a queue. off: outside hours. */
export type DoctorStatus = 'now' | 'chamber' | 'off' | 'leave';
export interface Presence {
  status: DoctorStatus;
  /** Serial being seen, 0 before the session starts. */
  serving: number;
  waiting: number;
  delay: number;
  video: boolean;
  /** Date of the session `serving` counts in. */
  session: string;
}

export type EmergencyState = 'open' | 'busy' | 'full';
export interface Beds {
  icuFree: number;
  icuTotal: number;
  wardFree: number;
  wardTotal: number;
  ambulances: number;
  emergency: EmergencyState;
  updatedAt: number;
}

export type VisitMode = 'chamber' | 'video';
export type VisitStatus = 'booked' | 'serving' | 'done' | 'cancelled';
export interface Visit {
  id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  mode: VisitMode;
  date: string;
  time: string;
  serial: number;
  fee: number;
  status: VisitStatus;
  referral?: string;
  createdAt: number;
}

export type Urgency = 'ROUTINE' | 'URGENT' | 'EMERGENCY';
export type ReferralStep = 'sent' | 'accepted' | 'booked' | 'seen' | 'replied' | 'declined';
export interface Referral {
  id: string;
  /** What the patient types in. Says nothing about who they are. */
  code: string;
  fromId: string;
  toId: string;
  urgency: Urgency;
  note: string;
  reply: string;
  patientId: string;
  steps: { step: ReferralStep; at: number }[];
}

export interface Message { id: string; patientId: string; patientName: string; doctorId: string; from: 'patient' | 'doctor'; text: string; at: number }
export interface Review { id: string; doctorId: string; patientId: string; visitId: string; stars: number; text: string; at: number }
export interface SafetyAlert { id: string; doctorId: string; hospitalId: string; place: string; at: number; status: 'open' | 'coming' | 'closed' }
export interface Follow { userId: string; targetId: string }

export interface CareState {
  seededOn: string;
  presence: Record<string, Presence>;
  beds: Record<string, Beds>;
  visits: Visit[];
  referrals: Referral[];
  messages: Message[];
  reviews: Review[];
  follows: Follow[];
  alerts: SafetyAlert[];
}

/** What one person is allowed to see. */
export interface CareView extends Omit<CareState, 'follows' | 'seededOn'> {
  me: Actor;
  /** "doctor|date|time" of every booked slot, with no hint of whose it is. */
  taken: string[];
  following: string[];
  followers: Record<string, number>;
}

export type CareAction =
  | { type: 'visit.book'; doctorId: string; date: string; time: string; mode: VisitMode; referral?: string }
  | { type: 'visit.cancel'; id: string }
  | { type: 'review.add'; visitId: string; stars: number; text: string }
  | { type: 'follow.toggle'; targetId: string }
  | { type: 'message.send'; doctorId: string; patientId: string; text: string }
  | { type: 'presence.set'; status: DoctorStatus; delay: number; video: boolean }
  | { type: 'queue.next'; date: string }
  | { type: 'referral.send'; toId: string; urgency: Urgency; note: string }
  | { type: 'referral.answer'; id: string; step: 'accepted' | 'declined' | 'seen' }
  | { type: 'referral.reply'; id: string; text: string }
  | { type: 'referral.claim'; code: string }
  | { type: 'beds.set'; beds: Omit<Beds, 'updatedAt'> }
  | { type: 'alert.raise'; hospitalId: string; place: string }
  | { type: 'alert.set'; id: string; status: 'coming' | 'closed' };

export type CareErrorCode =
  | 'forbidden' | 'invalid' | 'not_found' | 'slot_taken' | 'on_leave' | 'already_booked' | 'bad_code' | 'identifies_patient'
  | 'offline' | 'signed_out' | 'too_many' | 'wrong_login' | 'phone_used';
