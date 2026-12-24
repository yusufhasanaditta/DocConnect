import type { AreaId } from '../data/careData.ts';
import type { Drug } from '../data/drugs.ts';

/** Everything a clinic or hospital runs on. Each record carries the `orgId`
 *  it belongs to; the engine never lets one tenant reach another's. */

/** What a member of staff may open. A job is only a starting set of these. */
/** books: expenses, salaries and dues. refund: giving money back. */
export type Area = 'desk' | 'money' | 'books' | 'refund' | 'lab' | 'sign' | 'pharmacy' | 'ambulance' | 'care' | 'setup';
/** What may be done inside an open area. Nothing noted means all of it. */
export type Verb = 'create' | 'edit' | 'delete';
export type Limits = Partial<Record<Area, Verb[]>>;
export type Job = 'admin' | 'assistant' | 'reception' | 'nurse' | 'lab' | 'pathologist' | 'pharmacist' | 'accountant' | 'driver';
export type Plan = 'solo' | 'clinic' | 'hospital' | 'pharmacy' | 'ambulance';
/** What an organisation is. A pharmacy or an ambulance service can stand alone. */
export type OrgKind = 'clinic' | 'hospital' | 'pharmacy' | 'ambulance';
export type Module = 'lab' | 'pharmacy' | 'ambulance' | 'wards';
export type OrgState = 'checking' | 'active' | 'suspended';

export interface PriceLine { id: string; name: string; price: number }
export interface Org {
  id: string;
  name: string;
  tagline: string;
  kind: OrgKind;
  /** Hospital, trade or BMDC number typed at sign-up; a person checks it. */
  regNo: string;
  /** The part after the @ in this team's sign-in names. */
  domain: string;
  area: AreaId;
  lat: number;
  lng: number;
  /** One of the ORG_TONES keys: the colour on tokens, slips and the queue screen. */
  tone: string;
  plan: Plan;
  state: OrgState;
  /** Set when a doctor runs their own clinic. */
  ownerId: string;
  modules: Module[];
  doctors: string[];
  invites: string[];
  departments: string[];
  rooms: string[];
  services: PriceLine[];
  since: number;
}
export interface Staff { id: string; orgId: string; name: string; job: Job; areas: Area[]; active: boolean; /** aditya@popularhospital.com */ username: string;
  phone?: string;
  /** The owner: the only one who picks admins and the plan. */
  main?: boolean;
  limits?: Limits }

/** One place a doctor sits. Has the same hour fields as a CareDoctor. */
export interface Chamber {
  id: string;
  doctorId: string;
  orgId: string;
  name: string;
  nameBn: string;
  area: AreaId;
  lat: number;
  lng: number;
  fee: number;
  days: number[];
  start: string;
  end: string;
  step: number;
  /** Most patients in one sitting; 0 leaves it to the hours. */
  limit: number;
  leave: string[];
  /** Minutes added to one day's closing time. */
  extra: Record<string, number>;
  open: boolean;
}

export type Sex = 'female' | 'male' | 'other';
export type Relation = 'self' | 'child' | 'parent' | 'spouse' | 'sibling' | 'other';
/** A person a patient account looks after, themselves included. */
export interface Person {
  id: string;
  ownerId: string;
  relation: Relation;
  /** Required for family; empty only for the account holder. */
  phone: string;
  /** Which news about the account holder this person is told. */
  onSos: boolean;
  onSurgery: boolean;
  name: string;
  birthYear: number;
  sex: Sex;
  blood: string;
  allergies: string[];
  conditions: string;
  contactName: string;
  contactPhone: string;
  /** Lets a doctor with a live visit see allergies and earlier prescriptions. */
  share: boolean;
}
/** A clinic's own card for someone who came to its desk. */
export interface PatientFile {
  id: string;
  orgId: string;
  name: string;
  phone: string;
  /** 0 when the desk did not ask. */
  birthYear: number;
  sex: Sex;
  blood: string;
  /** Printed on the token. Typing it into the patient app links the two. */
  code: string;
  patientId: string;
  at: number;
}

