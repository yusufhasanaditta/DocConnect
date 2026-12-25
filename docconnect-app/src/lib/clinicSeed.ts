import { AREAS, CARE_DOCTORS, CARE_HOSPITALS, SPECIALTIES, careDoctor, type CareHospital } from '../data/careData.ts';
import { DRUGS, drugOf } from '../data/drugs.ts';
import { labTest } from '../data/labTests.ts';
import { JOBS, MODULE_IDS } from '../data/plans.ts';
import { dhakaClock, dhakaDate, mainChamber, plusDays, slotsOn } from './careSlots.ts';
import type { Visit } from './careTypes.ts';
import { seedApplies, seedJobs } from './jobSeed.ts';
import { accountOf } from './linkRules.ts';
import type { Account, Bill, Chamber, ClinicState, Expense, Job, LabJob, LabMenuItem, Org, PatientFile, Pin, Rx, RxItem, Staff, Stock, Stay, Token, Trip, VitalLog, WardNote } from './clinicTypes.ts';

/** Invented clinics, staff and patients. Ids start with "seed-" so that a real
 *  deployment can leave them out and a demo can renew them each day. */

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
export const NODI = 'greenlife';
export const OWN_CLINIC = 'farhana-clinic';
export const SHOP = 'shefa-pharmacy';
export const RIDES = 'jatra-ambulance';
const service = (id: string, name: string, price: number) => ({ id, name, price });

const domainOf = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;
const hospitalOrg = (h: CareHospital, now: number): Org => ({
  regNo: `DEMO-H-${h.id.toUpperCase()}`, domain: h.id === NODI ? 'nodihospital.com' : domainOf(h.name[0]),
  id: h.id, name: h.name[0], tagline: '', kind: 'hospital', area: h.area, lat: h.lat, lng: h.lng, tone: h.id === NODI ? 'blue' : 'teal', plan: 'hospital', state: 'active', ownerId: '',
  modules: [...MODULE_IDS], doctors: CARE_DOCTORS.filter((d) => d.hospitals.includes(h.id)).map((d) => d.id), invites: [],
  departments: h.departments.map((d) => SPECIALTIES[d][0]), rooms: ROOMS,
  services: [service('reg', 'Registration', 50), service('dress', 'Wound dressing', 300), service('inj', 'Injection', 100), service('ecg', 'ECG', 400), service('nebu', 'Nebulisation', 250), service('er', 'Emergency visit', 500)],
  since: now - 200 * DAY,
});

const seedOrgs = (now: number): Org[] => {
  const main = careDoctor('farhana')!;
  return [
    ...CARE_HOSPITALS.map((h) => hospitalOrg(h, now)),
    { ...hospitalOrg(CARE_HOSPITALS[0], now), id: OWN_CLINIC, regNo: 'DEMO-C-0001', domain: 'dhanmondichamber.com', name: main.chamber[0], tagline: 'Evening consultations in Dhanmondi', kind: 'clinic', lat: main.lat, lng: main.lng, tone: 'teal', plan: 'solo', ownerId: main.id, modules: [], doctors: [main.id], departments: ['Medicine'], rooms: ['Room 1'], services: [service('reg', 'Registration', 50), service('sugar', 'Blood sugar strip', 80), service('ecg', 'ECG', 400)], since: now - 90 * DAY },
    { ...hospitalOrg(CARE_HOSPITALS[0], now), id: 'padma-clinic', regNo: 'DEMO-C-0002', domain: 'padmaclinic.com', name: 'Padma Family Clinic', kind: 'clinic', area: 'mirpur', lat: 23.809, lng: 90.366, tone: 'forest', plan: 'clinic', state: 'checking', modules: ['lab'], doctors: [], departments: ['Medicine', 'Child health'], rooms: [], since: now - 5 * HOUR },
    { ...hospitalOrg(CARE_HOSPITALS[0], now), id: SHOP, regNo: 'DEMO-P-0001', domain: 'shefapharmacy.com', name: 'Shefa Pharmacy', tagline: 'Open 8 am to midnight', kind: 'pharmacy', area: 'mohammadpur', lat: 23.7586, lng: 90.3607, tone: 'forest', plan: 'pharmacy', modules: ['pharmacy'], doctors: [], departments: [], rooms: [], services: [], since: now - 60 * DAY },
    { ...hospitalOrg(CARE_HOSPITALS[0], now), id: RIDES, regNo: 'DEMO-A-0001', domain: 'jatraambulance.com', name: 'Jatra Ambulance', tagline: '', kind: 'ambulance', area: 'farmgate', lat: 23.7561, lng: 90.3872, tone: 'brick', plan: 'ambulance', modules: ['ambulance'], doctors: [], departments: [], rooms: [], services: [], since: now - 45 * DAY },
  ];
};

