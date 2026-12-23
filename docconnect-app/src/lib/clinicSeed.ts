import { AREAS, CARE_DOCTORS, CARE_HOSPITALS, SPECIALTIES, careDoctor, type CareHospital } from '../data/careData.ts';
import { DRUGS, drugOf } from '../data/drugs.ts';
import { labTest } from '../data/labTests.ts';
import { JOBS, MODULE_IDS } from '../data/plans.ts';
import { dhakaClock, dhakaDate, mainChamber, plusDays, slotsOn } from './careSlots.ts';
import type { Visit } from './careTypes.ts';
import type { Bill, Chamber, ClinicState, Job, LabJob, Org, PatientFile, Rx, RxItem, Staff, Stock, Trip } from './clinicTypes.ts';

/** Invented clinics, staff and patients. Ids start with "seed-" so that a real
 *  deployment can leave them out and a demo can renew them each day. */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
export const NODI = 'greenlife';
export const OWN_CLINIC = 'farhana-clinic';
const service = (id: string, name: string, price: number) => ({ id, name, price });

const hospitalOrg = (h: CareHospital, now: number): Org => ({
  id: h.id, name: h.name[0], tagline: '', kind: 'hospital', area: h.area, lat: h.lat, lng: h.lng, tone: h.id === NODI ? 'blue' : 'teal', plan: 'hospital', state: 'active', ownerId: '',
  modules: [...MODULE_IDS], doctors: CARE_DOCTORS.filter((d) => d.hospitals.includes(h.id)).map((d) => d.id), invites: [],
  departments: h.departments.map((d) => SPECIALTIES[d][0]), rooms: ['Room 101', 'Room 102', 'Room 201', 'Room 202'],
  services: [service('reg', 'Registration', 50), service('dress', 'Wound dressing', 300), service('inj', 'Injection', 100), service('ecg', 'ECG', 400), service('nebu', 'Nebulisation', 250), service('er', 'Emergency visit', 500)],
  since: now - 200 * DAY,
});

const seedOrgs = (now: number): Org[] => {
  const main = careDoctor('farhana')!;
  return [
    ...CARE_HOSPITALS.map((h) => hospitalOrg(h, now)),
    { ...hospitalOrg(CARE_HOSPITALS[0], now), id: OWN_CLINIC, name: main.chamber[0], tagline: 'Evening consultations in Dhanmondi', kind: 'clinic', lat: main.lat, lng: main.lng, tone: 'teal', plan: 'solo', ownerId: main.id, modules: [], doctors: [main.id], departments: ['Medicine'], rooms: ['Room 1'], services: [service('reg', 'Registration', 50), service('sugar', 'Blood sugar strip', 80), service('ecg', 'ECG', 400)], since: now - 90 * DAY },
    { ...hospitalOrg(CARE_HOSPITALS[0], now), id: 'padma-clinic', name: 'Padma Family Clinic', kind: 'clinic', area: 'mirpur', lat: 23.809, lng: 90.366, tone: 'forest', plan: 'clinic', state: 'checking', modules: ['lab'], doctors: [], departments: ['Medicine', 'Child health'], rooms: [], since: now - 5 * HOUR },
  ];
};

const seedChambers = (): Chamber[] => CARE_DOCTORS.flatMap((d) => {
  const place = { doctorId: d.id, limit: 0, leave: [], open: true };
  const main: Chamber = { ...place, id: mainChamber(d.id), orgId: d.id === 'farhana' ? OWN_CLINIC : '', name: d.chamber[0], nameBn: d.chamber[1], area: d.area, lat: d.lat, lng: d.lng, fee: d.fee, days: d.days, start: d.start, end: d.end, step: d.step };
  const h = CARE_HOSPITALS.find((x) => x.id === d.hospitals[0])!;
  // Hospital hours sit on free days, or in the half of the day that is free.
  const free = [0, 1, 2, 3, 4, 6].filter((day) => !d.days.includes(day));
  const morning = d.start >= '14:00';
  const evening = d.end <= '16:00';
  if (!free.length && !morning && !evening) return [main];
  const days = morning || evening ? [0, 2, 4] : free.slice(0, 3);
  const [start, end] = evening ? ['17:00', '20:00'] : ['10:00', '13:00'];
  return [main, { ...place, id: `${d.id}-${h.id}`, orgId: h.id, name: h.name[0], nameBn: h.name[1], area: h.area, lat: h.lat, lng: h.lng, fee: Math.round((d.fee * 0.8) / 50) * 50, days, start, end, step: 15 }];
});