export interface Vitals { bp?: string; pulse?: number; temp?: number; weight?: number; spo2?: number; /** mmol/L */ sugar?: number; /** cm */ height?: number }
/** One reading with who took it, where and when. Never written over. */
export interface VitalLog { id: string; patientId: string; personId: string; orgId: string; visitId: string; vitals: Vitals; by: string; place: string; at: number }
export type Food = 'before' | 'after' | 'any';
export interface RxItem {
  drugId: string;
  /** Tablets, spoons or puffs in the morning, at noon and at night. */
  dose: [number, number, number];
  days: number;
  food: Food;
  note: string;
  /** What to eat with it, and what to keep away from. */
  eat?: string;
  avoid?: string;
  /** What it is for, in the doctor's words. */
  why?: string;
  /** The medicine as it was that day. A later change of name or price never
   *  reaches a prescription that was already written. */
  med?: Drug;
}
export interface Rx {
  id: string;
  code: string;
  visitId: string;
  doctorId: string;
  patientId: string;
  personId: string;
  patientName: string;
  orgId: string;
  date: string;
  vitals: Vitals;
  complaints: string;
  findings: string;
  diagnosis: string;
  items: RxItem[];
  tests: string[];
  advice: string;
  /** Days until the next visit, 0 for none. */
  followUp: number;
  /** Clinics the patient has shown the code to. */
  openTo: string[];
  dispensed: boolean;
  at: number;
}

export type LabStatus = 'ordered' | 'collected' | 'entered' | 'ready';
export interface LabJob {
  id: string;
  code: string;
  testId: string;
  orgId: string;
  rxId: string;
  doctorId: string;
  patientId: string;
  personId: string;
  patientName: string;
  status: LabStatus;
  values: string[];
  note: string;
  signedBy: string;
  at: number;
  readyAt: number;
  seen: boolean;
  /** A scan or PDF that goes with the result. */
  fileId: string;
  /** Who was told about a dangerous value, and by whom. */
  told: string;
}

/** A medicine somebody wants added to the list, or one they say is wrong. */
export interface MedFix { id: string; kind: 'add' | 'fix'; drug: Drug; note: string; byId: string; by: string; at: number; status: 'waiting' | 'yes' | 'no' }
export interface Stock { id: string; orgId: string; drugId: string; med?: Drug; batch: string; expiry: string; qty: number; price: number; /** What it was bought for, 0 if not noted. */ cost: number }
/** Every change of stock, in or out, with its reason. */
export interface StockMove { id: string; orgId: string; drugId: string; batch: string; qty: number; why: string; by: string; at: number }
export type PayBy = 'cash' | 'bkash' | 'card';
export interface Bill {
  id: string;
  no: number;
  orgId: string;
  kind: 'desk' | 'pharmacy' | 'ambulance';
  patientId: string;
  patientName: string;
  lines: { label: string; amount: number }[];
  discount: number;
  total: number;
  /** Less than the total means the rest is still owed. */
  paid: number;
  refunded: number;
  refundWhy: string;
  by: PayBy;
  /** bKash transaction ID typed in by hand; no gateway is connected. */
  trx: string;
  staff: string;
  at: number;
}
export type OrderStatus = 'placed' | 'packed' | 'out' | 'delivered' | 'cancelled';
export interface MedOrder {
  id: string;
  orgId: string;
  rxId: string;
  patientId: string;
  patientName: string;
  address: string;
  phone: string;
  status: OrderStatus;
  /** Collected at the counter, or taken to the address. */
  mode: 'pickup' | 'home';
  total: number;
  at: number;
}

export type VehicleKind = 'basic' | 'ac' | 'icu';
export interface Vehicle { id: string; orgId: string; plate: string; kind: VehicleKind; driverId: string; on: boolean }
/** A driver who is taking calls, and roughly where. */
export interface Shift { id: string; orgId: string; lat: number; lng: number; since: number }
export type TripStatus = 'asked' | 'coming' | 'arrived' | 'riding' | 'done' | 'cancelled';
export interface Trip {
  id: string;
  orgId: string;
  patientId: string;
  patientName: string;
  phone: string;
  pickup: string;
  lat: number;
  lng: number;
  kind: VehicleKind;
  vehicleId: string;
  driver: string;
  plate: string;
  status: TripStatus;
  fare: number;
  /** Where the patient is going. */
  toName: string;
  toLat: number;
  toLng: number;
  driverId: string;
  /** 0 until the patient rates the trip. */
  stars: number;
  at: number;
  /** When the present status began; the map estimates a position from it. */
  since: number;
}