const ROOMS = ['Room 101', 'Room 102', 'Room 201', 'Room 202'];
const seedChambers = (): Chamber[] => CARE_DOCTORS.flatMap((d) => {
  const place = { doctorId: d.id, limit: 0, leave: [], extra: {}, open: true };
  const main: Chamber = { ...place, id: mainChamber(d.id), orgId: d.id === 'farhana' ? OWN_CLINIC : '', name: d.chamber[0], nameBn: d.chamber[1], area: d.area, lat: d.lat, lng: d.lng, fee: d.fee, days: d.days, start: d.start, end: d.end, step: d.step };
  const h = CARE_HOSPITALS.find((x) => x.id === d.hospitals[0])!;
  // Hospital hours sit on free days, or in the half of the day that is free.
  const free = [0, 1, 2, 3, 4, 6].filter((day) => !d.days.includes(day));
  const morning = d.start >= '14:00';
  const evening = d.end <= '16:00';
  if (!free.length && !morning && !evening) return [main];
  const days = morning || evening ? [0, 2, 4] : free.slice(0, 3);
  const [start, end] = evening ? ['17:00', '20:00'] : ['10:00', '13:00'];
  return [main, { ...place, id: `${d.id}-${h.id}`, orgId: h.id, name: h.name[0], nameBn: h.name[1], area: h.area, lat: h.lat, lng: h.lng, fee: Math.round((d.fee * 0.8) / 50) * 50, days, start, end, step: 15, room: ROOMS[CARE_DOCTORS.filter((x) => x.hospitals[0] === h.id).indexOf(d) % ROOMS.length] }];
});