const STAFF: [id: string, org: string, name: string, job: Job][] = [
  ['rina', NODI, 'Rina Begum', 'reception'], ['sohel', NODI, 'Sohel Rana', 'reception'], ['mitu', NODI, 'Mitu Akter', 'lab'], ['anwar', NODI, 'Dr. Anwar Hossain', 'pathologist'],
  ['jamal', NODI, 'Jamal Uddin', 'pharmacist'], ['salma', NODI, 'Salma Khatun', 'nurse'], ['biplob', NODI, 'Biplob Das', 'accountant'], ['kabir', NODI, 'Kabir Mia', 'driver'], ['babul', NODI, 'Babul Hossain', 'driver'],
  ['shila', OWN_CLINIC, 'Shila Rani', 'reception'],
];
const staffId = (key: string) => `seed-s-${key}`;
export const DEMO_STAFF = STAFF.map(([id, orgId, name, job]) => ({ id: staffId(id), orgId, name, job }));

const file = (n: number, name: string, birthYear: number, sex: PatientFile['sex'], blood: string, now: number, orgId = NODI): PatientFile => ({
  id: `seed-f${n}`, orgId, name, phone: `0170000000${n}`, birthYear, sex, blood, code: `PT-DEMO000${n}`, patientId: `file-seed-f${n}`, at: now - n * DAY,
});
const seedFiles = (now: number) => [
  file(1, 'Abdul Karim', 1968, 'male', 'B+', now), file(2, 'Rokeya Khatun', 1975, 'female', 'O+', now), file(3, 'Tanvir Alam', 1994, 'male', 'A+', now),
  file(4, 'Sumaiya Islam', 2001, 'female', 'AB+', now), file(5, 'Nurul Haque', 1957, 'male', 'O-', now), file(6, 'Baby of Moriom', 2024, 'female', '', now),
  file(7, 'Jahanara Begum', 1962, 'female', 'A+', now, OWN_CLINIC), file(8, 'Rafiq Mia', 1980, 'male', 'B+', now, OWN_CLINIC),
];

const item = (drugId: string, note = '', change: Partial<RxItem> = {}): RxItem => {
  const d = drugOf(drugId)!;
  return { drugId, dose: d.dose, days: d.days, food: d.food, note, ...change };
};

/** Today at the hospital, one patient at every stage. */
const seedDay = (now: number, files: PatientFile[]) => {
  const today = dhakaDate(now);
  const visit = (n: number, doctorId: string, serial: number, status: Visit['status'], minsAgo: number, f = files[n - 1]): Visit => ({
    id: `seed-w${n}-${doctorId}`, doctorId, patientId: f.patientId, patientName: f.name, mode: 'chamber', date: today, time: dhakaClock(now - minsAgo * 60_000), serial, fee: 800, status,
    createdAt: now - minsAgo * 60_000, chamberId: `${doctorId}-${NODI}`, orgId: NODI, personId: '', arrived: status !== 'booked' || n !== 4, walkIn: true,
  });
  const visits = [
    visit(1, 'farhana', 21, 'done', 120), visit(2, 'farhana', 22, 'booked', 50), visit(3, 'farhana', 23, 'booked', 35), visit(4, 'farhana', 24, 'booked', 15),
    visit(5, 'tania', 21, 'done', 150), visit(6, 'nusrat', 21, 'booked', 25),
  ];
  const rx = (n: number, visitId: string, doctorId: string, diagnosis: string, items: RxItem[], tests: string[], f: PatientFile): Rx => ({
    id: `seed-rx${n}`, code: `RX-DEMO000${n}`, visitId, doctorId, patientId: f.patientId, personId: '', patientName: f.name, orgId: NODI, date: today,
    vitals: { bp: '140/90', pulse: 82, temp: 98.6, weight: 71, spo2: 98 }, complaints: 'Tiredness and thirst for six weeks', findings: 'No oedema, chest clear', diagnosis, items, tests,
    advice: 'Walk 30 minutes a day. Less rice and no sweet drinks.', followUp: 30, openTo: [NODI], dispensed: false, at: now - 100 * 60_000,
  });
  const rxs = [
    rx(1, visits[0].id, 'farhana', 'Type 2 diabetes', [item('metf500'), item('ator20')], ['hba1c', 'creat', 'urine'], files[0]),
    rx(2, visits[4].id, 'tania', 'High blood pressure', [item('amlo5'), item('losa50')], ['lipid', 'ecg'], files[4]),
  ];
  const lab = (n: number, r: Rx, testId: string, status: LabJob['status'], values: string[] = []): LabJob => ({
    id: `seed-l${n}`, code: `L-DEM0${n}`, testId, orgId: NODI, rxId: r.id, doctorId: r.doctorId, patientId: r.patientId, personId: '', patientName: r.patientName, status, values, note: '',
    signedBy: status === 'ready' ? 'Dr. Anwar Hossain' : '', at: r.at, readyAt: status === 'ready' ? now - 20 * 60_000 : 0, seen: false,
  });
  const labs = [
    lab(1, rxs[0], 'hba1c', 'ready', ['8.4']), lab(2, rxs[0], 'creat', 'entered', ['1.1']), lab(3, rxs[0], 'urine', 'ordered'),
    lab(4, rxs[1], 'lipid', 'collected'), lab(5, rxs[1], 'ecg', 'ordered'),
  ];
  return { visits, rxs, labs };
};