export type WardKind = 'icu' | 'ward' | 'cabin';
export interface Ward { id: string; orgId: string; name: string; kind: WardKind; beds: number; price: number }
export interface Stay { id: string; orgId: string; wardId: string; bed: number; fileId: string; patientName: string; reason: string; at: number; chart: ChartLine[] }
export interface ChartLine { id: string; drugId: string; med?: Drug; dose: [number, number, number]; note: string }
export type GivenState = 'given' | 'refused' | 'missed';
/** One dose on a ward, ticked by the nurse who stood at the bed. */
export interface Given { id: string; orgId: string; stayId: string; lineId: string; date: string; slot: Slot3; status: GivenState; by: string; at: number }
/** A nurse's task, a reading at the bed, or a handover to the next shift. */
export interface WardNote { id: string; orgId: string; stayId: string; kind: 'task' | 'vitals' | 'handover'; text: string; vitals: Vitals; done: boolean; by: string; at: number }
export interface Expense { id: string; orgId: string; kind: 'expense' | 'salary'; label: string; amount: number; date: string; by: string; at: number }

export type Slot3 = 'morning' | 'noon' | 'night';
export type DoseTimes = Record<Slot3, string>;
export interface DoseMark { ownerId: string; key: string; status: 'taken' | 'skipped'; at: number }
export interface TimeChoice { ownerId: string; times: DoseTimes }
/** One medicine moved to its own time. `line` is "prescription|index|slot". */
export interface DoseShift { ownerId: string; line: string; time: string }

/** A paper prescription or report that somebody photographed and typed in. */
export interface PaperItem { name: string; dose: string; days: number; note: string }
export interface PaperResult { name: string; value: string; unit: string }
export interface Paper {
  id: string; patientId: string; personId: string; kind: 'rx' | 'report'; title: string; date: string; doctor: string; place: string;
  items: PaperItem[]; results: PaperResult[]; text: string; fileId: string; by: string; at: number;
}
/** Seen by the doctor who wrote it and nobody else. */
export interface PrivateNote { id: string; doctorId: string; about: string; text: string; at: number }
/** Who was to be told in an emergency. No gateway sends these yet. */
export interface Sos { id: string; ownerId: string; kind: 'sos' | 'surgery'; text: string; to: { name: string; phone: string }[]; at: number }
/** A person with a patient account, kept so others can ask to link to it. */
export interface Account { id: string; uid: string; name: string; phone: string; username: string; at: number }
export type SmsStatus = 'queued' | 'sent' | 'failed' | 'opened' | 'simulated';
export type SmsKind = 'login' | 'reset' | 'otp' | 'sos' | 'test' | 'notice';
/** One message in the outbox. `text` has every password and code hidden. */
export interface Sms { id: string; orgId: string; to: string; kind: SmsKind; text: string; status: SmsStatus; via: string; tries: number; error: string; by: string; at: number }
export type ShareItem = 'card' | 'medicines' | 'reports' | 'visits';
/** Two accounts that asked to be joined. A desk asks to put its card on an
 *  account; a relative asks to see chosen parts of a record. */
export interface Link {
  id: string; kind: 'desk' | 'family'; status: 'asked' | 'yes' | 'no' | 'ended'; fromId: string; fromName: string; toId: string; toName: string; at: number;
  /** Desk: whose card. */ orgId: string; fileId: string;
  /** Family: who the other is to the one who asked. */ relation: Relation; fromShare: ShareItem[]; toShare: ShareItem[];
}
/** What a relative let me see. */
export interface Relative { linkId: string; name: string; uid: string; relation: Relation; shares: ShareItem[]; person?: Person; rxs: Rx[]; labs: LabJob[]; visits: { date: string; time: string; doctorId: string; status: string }[]; vitals: VitalLog[] }
/** The bytes live apart from the state; this is only the label on them. */
export interface Upload { id: string; ownerId: string; orgId: string; name: string; mime: string; size: number; at: number }