const STAFF: [id: string, org: string, name: string, job: Job][] = [
  ['aditya', NODI, 'Aditya Sen', 'admin'], ['farzana', NODI, 'Farzana Haque', 'admin'], ['rina', NODI, 'Rina Begum', 'reception'], ['sohel', NODI, 'Sohel Rana', 'reception'], ['mitu', NODI, 'Mitu Akter', 'lab'], ['anwar', NODI, 'Dr. Anwar Hossain', 'pathologist'],
  ['jamal', NODI, 'Jamal Uddin', 'pharmacist'], ['salma', NODI, 'Salma Khatun', 'nurse'], ['biplob', NODI, 'Biplob Das', 'accountant'], ['kabir', NODI, 'Kabir Mia', 'driver'], ['babul', NODI, 'Babul Hossain', 'driver'],
  ['shila', OWN_CLINIC, 'Shila Rani', 'reception'], ['nayeem', OWN_CLINIC, 'Dr. Nayeem Hasan', 'assistant'],
  ['parvin', SHOP, 'Parvin Sultana', 'admin'], ['tuhin', SHOP, 'Tuhin Ahmed', 'pharmacist'],
  ['liton', RIDES, 'Liton Sheikh', 'driver'], ['moushumi', RIDES, 'Moushumi Akter', 'admin'],
];
const staffId = (key: string) => `seed-s-${key}`;
/** Owners. Farzana is an admin the owner let in, with less to open. */
const OWNERS = ['aditya', 'parvin', 'moushumi'].map(staffId);
const DOMAINS: Record<string, string> = { [NODI]: 'nodihospital.com', [OWN_CLINIC]: 'dhanmondichamber.com', [SHOP]: 'shefapharmacy.com', [RIDES]: 'jatraambulance.com' };
export const DEMO_STAFF = STAFF.map(([id, orgId, name, job]) => ({ id: staffId(id), orgId, name, job, username: `${id}@${DOMAINS[orgId]}` }));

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
    signedBy: status === 'ready' ? 'Dr. Anwar Hossain' : '', at: r.at, readyAt: status === 'ready' ? now - 20 * 60_000 : 0, seen: false, fileId: '', told: '',
  });
  const labs = [
    lab(1, rxs[0], 'hba1c', 'ready', ['8.4']), lab(2, rxs[0], 'creat', 'entered', ['1.1']), lab(3, rxs[0], 'urine', 'ordered'),
    lab(4, rxs[1], 'lipid', 'collected'), { ...lab(5, rxs[1], 'ecg', 'ordered'), urgent: true },
    { ...lab(6, rxs[1], 'cxr', 'entered', ['Lungs clear. Heart size at the upper limit.']), fileId: 'sample-xray' },
    { ...lab(7, rxs[0], 'hba1c', 'ready', ['9.6']), at: now - 95 * DAY, readyAt: now - 95 * DAY + 5 * HOUR, seen: true },
  ];
  const old = seedPast(now, files);
  return { visits: [...visits, ...old.visits], rxs: [...rxs, ...old.rxs], labs };
};
/** Four weeks behind today, so the charts have something to compare. */
const PAST: [diagnosis: string, drugId: string][] = [['Type 2 diabetes', 'metf500'], ['High blood pressure', 'amlo5'], ['Viral fever', 'para500'], ['Type 2 diabetes', 'metf500'], ['High blood pressure', 'losa50'], ['Acidity', 'ome20'], ['Viral fever', 'para500']];
const seedPast = (now: number, files: PatientFile[]) => {
  const today = dhakaDate(now);
  const visits: Visit[] = [];
  const rxs: Rx[] = [];
  for (let back = 27; back > 0; back--) {
    const date = plusDays(today, -back);
    if (new Date(`${date}T00:00Z`).getUTCDay() % 2) continue;
    ['farhana', 'tania', 'adnan'].forEach((doctorId, k) => Array.from({ length: 2 + ((back * 3 + k) % 4) }, (_, i) => {
      const f = files[(back + i * 2 + k) % 6];
      const id = `seed-h${back}${k}${i}`;
      const calledAt = Date.parse(`${date}T10:00+06:00`) + i * 16 * 60_000;
      const isMissed = (back + i + k) % 9 === 0;
      visits.push({ id, doctorId, patientId: f.patientId, patientName: f.name, mode: 'chamber', date, time: dhakaClock(calledAt), serial: i + 1, fee: 800, status: isMissed ? 'booked' : 'done', createdAt: calledAt - DAY, chamberId: `${doctorId}-${NODI}`, orgId: NODI, personId: '', reason: i % 3 === 2 ? 'follow' : 'new', ...(isMissed ? {} : { calledAt, doneAt: calledAt + (9 + ((back + i) % 8)) * 60_000 }) });
      const [diagnosis, drugId] = PAST[(back + i + k) % PAST.length];
      if (!isMissed) rxs.push({ id: `seed-hx${back}${k}${i}`, code: `RX-PAST${back}${k}${i}`, visitId: id, doctorId, patientId: f.patientId, personId: '', patientName: f.name, orgId: NODI, date, vitals: { bp: '130/80', pulse: 78 }, complaints: '', findings: '', diagnosis, items: [item(drugId)], tests: [], advice: '', followUp: i % 2 ? 14 : 0, openTo: [], dispensed: true, at: calledAt });
    }));
  }
  return { visits, rxs };
};

/** One drug missing, one batch expired, a few low or near their date. */
const seedStock = (now: number): Stock[] => {
  const today = dhakaDate(now);
  const shelf = (orgId: string, tag: string) => DRUGS.filter((d) => d.id !== 'dig').map((d, i) => ({
    id: `seed-k-${tag}${d.id}`, orgId, cost: Math.round(d.price * 82) / 100, drugId: d.id, batch: `B${2400 + i}`, price: d.price,
    expiry: plusDays(today, d.id === 'cefix200' ? -4 : i % 9 === 4 ? 21 : 240 + i * 11),
    qty: i % 11 === 5 ? 6 : d.form === 'syrup' || d.form === 'inhaler' ? 24 : 180 + ((i * 37) % 240),
  }));
  return [...shelf(NODI, ''), ...shelf(SHOP, 'p-').filter((_, i) => i % 7 !== 3)];
};