/** One drug missing, one batch expired, a few low or near their date. */
const seedStock = (now: number): Stock[] => {
  const today = dhakaDate(now);
  return DRUGS.filter((d) => d.id !== 'dig').map((d, i) => ({
    id: `seed-k-${d.id}`, orgId: NODI, drugId: d.id, batch: `B${2400 + i}`, price: d.price,
    expiry: plusDays(today, d.id === 'cefix200' ? -4 : i % 9 === 4 ? 21 : 240 + i * 11),
    qty: i % 11 === 5 ? 6 : d.form === 'syrup' || d.form === 'inhaler' ? 24 : 180 + ((i * 37) % 240),
  }));
};

const seedBills = (now: number): Bill[] => {
  const bill = (n: number, orgId: string, daysAgo: number, label: string, amount: number, kind: Bill['kind'], patientName: string): Bill => ({
    id: `seed-b${n}`, no: 1000 + n, orgId, kind, patientId: '', patientName, lines: [{ label, amount }], discount: 0, total: amount, by: n % 3 === 0 ? 'bkash' : n % 5 === 0 ? 'card' : 'cash',
    trx: n % 3 === 0 ? `DEMO${n}TRX` : '', staff: kind === 'pharmacy' ? 'Jamal Uddin' : 'Rina Begum', at: now - daysAgo * DAY - (28 - n) % 4 * 60_000,
  });
  const names = ['Abdul Karim', 'Rokeya Khatun', 'Tanvir Alam', 'Sumaiya Islam', 'Nurul Haque'];
  return Array.from({ length: 28 }, (_, i) => {
    const kind = i % 4 === 3 ? 'pharmacy' : 'desk';
    return bill(i + 1, NODI, 6 - Math.floor(i / 4), kind === 'pharmacy' ? 'Medicines' : ['Doctor fee', 'Blood tests', 'Wound dressing'][i % 3], 400 + ((i * 431) % 2600), kind, names[i % 5]);
  }).concat(Array.from({ length: 7 }, (_, i) => bill(40 + i, OWN_CLINIC, i, 'Doctor fee', 3000 + ((i * 1700) % 6000), 'desk', names[i % 5])));
};

const seedTrips = (now: number): Trip[] => [{
  id: 'seed-t1', orgId: NODI, patientId: 'seed-p9', patientName: 'Hasina Banu', phone: '01700000009', pickup: 'House 14, Road 7, Dhanmondi', lat: AREAS.dhanmondi.lat, lng: AREAS.dhanmondi.lng,
  kind: 'ac', vehicleId: '', driver: '', plate: '', status: 'asked', fare: 1020, at: now - 90_000, since: now - 90_000,
}];