export interface Donor { id: string; userId: string; name: string; group: string; area: AreaId; phone: string; lastGave: string; on: boolean }
export interface BloodAsk { id: string; donorId: string; fromId: string; fromName: string; place: string; status: 'asked' | 'yes' | 'no'; phone: string; at: number }

export interface Audit { id: string; orgId: string; who: string; what: string; about: string; at: number }

export interface ClinicState {
  orgs: Org[];
  staff: Staff[];
  chambers: Chamber[];
  persons: Person[];
  files: PatientFile[];
  rxs: Rx[];
  labs: LabJob[];
  stock: Stock[];
  bills: Bill[];
  orders: MedOrder[];
  vehicles: Vehicle[];
  trips: Trip[];
  wards: Ward[];
  stays: Stay[];
  doses: DoseMark[];
  doseTimes: TimeChoice[];
  donors: Donor[];
  bloodAsks: BloodAsk[];
  audit: Audit[];
  stockMoves: StockMove[];
  shifts: Shift[];
  given: Given[];
  wardNotes: WardNote[];
  expenses: Expense[];
  doseShifts: DoseShift[];
  papers: Paper[];
  notes: PrivateNote[];
  sos: Sos[];
  uploads: Upload[];
  medFixes: MedFix[];
  accounts: Account[];
  sms: Sms[];
  links: Link[];
  vitalLogs: VitalLog[];
}
export interface TenantRow { id: string; name: string; regNo: string; kind: Org['kind']; area: AreaId; plan: Plan; modules: Module[]; state: OrgState; doctors: number; staff: number; visits: number; since: number }

/** What a member of staff, an owner or an admin is working in. */
export interface Post { orgId: string; job: Job; areas: Area[]; main?: boolean; limits?: Limits }
export interface ClinicView extends Omit<ClinicState, 'doseTimes'> {
  post?: Post;
  times: DoseTimes;
  tenants: TenantRow[];
  relatives: Relative[];
}