const seedBills = (now: number): Bill[] => {
  const bill = (n: number, orgId: string, daysAgo: number, label: string, amount: number, kind: Bill['kind'], patientName: string): Bill => ({
    id: `seed-b${n}`, no: 1000 + n, orgId, kind, patientId: '', patientName, lines: [{ label, amount }], discount: 0, total: amount, paid: n === 24 || n === 26 ? Math.round(amount / 2) : amount, refunded: 0, refundWhy: '', by: n % 3 === 0 ? 'bkash' : n % 5 === 0 ? 'card' : 'cash',
    trx: n % 3 === 0 ? `DEMO${n}TRX` : '', staff: orgId === SHOP ? 'Tuhin Ahmed' : orgId === RIDES ? 'Liton Sheikh' : kind === 'pharmacy' ? 'Jamal Uddin' : 'Rina Begum', at: now - daysAgo * DAY - (28 - n) % 4 * 60_000,
  });
  const names = ['Abdul Karim', 'Rokeya Khatun', 'Tanvir Alam', 'Sumaiya Islam', 'Nurul Haque'];
  return Array.from({ length: 28 }, (_, i) => {
    const kind = i % 4 === 3 ? 'pharmacy' : 'desk';
    return bill(i + 1, NODI, 6 - Math.floor(i / 4), kind === 'pharmacy' ? 'Medicines' : ['Doctor fee', 'Blood tests', 'Wound dressing'][i % 3], 400 + ((i * 431) % 2600), kind, names[i % 5]);
  }).concat(Array.from({ length: 7 }, (_, i) => bill(40 + i, OWN_CLINIC, i, 'Doctor fee', 3000 + ((i * 1700) % 6000), 'desk', names[i % 5])))
    .concat(Array.from({ length: 34 }, (_, i) => { const kind = (['desk', 'desk', 'pharmacy', 'bed', 'desk'] as const)[i % 5]; return { ...bill(120 + i, NODI, 7 + Math.floor(i / 2), kind === 'pharmacy' ? 'Medicines' : kind === 'bed' ? 'Medicine ward, 1 day' : i % 2 ? 'Doctor fee' : 'Blood tests', 500 + ((i * 397) % 2400), kind, names[i % 5]) }; }))
    .concat(Array.from({ length: 21 }, (_, i) => bill(60 + i, SHOP, i % 7, 'Medicines', 120 + ((i * 389) % 1900), 'pharmacy', i % 3 ? 'Walk-in' : names[i % 5])))
    .concat(Array.from({ length: 9 }, (_, i) => bill(90 + i, RIDES, i % 6, 'Ambulance, Dhaka Metro CHA 71-0003', 900 + ((i * 310) % 1700), 'ambulance', names[i % 5])));
};

/** A call no service was picked for, so any driver on duty may take it. */
const CALLS: [name: string, pickup: string, from: keyof typeof AREAS, to: string, area: keyof typeof AREAS, kind: Trip['kind'], fare: number][] = [
  ['Shahida Parvin', 'House 22, Road 4, Mohammadpur', 'mohammadpur', 'Nodi General Hospital', 'dhanmondi', 'basic', 620],
  ['Golam Mostafa', 'Block C, Road 11, Banani', 'gulshan', 'Nodi General Hospital', 'dhanmondi', 'ac', 1560],
  ['Rehana Akter', 'Section 10, Mirpur', 'mirpur', 'Nodi General Hospital', 'dhanmondi', 'ac', 1410],
];
export const openCall = (id: string, now: number, n: number): Trip => {
  const [patientName, pickup, from, toName, to, kind, fare] = CALLS[n % CALLS.length];
  return { id, orgId: '', patientId: 'seed-p10', patientName, phone: '01700000010', pickup, lat: AREAS[from].lat, lng: AREAS[from].lng, kind, vehicleId: '', driver: '', driverId: '', plate: '', status: 'asked', fare, toName, toLat: AREAS[to].lat, toLng: AREAS[to].lng, stars: 0, at: now, since: now };
};
/** What a driver has behind them: rated trips to add up. */
const doneTrips = (now: number): Trip[] => Array.from({ length: 9 }, (_, i) => ({
  ...openCall(`seed-t${20 + i}`, now - (i % 6) * DAY - 3 * HOUR, i), orgId: RIDES, vehicleId: 'seed-v-3', driver: 'Liton Sheikh', driverId: staffId('liton'), plate: 'Dhaka Metro CHA 71-0003', status: 'done' as const, fare: 900 + ((i * 310) % 1700), stars: i % 4 === 3 ? 4 : 5,
}));

