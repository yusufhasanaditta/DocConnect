import type { AreaId } from '../data/careData.ts';

/** Everything a clinic or hospital runs on. Each record carries the `orgId`
 *  it belongs to; the engine never lets one tenant reach another's. */

/** What a member of staff may open. A job is only a starting set of these. */
export type Area = 'desk' | 'money' | 'lab' | 'sign' | 'pharmacy' | 'ambulance' | 'care' | 'setup';
export type Job = 'admin' | 'reception' | 'nurse' | 'lab' | 'pathologist' | 'pharmacist' | 'accountant' | 'driver';
export type Plan = 'solo' | 'clinic' | 'hospital';
export type Module = 'lab' | 'pharmacy' | 'ambulance' | 'wards';
export type OrgState = 'checking' | 'active' | 'suspended';

export interface PriceLine { id: string; name: string; price: number }
export interface Org {
  id: string;
  name: string;
  tagline: string;
  kind: 'clinic' | 'hospital';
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
export interface Staff { id: string; orgId: string; name: string; job: Job; areas: Area[]; active: boolean }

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
  open: boolean;
}

export type Sex = 'female' | 'male' | 'other';
export type Relation = 'self' | 'child' | 'parent' | 'spouse' | 'other';
/** A person a patient account looks after, themselves included. */
export interface Person {
  id: string;
  ownerId: string;
  relation: Relation;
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
  birthYear: number;
  sex: Sex;
  blood: string;
  /** Printed on the token. Typing it into the patient app links the two. */
  code: string;
  patientId: string;
  at: number;
}

export interface Vitals { bp?: string; pulse?: number; temp?: number; weight?: number; spo2?: number }
export type Food = 'before' | 'after' | 'any';
export interface RxItem {
  drugId: string;
  /** Tablets, spoons or puffs in the morning, at noon and at night. */
  dose: [number, number, number];
  days: number;
  food: Food;
  note: string;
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
}

export interface Stock { id: string; orgId: string; drugId: string; batch: string; expiry: string; qty: number; price: number }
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
  total: number;
  at: number;
}

export type VehicleKind = 'basic' | 'ac' | 'icu';
export interface Vehicle { id: string; orgId: string; plate: string; kind: VehicleKind; driverId: string; on: boolean }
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
  at: number;
  /** When the present status began; the map estimates a position from it. */
  since: number;
}

export type WardKind = 'icu' | 'ward' | 'cabin';
export interface Ward { id: string; orgId: string; name: string; kind: WardKind; beds: number; price: number }
export interface Stay { id: string; orgId: string; wardId: string; bed: number; fileId: string; patientName: string; reason: string; at: number }

export type Slot3 = 'morning' | 'noon' | 'night';
export type DoseTimes = Record<Slot3, string>;
export interface DoseMark { ownerId: string; key: string; status: 'taken' | 'skipped'; at: number }
export interface TimeChoice { ownerId: string; times: DoseTimes }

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
}
export interface TenantRow { id: string; name: string; kind: Org['kind']; area: AreaId; plan: Plan; state: OrgState; doctors: number; staff: number; visits: number; since: number }

/** What a member of staff, an owner or an admin is working in. */
export interface Post { orgId: string; job: Job; areas: Area[] }
export interface ClinicView extends Omit<ClinicState, 'doseTimes'> {
  post?: Post;
  times: DoseTimes;
  tenants: TenantRow[];
}

type NewPerson = Omit<Person, 'id' | 'ownerId'> & { id?: string };
export type ClinicAction =
  | { type: 'person.save'; person: NewPerson }
  | { type: 'person.remove'; id: string }
  | { type: 'dose.mark'; key: string; status: DoseMark['status'] | 'clear' }
  | { type: 'dose.times'; times: DoseTimes }
  | { type: 'file.link'; code: string }
  | { type: 'order.place'; rxId: string; orgId: string; address: string; phone: string }
  | { type: 'order.step'; id: string; status: OrderStatus; by?: PayBy }
  | { type: 'trip.ask'; orgId: string; kind: VehicleKind; pickup: string; lat: number; lng: number; phone: string }
  | { type: 'trip.assign'; id: string; vehicleId: string }
  | { type: 'trip.step'; id: string; status: TripStatus }
  | { type: 'donor.set'; group: string; area: AreaId; phone: string; lastGave: string; on: boolean }
  | { type: 'blood.ask'; donorId: string; place: string }
  | { type: 'blood.answer'; id: string; yes: boolean }
  | { type: 'chamber.save'; chamber: Pick<Chamber, 'fee' | 'days' | 'start' | 'end' | 'step' | 'limit' | 'open'> & { id?: string; name: string; area: AreaId } }
  | { type: 'chamber.leave'; id: string; date: string }
  | { type: 'vitals.set'; visitId: string; vitals: Vitals }
  | { type: 'rx.save'; visitId: string; vitals: Vitals; complaints: string; findings: string; diagnosis: string; items: RxItem[]; tests: string[]; advice: string; followUp: number }
  | { type: 'rx.open'; code: string }
  | { type: 'file.save'; file: Pick<PatientFile, 'name' | 'phone' | 'birthYear' | 'sex' | 'blood'> & { id?: string } }
  | { type: 'desk.book'; fileId: string; chamberId: string }
  | { type: 'desk.arrive'; visitId: string }
  | { type: 'bill.make'; visitId?: string; fileId?: string; lines: { label: string; amount: number }[]; discount: number; by: PayBy; trx: string }
  | { type: 'lab.order'; fileId: string; tests: string[] }
  | { type: 'lab.step'; id: string; status: LabStatus; values?: string[]; note?: string }
  | { type: 'lab.seen'; id: string }
  | { type: 'stock.add'; drugId: string; batch: string; expiry: string; qty: number; price: number }
  | { type: 'sale.make'; lines: { drugId: string; qty: number }[]; by: PayBy; trx: string; rxId?: string; name: string }
  | { type: 'vehicle.save'; vehicle: Omit<Vehicle, 'orgId' | 'id'> & { id?: string } }
  | { type: 'ward.save'; ward: Omit<Ward, 'orgId' | 'id'> & { id?: string } }
  | { type: 'stay.admit'; wardId: string; bed: number; fileId: string; reason: string }
  | { type: 'stay.leave'; id: string }
  | { type: 'org.save'; patch: Partial<Pick<Org, 'name' | 'tagline' | 'tone' | 'departments' | 'rooms' | 'services' | 'modules'>> }
  | { type: 'org.plan'; plan: Plan }
  | { type: 'org.clinic'; name: string; area: AreaId }
  | { type: 'org.invite'; doctorId: string }
  | { type: 'org.answer'; orgId: string; yes: boolean }
  | { type: 'org.drop'; doctorId: string }
  | { type: 'staff.add'; name: string; job: Job }
  | { type: 'staff.set'; id: string; areas: Area[]; active: boolean }
  | { type: 'tenant.set'; orgId: string; state: OrgState };