type NewPerson = Omit<Person, 'id' | 'ownerId'> & { id?: string };
export type ClinicAction =
  | { type: 'person.save'; person: NewPerson }
  | { type: 'person.remove'; id: string }
  | { type: 'link.ask'; uid: string }
  | { type: 'link.answer'; id: string; yes: boolean; share?: ShareItem[] }
  | { type: 'family.ask'; uid: string; relation: Relation; share: ShareItem[] }
  | { type: 'family.share'; id: string; share: ShareItem[] }
  | { type: 'link.end'; id: string }
  | { type: 'sms.opened'; to: string; kind: SmsKind; about: string }
  | { type: 'vitals.log'; vitals: Vitals; personId?: string }
  | { type: 'dose.mark'; key: string; status: DoseMark['status'] | 'clear' }
  | { type: 'dose.times'; times: DoseTimes }
  | { type: 'dose.shift'; line: string; time: string }
  | { type: 'file.link'; code: string }
  | { type: 'paper.save'; paper: Omit<Paper, 'id' | 'patientId' | 'by' | 'at'> & { id?: string; patientId?: string } }
  | { type: 'paper.remove'; id: string }
  | { type: 'sos.send'; kind: Sos['kind']; text: string }
  | { type: 'order.place'; rxId: string; orgId: string; address: string; phone: string; mode?: MedOrder['mode'] }
  | { type: 'order.step'; id: string; status: OrderStatus; by?: PayBy }
  | { type: 'trip.ask'; orgId: string; kind: VehicleKind; pickup: string; lat: number; lng: number; phone: string; to: { name: string; lat: number; lng: number } }
  | { type: 'trip.take'; id: string }
  | { type: 'trip.rate'; id: string; stars: number }
  | { type: 'drive.set'; on: boolean; lat: number; lng: number }
  | { type: 'trip.assign'; id: string; vehicleId: string }
  | { type: 'trip.step'; id: string; status: TripStatus }
  | { type: 'donor.set'; group: string; area: AreaId; phone: string; lastGave: string; on: boolean }
  | { type: 'blood.ask'; donorId: string; place: string }
  | { type: 'blood.answer'; id: string; yes: boolean }
  | { type: 'chamber.save'; chamber: Pick<Chamber, 'fee' | 'days' | 'start' | 'end' | 'step' | 'limit' | 'open'> & { id?: string; name: string; area: AreaId } }
  | { type: 'chamber.leave'; id: string; date: string }
  | { type: 'chamber.extend'; id: string; date: string; minutes: number }
  | { type: 'note.save'; about: string; text: string }
  | { type: 'vitals.set'; visitId: string; vitals: Vitals }
  | { type: 'rx.save'; visitId: string; vitals: Vitals; complaints: string; findings: string; diagnosis: string; items: RxItem[]; tests: string[]; advice: string; followUp: number }
  | { type: 'rx.open'; code: string }
  | { type: 'file.save'; file: Pick<PatientFile, 'name' | 'phone' | 'birthYear' | 'sex' | 'blood'> & { id?: string } }
  | { type: 'desk.book'; fileId: string; chamberId: string }
  | { type: 'desk.arrive'; visitId: string }
  | { type: 'bill.make'; visitId?: string; fileId?: string; lines: { label: string; amount: number }[]; discount: number; by: PayBy; trx: string; paid?: number }
  | { type: 'bill.pay'; id: string; amount: number }
  | { type: 'bill.refund'; id: string; amount: number; why: string }
  | { type: 'expense.add'; kind: Expense['kind']; label: string; amount: number; date: string }
  | { type: 'expense.remove'; id: string }
  | { type: 'lab.order'; fileId: string; tests: string[] }
  | { type: 'lab.step'; id: string; status: LabStatus; values?: string[]; note?: string; fileId?: string }
  | { type: 'lab.told'; id: string; who: string }
  | { type: 'lab.seen'; id: string }
  | { type: 'stock.add'; drugId: string; batch: string; expiry: string; qty: number; price: number; cost?: number }
  | { type: 'med.suggest'; id?: string; note: string; drug: Pick<Drug, 'brand' | 'generic' | 'strength' | 'form' | 'price'> & { maker: string; use: string } }
  | { type: 'med.decide'; id: string; yes: boolean }
  | { type: 'stock.out'; id: string; qty: number; why: string }
  | { type: 'sale.make'; lines: { drugId: string; qty: number }[]; by: PayBy; trx: string; rxId?: string; name: string; discount?: number }
  | { type: 'vehicle.save'; vehicle: Omit<Vehicle, 'orgId' | 'id'> & { id?: string } }
  | { type: 'ward.save'; ward: Omit<Ward, 'orgId' | 'id'> & { id?: string } }
  | { type: 'stay.admit'; wardId: string; bed: number; fileId: string; reason: string }
  | { type: 'stay.leave'; id: string }
  | { type: 'chart.set'; stayId: string; lines: Omit<ChartLine, 'id'>[] }
  | { type: 'chart.mark'; stayId: string; lineId: string; slot: Slot3; status: GivenState }
  | { type: 'ward.note'; stayId: string; kind: WardNote['kind']; text: string; vitals?: Vitals }
  | { type: 'ward.done'; id: string }
  | { type: 'org.save'; patch: Partial<Pick<Org, 'name' | 'tagline' | 'tone' | 'departments' | 'rooms' | 'services' | 'modules'>> }
  | { type: 'org.plan'; plan: Plan }
  | { type: 'org.clinic'; name: string; area: AreaId; regNo: string }
  | { type: 'org.invite'; doctorId: string }
  | { type: 'org.answer'; orgId: string; yes: boolean }
  | { type: 'org.drop'; doctorId: string }
  | { type: 'staff.add'; name: string; job: Job; username: string; phone?: string }
  | { type: 'staff.set'; id: string; areas: Area[]; active: boolean; limits?: Limits; job?: Job }
  | { type: 'tenant.set'; orgId: string; state: OrgState };