const seedTrips = (now: number): Trip[] => [{
  id: 'seed-t1', orgId: NODI, patientId: 'seed-p9', patientName: 'Hasina Banu', phone: '01700000009', pickup: 'House 14, Road 7, Dhanmondi', lat: AREAS.dhanmondi.lat, lng: AREAS.dhanmondi.lng,
  kind: 'ac', vehicleId: '', driver: '', plate: '', status: 'asked', fare: 1020, toName: 'Nodi General Hospital', toLat: 23.7527, toLng: 90.3816, driverId: '', stars: 0, at: now - 90_000, since: now - 90_000,
}, openCall('seed-t2', now, 0)];

/** Sample people who can be found and asked, and who answer by themselves. */
const seedAccounts = (now: number): Account[] => ([['Mina Akter', 21], ['Rahim Uddin', 22], ['Sadia Rahman', 23]] as const).map(([name, n]) => accountOf({ id: `seed-u${n}`, role: 'patient', name }, `017000000${n}`, now)).map((x) => ({ ...x, username: x.name.toLowerCase().replace(' ', '') }));
const seedVitals = (now: number, files: PatientFile[]): VitalLog[] => files.slice(0, 5).flatMap((f, i) => [0, 9, 24].map((days, k) => ({
  id: `seed-vl${i}${k}`, patientId: f.patientId, personId: '', orgId: NODI, visitId: '', by: k ? 'Salma Khatun' : 'Rina Begum', place: 'Nodi General Hospital', at: now - days * DAY - i * HOUR,
  vitals: { bp: `${118 + i * 6 + k * 3}/${76 + i * 2 + k}`, pulse: 74 + i * 3 + k, temp: 98.4, weight: 58 + i * 4 + k * 0.4, spo2: 98, sugar: Math.round((5.4 + i * 1.1 + k * 0.6) * 10) / 10 },
})));