export const seedClinic = (now: number): ClinicState & { visits: Visit[] } => {
  const files = seedFiles(now);
  const staff: Staff[] = DEMO_STAFF.map((x) => ({ ...x, areas: JOBS[x.job].areas, active: true }));
  const vehicle = (n: number, plate: string, kind: Trip['kind'], driver: string) => ({ id: `seed-v-${n}`, orgId: NODI, plate, kind, driverId: staffId(driver), on: true });
  const ward = (n: number, name: string, kind: 'icu' | 'ward' | 'cabin', beds: number, price: number) => ({ id: `seed-d${n}`, orgId: NODI, name, kind, beds, price });
  const stay = (n: number, w: number, bed: number, f: PatientFile, reason: string) => ({ id: `seed-y${n}`, orgId: NODI, wardId: `seed-d${w}`, bed, fileId: f.id, patientName: f.name, reason, at: now - n * 20 * HOUR });
  const donor = (n: number, name: string, group: string, area: keyof typeof AREAS, daysAgo: number) => ({ id: `seed-g${n}`, userId: `seed-g${n}`, name, group, area, phone: `0170000001${n}`, lastGave: plusDays(dhakaDate(now), -daysAgo), on: true });
  return {
    orgs: seedOrgs(now), staff, chambers: seedChambers(), persons: [], files, ...seedDay(now, files), stock: seedStock(now), bills: seedBills(now), orders: [],
    vehicles: [vehicle(1, 'Dhaka Metro CHA 71-0001', 'ac', 'kabir'), vehicle(2, 'Dhaka Metro CHA 71-0002', 'icu', 'babul')], trips: seedTrips(now),
    wards: [ward(1, 'ICU', 'icu', 12, 12000), ward(2, 'Medicine ward', 'ward', 24, 1200), ward(3, 'Cabins', 'cabin', 8, 4500)],
    stays: [stay(1, 1, 3, files[4], 'Chest pain, under watch'), stay(2, 2, 7, files[1], 'Dengue, day 4')],
    doses: [], doseTimes: [], bloodAsks: [],
    donors: [donor(1, 'Arif Hossain', 'O+', 'dhanmondi', 140), donor(2, 'Mahfuza Akter', 'B+', 'mohammadpur', 200), donor(3, 'Shuvo Roy', 'O-', 'farmgate', 40), donor(4, 'Nadia Karim', 'A+', 'gulshan', 180), donor(5, 'Imtiaz Ahmed', 'AB-', 'uttara', 300), donor(6, 'Pavel Rahman', 'B-', 'mirpur', 125)],
    audit: [{ id: 'seed-a1', orgId: NODI, who: 'Rina Begum', what: 'desk.book', about: 'Serial 24 for Dr. Farhana Islam', at: now - 15 * 60_000 }, { id: 'seed-a2', orgId: NODI, who: 'Dr. Anwar Hossain', what: 'lab.step', about: 'L-DEM01: ready', at: now - 20 * 60_000 }],
  };
};

/** Gives a demo patient something to look at: one finished visit with its
 *  prescription and a signed report. Offered as a button, never forced. */
export const sampleHistory = (now: number, id: () => string, me: { id: string; name: string }) => {
  const doctor = careDoctor('farhana')!;
  const date = plusDays(dhakaDate(now), -1);
  const at = now - 26 * HOUR;
  const base = { doctorId: doctor.id, patientId: me.id, personId: '', patientName: me.name, orgId: OWN_CLINIC };
  const visit: Visit = { ...base, id: id(), mode: 'chamber', date, time: slotsOn({ ...doctor, days: [0, 1, 2, 3, 4, 5, 6] }, date)[1], serial: 2, fee: doctor.fee, status: 'done', createdAt: at - DAY, chamberId: mainChamber(doctor.id) };
  const rx: Rx = {
    ...base, id: id(), code: `RX-${id().replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase()}`, visitId: visit.id, date, vitals: { bp: '130/85', pulse: 78, temp: 99.4, weight: 64 }, complaints: 'Fever and body ache for three days', findings: 'Throat red, chest clear',
    diagnosis: 'Viral fever with throat infection', items: [item('para500'), item('azi500', '', { days: 5 }), item('eso20')], tests: ['cbc'], advice: 'Rest and drink plenty of water. Come back if the fever lasts five days.', followUp: 7, openTo: [], dispensed: false, at,
  };
  const lab: LabJob = { ...base, id: id(), code: `L-${id().slice(0, 5).toUpperCase()}`, testId: 'cbc', orgId: NODI, rxId: rx.id, status: 'ready', values: labTest('cbc')!.fields.map((f, i) => ['13.1', '11.8', '236', '18'][i] ?? String(f.low ?? 0)), note: 'White cells slightly raised.', signedBy: 'Dr. Anwar Hossain', at, readyAt: at + 5 * HOUR, seen: true };
  return { visit, rx, lab };
};
