import type { ClinicAction, ClinicState, ClinicView, LabJob, Rx, Vitals, VisitReason } from './clinicTypes.ts';

/** staff: anyone a clinic employs. super: runs the platform, sees no patients. */
export type Role = 'patient' | 'doctor' | 'hospital' | 'staff' | 'super';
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
  /** Which chamber that session is in; empty means the main one. */
  chamberId?: string;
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
  chamberId: string;
  /** The clinic whose desk handles this visit, empty for a private chamber. */
  orgId: string;
  /** Which of the account's people it is for, empty for the holder. */
  personId: string;
  arrived?: boolean;
  /** Given a serial at the desk, after the bookable ones. */
  walkIn?: boolean;
  vitals?: Vitals;
  reason?: VisitReason;
  /** Moved to the front, kept aside, or sent to the back of the line. */
  urgent?: boolean;
  hold?: boolean;
  skipped?: number;
  calledAt?: number;
  /** When the next person was called, so a visit's length is known. */
  doneAt?: number;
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
  /** Who is being sent, when the doctor chose to say. */
  about?: { personId: string; name: string; age: number; sex: string; blood: string; allergies: string[]; conditions: string; phone: string };
  /** Medicines and reports the other doctor may read. */
  open?: ('medicines' | 'reports')[];
  says?: { from: string; text: string; at: number }[];
  visitId?: string;
  /** Filled in for the doctor it was sent to. */
  records?: { rxs: Rx[]; labs: LabJob[] };
}

export interface Message { id: string; patientId: string; patientName: string; doctorId: string; from: 'patient' | 'doctor'; text: string; at: number }
export interface Review { id: string; doctorId: string; patientId: string; visitId: string; stars: number; text: string; at: number }
export interface SafetyAlert { id: string; doctorId: string; hospitalId: string; place: string; at: number; status: 'open' | 'coming' | 'closed' }
export interface Follow { userId: string; targetId: string }

export interface CareState extends ClinicState {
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
export interface CareView extends Omit<CareState, 'follows' | 'seededOn' | keyof ClinicState>, ClinicView {
  me: Actor;
  /** "doctor|date|time" of every booked slot, with no hint of whose it is. */
  taken: string[];
  /** Live serials per "doctor|date|chamber", again with no names. */
  queues: Record<string, number[]>;
  following: string[];
  followers: Record<string, number>;
  /** Signed in with a password somebody else made. Nothing opens until it is changed. */
  mustChange?: boolean;
}

export type CareAction =
  | ClinicAction
  | { type: 'visit.book'; doctorId: string; date: string; time: string; mode: VisitMode; referral?: string; chamberId?: string; personId?: string; reason?: VisitReason }
  | { type: 'visit.cancel'; id: string }
  | { type: 'review.add'; visitId: string; stars: number; text: string }
  | { type: 'follow.toggle'; targetId: string }
  | { type: 'message.send'; doctorId: string; patientId: string; text: string }
  | { type: 'presence.set'; status: DoctorStatus; delay: number; video: boolean }
  | { type: 'queue.next'; date: string; chamberId?: string; visitId?: string }
  | { type: 'referral.send'; toId: string; urgency: Urgency; note: string; visitId?: string; open?: ('medicines' | 'reports')[] }
  | { type: 'referral.say'; id: string; text: string }
  | { type: 'referral.book'; id: string; chamberId: string; date: string; time: string }
  | { type: 'referral.answer'; id: string; step: 'accepted' | 'declined' | 'seen' }
  | { type: 'referral.reply'; id: string; text: string }
  | { type: 'referral.claim'; code: string }
  | { type: 'beds.set'; beds: Omit<Beds, 'updatedAt'> }
  | { type: 'alert.raise'; hospitalId: string; place: string }
  | { type: 'alert.set'; id: string; status: 'coming' | 'closed' };

export type CareErrorCode =
  | 'forbidden' | 'invalid' | 'not_found' | 'slot_taken' | 'on_leave' | 'already_booked' | 'bad_code' | 'identifies_patient'
  | 'offline' | 'busy' | 'signed_out' | 'too_many' | 'wrong_login' | 'phone_used' | 'signup_closed'
  | 'unpaid' | 'room_busy' | 'bed_busy' | 'day_full' | 'plan_limit' | 'out_of_stock' | 'suspended' | 'dispensed' | 'busy_vehicle' | 'name_used' | 'too_big' | 'no_dose' | 'main_only' | 'must_change' | 'sms_off' | 'wait' | 'bad_otp' | 'same_password';