/** The parts added later: payroll, supplies, a held bed, tokens at the counters. */
const WORKERS: [name: string, role: string, salary: number, staff: string][] = [['Rina Begum', 'Reception', 22000, 'rina'], ['Salma Khatun', 'Nurse', 28000, 'salma'], ['Mitu Akter', 'Lab assistant', 24000, 'mitu'], ['Jamal Uddin', 'Pharmacist', 30000, 'jamal'], ['Kabir Mia', 'Driver', 20000, 'kabir'], ['Moyna Begum', 'Cleaner', 12000, '']];
const CT: LabMenuItem = { id: 't-ct', orgId: NODI, name: ['CT scan, head', 'মাথার সিটি স্ক্যান'], sample: ['Done on site', 'এখানেই হয়'], price: 4500, hours: 4, fields: [{ name: 'Finding', unit: '' }], category: 'scan', prep: 'Take off metal, earrings and clips', on: true };
/** Reports that come with a picture, for a patient to open in the demo. */
const pictured = (now: number, base: Omit<LabJob, 'id' | 'code' | 'testId' | 'values' | 'note' | 'at' | 'readyAt' | 'fileId'>, id: () => string): LabJob[] => ([
  ['cxr', 'sample-xray', 'No active disease in the lungs. Heart size normal.', 3, [{ x: 0.52, y: 0.62, text: 'Heart size normal' }]],
  ['usg', 'sample-usg', 'Spleen of usual size. Nothing unusual seen.', 6, []],
  ['ecg', 'sample-ecg', 'Regular rhythm, 72 a minute.', 9, []],
  ['t-ct', 'sample-ct', 'No bleeding and no mass seen.', 20, []],
] as [string, string, string, number, LabJob['marks']][]).map(([testId, fileId, finding, days, marks]) => {
  const key = id();
  const at = now - days * DAY;
  return { ...base, id: key, code: `L-${key.replace(/[^a-z0-9]/gi, '').slice(-5).toUpperCase()}`, testId, values: [finding], note: 'Sample report for the demo.', at, readyAt: at + 3 * HOUR, fileId, marks, ...(testId === CT.id ? { test: CT } : {}) };
});
const seedMore = (now: number, files: PatientFile[]) => {
  const today = dhakaDate(now);
  const token = (n: number, desk: 'lab' | 'pharmacy' | 'reception', f: PatientFile, status: 'waiting' | 'serving'): Token => ({ id: `seed-q${desk}${n}`, orgId: NODI, desk, no: n, name: f.name, patientId: f.patientId, date: today, status, urgent: false, counter: status === 'serving' ? '1' : '', calledAt: status === 'serving' ? now - 120_000 : 0, at: now - (9 - n) * 5 * 60_000 });
  return {
    labMenu: [CT], shares: [], drafts: [], safetyPlans: [], vaccines: [], questions: [], rxForms: [], rxKits: [{ id: 'seed-kit1', doctorId: 'farhana', name: 'Fever, first visit', complaints: '', findings: '', diagnosis: 'Viral fever', items: [{ ...item('para500'), med: drugOf('para500')!, why: 'Fever' }], tests: ['cbc', 'dengue'], advice: 'Rest and drink plenty of water. Come back if the fever lasts five days.', followUp: 5 }], pins: ([['para500', [1, 1, 1], 5, 'after', 'Fever and body pain', 'Fever'], ['eso20', [1, 0, 0], 14, 'before', 'Acidity', 'Stomach'], ['metf500', [1, 0, 1], 30, 'after', 'Diabetes', 'Long-term'], ['amlo5', [0, 0, 1], 30, 'after', 'High blood pressure', 'Long-term'], ['ceti10', [0, 0, 1], 7, 'after', 'Allergy and runny nose', 'Allergy']] as const).map(([id, dose, days, food, why, group], i) => ({ id: `seed-pin${i}`, doctorId: 'farhana', drugId: id, med: drugOf(id)!, dose: [...dose] as Pin['dose'] as Pin['dose'], days, food, note: '', eat: '', avoid: '', why, group, at: now - i * HOUR })), closings: [], pastStays: [[2, 5, 3, 3], [3, 2, 6, 2], [2, 11, 9, 4], [1, 7, 12, 3], [2, 9, 0, 2]].map(([ward, bed, ago, stayed], i): Stay => ({ id: `seed-ps${i}`, orgId: NODI, wardId: `seed-d${ward}`, bed, fileId: files[i].id, patientName: files[i].name, patientId: files[i].patientId, reason: ['Dengue', 'Surgery, recovery', 'Pneumonia', 'Chest pain', 'Typhoid'][i], at: now - (ago + stayed) * DAY - 2 * HOUR, leftAt: now - ago * DAY - HOUR, doctorId: 'farhana', place: 'Nodi General Hospital', chart: [] })), holds: [], jobs: seedJobs(now), applies: seedApplies(now), adminMarks: [],
    workers: WORKERS.map(([name, role, salary, staff], i) => ({ id: `seed-o${i}`, orgId: NODI, name, role, phone: `0170000003${i}`, salary, joined: plusDays(today, -400 - i * 37), note: '', staffId: staff && staffId(staff), left: '', here: Object.fromEntries(Array.from({ length: 14 }, (_, d) => [plusDays(today, -d), (i * 5 + d) % 13 === 4 ? 'absent' : (i * 3 + d) % 11 === 7 ? 'leave' : 'in'] as const)) })),
    supplies: [['EDTA tubes', 'pcs', 340, 100], ['X-ray film', 'sheets', 18, 25], ['CBC reagent', 'bottles', 6, 4]].map(([name, unit, qty, low], i) => ({ id: `seed-u-s${i}`, orgId: NODI, name: String(name), unit: String(unit), qty: Number(qty), low: Number(low) })),
    purchases: [{ id: 'seed-pu1', orgId: NODI, supplier: 'Sample Medicine Supplier', phone: '01700000041', label: 'Monthly order', qty: 1200, total: 86000, paid: 50000, by: 'Jamal Uddin', at: now - 6 * DAY }],
    bedMarks: [{ id: 'seed-bm1', orgId: NODI, wardId: 'seed-d2', bed: 4, state: 'cleaning' as const, by: 'Salma Khatun', at: now - 30 * 60_000 }, { id: 'seed-bm2', orgId: NODI, wardId: 'seed-d1', bed: 9, state: 'maintenance' as const, by: 'Salma Khatun', at: now - 2 * DAY }],
    priceLog: [{ id: 'seed-pl1', orgId: NODI, what: 'ECG', was: 350, now: 400, by: 'Aditya Sen', at: now - 20 * DAY }],
    tokens: [token(1, 'lab', files[0], 'serving'), token(2, 'lab', files[2], 'waiting'), token(3, 'lab', files[4], 'waiting'), token(1, 'pharmacy', files[1], 'serving'), token(2, 'pharmacy', files[3], 'waiting'), token(1, 'reception', files[5], 'waiting')],
  };
};

export const seedClinic = (now: number): ClinicState & { visits: Visit[] } => {
  const files = seedFiles(now);
  const staff: Staff[] = DEMO_STAFF.map((x) => ({ ...x, areas: x.id === staffId('biplob') ? [...JOBS[x.job].areas, 'refund'] : x.id === staffId('farzana') ? JOBS.admin.areas.filter((a) => a !== 'books' && a !== 'refund') : JOBS[x.job].areas, active: true, main: OWNERS.includes(x.id), phone: '' }));
  const vehicle = (n: number, plate: string, kind: Trip['kind'], driver: string) => ({ id: `seed-v-${n}`, orgId: NODI, plate, kind, driverId: staffId(driver), on: true, model: 'Toyota HiAce', gear: kind === 'icu' ? 'Ventilator, monitor, oxygen, stretcher' : 'Oxygen, stretcher, first aid', licence: `DEMO-LIC-${n}`, phone: `0170000006${n}` });
  const task = (n: number, kind: WardNote['kind'], stayId: string, text: string, vitals: WardNote['vitals'] = {}): WardNote => ({ id: `seed-n${n}`, orgId: NODI, stayId, kind, text, vitals, done: false, by: 'Salma Khatun', at: now - n * 40 * 60_000 });
  const spent = (n: number, kind: Expense['kind'], label: string, amount: number): Expense => ({ id: `seed-e${n}`, orgId: NODI, kind, label, amount, date: plusDays(dhakaDate(now), -n), by: 'Biplob Das', at: now - n * DAY });
  const ward = (n: number, name: string, kind: 'icu' | 'ward' | 'cabin', beds: number, price: number) => ({ id: `seed-d${n}`, orgId: NODI, name, kind, beds, price });
  const stay = (n: number, w: number, bed: number, f: PatientFile, reason: string, chart: Stay['chart']): Stay => ({ chart, id: `seed-y${n}`, orgId: NODI, wardId: `seed-d${w}`, bed, fileId: f.id, patientId: f.patientId, doctorId: w === 1 ? 'tania' : 'farhana', place: 'Nodi General Hospital', patientName: f.name, reason, at: now - n * 20 * HOUR });
  const donor = (n: number, name: string, group: string, area: keyof typeof AREAS, daysAgo: number) => ({ id: `seed-g${n}`, userId: `seed-g${n}`, name, group, area, phone: `0170000001${n}`, lastGave: plusDays(dhakaDate(now), -daysAgo), on: true });
  return {
    orgs: seedOrgs(now), staff, chambers: seedChambers(), persons: [], files, ...seedDay(now, files), stock: seedStock(now), bills: seedBills(now), orders: [],
    vehicles: [vehicle(1, 'Dhaka Metro CHA 71-0001', 'ac', 'kabir'), vehicle(2, 'Dhaka Metro CHA 71-0002', 'icu', 'babul'), { ...vehicle(3, 'Dhaka Metro CHA 71-0003', 'ac', 'liton'), orgId: RIDES }], trips: [...seedTrips(now), ...doneTrips(now)],
    wards: [ward(1, 'ICU', 'icu', 12, 12000), ward(2, 'Medicine ward', 'ward', 24, 1200), ward(3, 'Cabins', 'cabin', 8, 4500)],
    stays: [stay(1, 1, 3, files[4], 'Chest pain, under watch', [{ id: 'c1', drugId: 'asp75', dose: [0, 1, 0], note: '' }, { id: 'c2', drugId: 'ator20', dose: [0, 0, 1], note: '' }, { id: 'c3', drugId: 'biso25', dose: [1, 0, 0], note: 'Hold if pulse is under 55' }]), stay(2, 2, 7, files[1], 'Dengue, day 4', [{ id: 'c4', drugId: 'para500', dose: [1, 1, 1], note: 'No NSAIDs' }, { id: 'c5', drugId: 'ors', dose: [1, 1, 1], note: '' }])],
    given: [], shifts: [], stockMoves: [], doseShifts: [], papers: [], notes: [], sos: [], uploads: [], medFixes: [], sms: [], links: [], ...seedMore(now, files), accounts: seedAccounts(now), vitalLogs: seedVitals(now, files),
    wardNotes: [task(1, 'vitals', 'seed-y2', '', { bp: '100/70', pulse: 96, temp: 101.2, spo2: 97 }), task(2, 'task', 'seed-y2', 'Repeat platelet count at 6 pm'), task(3, 'task', 'seed-y1', 'ECG before the evening round'), task(4, 'handover', '', 'Bed 7 fever still rising, keep fluids going. ICU bed 3 stable since noon.')],
    expenses: [spent(1, 'expense', 'Electricity bill', 48500), spent(2, 'expense', 'Reagents for the lab', 36200), { ...spent(3, 'salary', 'Rina Begum, Reception', 22000), workerId: 'seed-o0', month: dhakaDate(now).slice(0, 7) }, { ...spent(3.5, 'salary', 'Salma Khatun, Nurse', 15000), workerId: 'seed-o1', month: dhakaDate(now).slice(0, 7) }].map((e, i) => ({ ...e, id: `seed-e${i}`, date: plusDays(dhakaDate(now), -i - 1) })),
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
  const lab: LabJob = { ...base, id: id(), code: `L-${id().slice(0, 5).toUpperCase()}`, testId: 'cbc', orgId: NODI, rxId: rx.id, status: 'ready', values: labTest('cbc')!.fields.map((f, i) => ['13.1', '11.8', '236', '18'][i] ?? String(f.low ?? 0)), note: 'White cells slightly raised.', signedBy: 'Dr. Anwar Hossain', at, readyAt: at + 5 * HOUR, seen: true, fileId: '', told: '' };
  const picks = pictured(now, { ...base, orgId: NODI, rxId: '', status: 'ready', signedBy: 'Dr. Anwar Hossain', seen: true, told: '' }, id);
  const older: LabJob = { ...lab, id: id(), code: `L-${id().replace(/[^a-z0-9]/gi, '').slice(-5).toUpperCase()}`, rxId: '', values: ['11.9', '7.4', '248', '14'], note: '', at: at - 90 * DAY, readyAt: at - 90 * DAY + 4 * HOUR };
  const bill = (no: number, orgId: string, kind: Bill['kind'], ago: number, lines: Bill['lines'], paid?: number, more: Partial<Bill> = {}): Bill => {
    const total = lines.reduce((s, l) => s + l.amount, 0);
    return { id: id(), no, orgId, kind, patientId: me.id, patientName: me.name, lines, discount: 0, total, paid: paid ?? total, refunded: 0, refundWhy: '', by: 'cash', trx: '', staff: 'Sample desk', at: now - ago * DAY, ...more };
  };
  const bills = [
    bill(901, OWN_CLINIC, 'chamber', 1, [{ label: 'Doctor fee', amount: doctor.fee }], undefined, { doctorId: doctor.id, visitId: visit.id }),
    bill(902, NODI, 'desk', 1, [{ label: 'Complete blood count', amount: 400 }, { label: 'Chest X-ray', amount: 600 }], 600),
    bill(903, NODI, 'pharmacy', 1, [{ label: 'Medicine for five days', amount: 385 }]),
    bill(904, NODI, 'desk', 90, [{ label: 'Complete blood count', amount: 400 }], undefined, { by: 'bkash', trx: 'SAMPLE90' }),
  ];
  return { visit, rx, labs: [lab, older, ...picks], bills };
};
