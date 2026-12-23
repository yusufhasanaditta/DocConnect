import type { Pair } from './careData.ts';

/** A small sample formulary. Generic names are real; brand names and prices
 *  are invented. It is far too short to prescribe from in real life. */
export type DrugClass =
  | 'penicillin' | 'cephalosporin' | 'macrolide' | 'quinolone' | 'sulfa' | 'nitroimidazole' | 'nsaid' | 'paracetamol' | 'ppi' | 'antacid' | 'statin'
  | 'ace' | 'arb' | 'ccb' | 'beta' | 'loop' | 'ksparing' | 'biguanide' | 'sulfonylurea' | 'dpp4' | 'antiplatelet' | 'anticoagulant' | 'nitrate'
  | 'antihistamine' | 'leukotriene' | 'inhaler' | 'ssri' | 'opioid' | 'thyroid' | 'iron' | 'calcium' | 'vitamin' | 'steroid' | 'ors' | 'pde5' | 'cardiacglycoside';
export type Form = 'tablet' | 'capsule' | 'syrup' | 'inhaler' | 'sachet';
export interface Drug { id: string; generic: string; brand: string; strength: string; form: Form; cls: DrugClass; price: number; dose: [number, number, number]; days: number; food: 'before' | 'after' | 'any' }

const d = (id: string, generic: string, brand: string, strength: string, form: Form, cls: DrugClass, price: number, dose: [number, number, number], days: number, food: Drug['food'] = 'after'): Drug =>
  ({ id, generic, brand, strength, form, cls, price, dose, days, food });

export const DRUGS: Drug[] = [
  d('para500', 'Paracetamol', 'Shanta', '500 mg', 'tablet', 'paracetamol', 1.2, [1, 1, 1], 5),
  d('parasyr', 'Paracetamol', 'Shanta Kids', '120 mg/5 ml', 'syrup', 'paracetamol', 35, [1, 1, 1], 5),
  d('ibu400', 'Ibuprofen', 'Bethamuk', '400 mg', 'tablet', 'nsaid', 2.5, [1, 0, 1], 5),
  d('napro500', 'Naproxen', 'Joraflex', '500 mg', 'tablet', 'nsaid', 9, [1, 0, 1], 7),
  d('amox500', 'Amoxicillin', 'Shurokkha', '500 mg', 'capsule', 'penicillin', 7, [1, 1, 1], 7),
  d('coamox', 'Amoxicillin and clavulanate', 'Shurokkha Plus', '625 mg', 'tablet', 'penicillin', 34, [1, 0, 1], 7),
  d('cefix200', 'Cefixime', 'Nirapod', '200 mg', 'capsule', 'cephalosporin', 35, [1, 0, 1], 7),
  d('cefur500', 'Cefuroxime', 'Kobocef', '500 mg', 'tablet', 'cephalosporin', 50, [1, 0, 1], 7),
  d('azi500', 'Azithromycin', 'Triodin', '500 mg', 'tablet', 'macrolide', 35, [1, 0, 0], 3),
  d('clari500', 'Clarithromycin', 'Clarobon', '500 mg', 'tablet', 'macrolide', 45, [1, 0, 1], 7),
  d('cipro500', 'Ciprofloxacin', 'Sprohin', '500 mg', 'tablet', 'quinolone', 15, [1, 0, 1], 7),
  d('metro400', 'Metronidazole', 'Metrakon', '400 mg', 'tablet', 'nitroimidazole', 1.8, [1, 1, 1], 7),
  d('cotri', 'Co-trimoxazole', 'Duijog', '960 mg', 'tablet', 'sulfa', 3, [1, 0, 1], 5),
  d('ome20', 'Omeprazole', 'Omloghor', '20 mg', 'capsule', 'ppi', 5, [1, 0, 1], 14, 'before'),
  d('eso20', 'Esomeprazole', 'Esojol', '20 mg', 'tablet', 'ppi', 7, [1, 0, 1], 14, 'before'),
  d('antacid', 'Aluminium and magnesium hydroxide', 'Shitol', '200 ml', 'syrup', 'antacid', 85, [2, 2, 2], 7),
  d('metf500', 'Metformin', 'Chinikom', '500 mg', 'tablet', 'biguanide', 4, [1, 0, 1], 30),
  d('gli80', 'Gliclazide', 'Glikomol', '80 mg', 'tablet', 'sulfonylurea', 7, [1, 0, 1], 30, 'before'),
  d('lina5', 'Linagliptin', 'Linabondhu', '5 mg', 'tablet', 'dpp4', 22, [1, 0, 0], 30, 'any'),
  d('amlo5', 'Amlodipine', 'Chapkom', '5 mg', 'tablet', 'ccb', 5, [0, 0, 1], 30, 'any'),
  d('losa50', 'Losartan', 'Losabhalo', '50 mg', 'tablet', 'arb', 8, [1, 0, 0], 30, 'any'),
  d('rami5', 'Ramipril', 'Ramijoy', '5 mg', 'capsule', 'ace', 9, [0, 0, 1], 30, 'any'),
  d('biso25', 'Bisoprolol', 'Bishram', '2.5 mg', 'tablet', 'beta', 6, [1, 0, 0], 30, 'any'),
  d('furo40', 'Furosemide', 'Panikom', '40 mg', 'tablet', 'loop', 1, [1, 0, 0], 14, 'any'),
  d('spiro25', 'Spironolactone', 'Spironil', '25 mg', 'tablet', 'ksparing', 5, [1, 0, 0], 30),
  d('ator20', 'Atorvastatin', 'Tailkom', '20 mg', 'tablet', 'statin', 18, [0, 0, 1], 30, 'any'),
  d('asp75', 'Aspirin', 'Roktopath', '75 mg', 'tablet', 'antiplatelet', 0.8, [0, 1, 0], 30),
  d('clop75', 'Clopidogrel', 'Klopijoy', '75 mg', 'tablet', 'antiplatelet', 11, [0, 1, 0], 30),
  d('warf5', 'Warfarin', 'Warfakon', '5 mg', 'tablet', 'anticoagulant', 4, [0, 0, 1], 30, 'any'),
  d('gtn', 'Glyceryl trinitrate', 'Hridoy Spray', '400 mcg', 'inhaler', 'nitrate', 260, [0, 0, 0], 30, 'any'),
  d('dig', 'Digoxin', 'Digotal', '0.25 mg', 'tablet', 'cardiacglycoside', 2, [1, 0, 0], 30, 'any'),
  d('ceti10', 'Cetirizine', 'Hachi Bondho', '10 mg', 'tablet', 'antihistamine', 3, [0, 0, 1], 7, 'any'),
  d('fexo120', 'Fexofenadine', 'Fexonil', '120 mg', 'tablet', 'antihistamine', 9, [0, 0, 1], 10, 'any'),
  d('monte10', 'Montelukast', 'Shashnil', '10 mg', 'tablet', 'leukotriene', 16, [0, 0, 1], 30, 'any'),
  d('salb', 'Salbutamol', 'Shashkori', '100 mcg', 'inhaler', 'inhaler', 200, [2, 0, 2], 30, 'any'),
  d('pred20', 'Prednisolone', 'Prednobon', '20 mg', 'tablet', 'steroid', 5, [1, 0, 0], 5),
  d('sert50', 'Sertraline', 'Monbhalo', '50 mg', 'tablet', 'ssri', 10, [1, 0, 0], 30),
  d('tram50', 'Tramadol', 'Bethakom', '50 mg', 'capsule', 'opioid', 8, [1, 0, 1], 5),
  d('levo50', 'Levothyroxine', 'Thyrojoy', '50 mcg', 'tablet', 'thyroid', 2.5, [1, 0, 0], 30, 'before'),
  d('iron', 'Ferrous sulphate and folic acid', 'Roktim', '200 mg', 'capsule', 'iron', 3, [0, 1, 0], 30),
  d('calc', 'Calcium and vitamin D3', 'Harshokti', '500 mg', 'tablet', 'calcium', 7, [0, 0, 1], 30),
  d('vitb', 'Vitamin B complex', 'Bitamin B', '', 'tablet', 'vitamin', 2, [1, 0, 1], 30),
  d('ors', 'Oral rehydration salts', 'Jibon Jol', '10.25 g', 'sachet', 'ors', 6, [1, 1, 1], 3, 'any'),
  d('sild50', 'Sildenafil', 'Silbon', '50 mg', 'tablet', 'pde5', 30, [0, 0, 1], 4, 'any'),
];
const BY_ID = new Map(DRUGS.map((x) => [x.id, x]));
export const drugOf = (id: string) => BY_ID.get(id);
export const drugName = (x: Drug) => `${x.brand} ${x.strength}`.trim();

export const findDrugs = (query: string, limit = 8) => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const rank = (x: Drug) => (x.brand.toLowerCase().startsWith(q) || x.generic.toLowerCase().startsWith(q) ? 0 : 1);
  return DRUGS.filter((x) => `${x.brand} ${x.generic} ${x.strength}`.toLowerCase().includes(q)).sort((a, b) => rank(a) - rank(b)).slice(0, limit);
};

export const FORM_UNIT: Record<Form, Pair> = {
  tablet: ['tablet', 'ট্যাবলেট'], capsule: ['capsule', 'ক্যাপসুল'], syrup: ['spoon', 'চামচ'], inhaler: ['puff', 'পাফ'], sachet: ['sachet', 'প্যাকেট'],
};
export const FOOD_TEXT: Record<Drug['food'], Pair> = {
  before: ['30 min before food', 'খাওয়ার ৩০ মিনিট আগে'], after: ['After food', 'খাওয়ার পরে'], any: ['With or without food', 'খালি বা ভরা পেটে'],
};

/** What a patient can tick as an allergy, and the classes each one rules out. */
export const ALLERGIES: Record<string, { name: Pair; classes: DrugClass[] }> = {
  penicillin: { name: ['Penicillin', 'পেনিসিলিন'], classes: ['penicillin'] },
  cephalosporin: { name: ['Cephalosporin', 'সেফালোস্পোরিন'], classes: ['cephalosporin'] },
  sulfa: { name: ['Sulfa drugs', 'সালফা ওষুধ'], classes: ['sulfa'] },
  nsaid: { name: ['Aspirin and pain relievers', 'অ্যাসপিরিন ও ব্যথার ওষুধ'], classes: ['nsaid', 'antiplatelet'] },
  macrolide: { name: ['Macrolide antibiotics', 'ম্যাক্রোলাইড অ্যান্টিবায়োটিক'], classes: ['macrolide'] },
  quinolone: { name: ['Quinolone antibiotics', 'কুইনোলোন অ্যান্টিবায়োটিক'], classes: ['quinolone'] },
};

type Side = DrugClass | `#${string}`;
/** Pairs any formulary lists. `#id` names one drug, otherwise a whole class. */
export const INTERACTIONS: { a: Side; b: Side; level: 'stop' | 'care'; why: Pair }[] = [
  { a: 'anticoagulant', b: 'nsaid', level: 'stop', why: ['High risk of bleeding', 'রক্তক্ষরণের ঝুঁকি বেশি'] },
  { a: 'anticoagulant', b: 'antiplatelet', level: 'stop', why: ['High risk of bleeding', 'রক্তক্ষরণের ঝুঁকি বেশি'] },
  { a: 'anticoagulant', b: 'nitroimidazole', level: 'stop', why: ['Raises warfarin effect, check INR', 'ওয়ারফারিনের প্রভাব বাড়ে, আইএনআর দেখুন'] },
  { a: 'anticoagulant', b: 'macrolide', level: 'care', why: ['Raises warfarin effect, check INR', 'ওয়ারফারিনের প্রভাব বাড়ে, আইএনআর দেখুন'] },
  { a: 'anticoagulant', b: 'quinolone', level: 'care', why: ['Raises warfarin effect, check INR', 'ওয়ারফারিনের প্রভাব বাড়ে, আইএনআর দেখুন'] },
  { a: 'anticoagulant', b: 'sulfa', level: 'stop', why: ['Raises warfarin effect, check INR', 'ওয়ারফারিনের প্রভাব বাড়ে, আইএনআর দেখুন'] },
  { a: 'antiplatelet', b: 'nsaid', level: 'care', why: ['Stomach bleeding is more likely', 'পেটে রক্তক্ষরণের সম্ভাবনা বাড়ে'] },
  { a: '#clop75', b: '#ome20', level: 'care', why: ['Omeprazole weakens clopidogrel', 'ওমিপ্রাজল ক্লোপিডোগ্রেলের কাজ কমায়'] },
  { a: '#clop75', b: '#eso20', level: 'care', why: ['Esomeprazole weakens clopidogrel', 'ইসোমিপ্রাজল ক্লোপিডোগ্রেলের কাজ কমায়'] },
  { a: 'ace', b: 'arb', level: 'stop', why: ['Kidney injury and high potassium', 'কিডনির ক্ষতি ও পটাশিয়াম বৃদ্ধি'] },
  { a: 'ace', b: 'ksparing', level: 'care', why: ['High potassium, check blood', 'পটাশিয়াম বাড়তে পারে, রক্ত পরীক্ষা করুন'] },
  { a: 'arb', b: 'ksparing', level: 'care', why: ['High potassium, check blood', 'পটাশিয়াম বাড়তে পারে, রক্ত পরীক্ষা করুন'] },
  { a: 'ace', b: 'nsaid', level: 'care', why: ['Can harm the kidneys and raise pressure', 'কিডনির ক্ষতি ও রক্তচাপ বাড়তে পারে'] },
  { a: 'arb', b: 'nsaid', level: 'care', why: ['Can harm the kidneys and raise pressure', 'কিডনির ক্ষতি ও রক্তচাপ বাড়তে পারে'] },
  { a: 'statin', b: '#clari500', level: 'stop', why: ['Muscle damage, pause the statin', 'পেশির ক্ষতি, স্ট্যাটিন বন্ধ রাখুন'] },
  { a: 'nitrate', b: 'pde5', level: 'stop', why: ['Dangerous drop in blood pressure', 'রক্তচাপ বিপজ্জনকভাবে কমে'] },
  { a: 'ssri', b: 'opioid', level: 'care', why: ['Serotonin syndrome and fits', 'সেরোটোনিন সিনড্রোম ও খিঁচুনি'] },
  { a: 'ssri', b: 'nsaid', level: 'care', why: ['Stomach bleeding is more likely', 'পেটে রক্তক্ষরণের সম্ভাবনা বাড়ে'] },
  { a: 'quinolone', b: 'antacid', level: 'care', why: ['Blocks absorption, keep 2 hours apart', 'শোষণে বাধা, ২ ঘণ্টা ব্যবধান রাখুন'] },
  { a: 'quinolone', b: 'iron', level: 'care', why: ['Blocks absorption, keep 2 hours apart', 'শোষণে বাধা, ২ ঘণ্টা ব্যবধান রাখুন'] },
  { a: 'quinolone', b: 'calcium', level: 'care', why: ['Blocks absorption, keep 2 hours apart', 'শোষণে বাধা, ২ ঘণ্টা ব্যবধান রাখুন'] },
  { a: 'thyroid', b: 'calcium', level: 'care', why: ['Blocks absorption, keep 4 hours apart', 'শোষণে বাধা, ৪ ঘণ্টা ব্যবধান রাখুন'] },
  { a: 'thyroid', b: 'iron', level: 'care', why: ['Blocks absorption, keep 4 hours apart', 'শোষণে বাধা, ৪ ঘণ্টা ব্যবধান রাখুন'] },
  { a: 'cardiacglycoside', b: 'loop', level: 'care', why: ['Low potassium makes digoxin toxic', 'পটাশিয়াম কমে ডিগক্সিন বিষক্রিয়া'] },
  { a: 'cardiacglycoside', b: 'macrolide', level: 'stop', why: ['Raises digoxin level', 'ডিগক্সিনের মাত্রা বাড়ায়'] },
  { a: 'steroid', b: 'nsaid', level: 'care', why: ['Stomach bleeding is more likely', 'পেটে রক্তক্ষরণের সম্ভাবনা বাড়ে'] },
  { a: 'sulfonylurea', b: 'sulfa', level: 'care', why: ['Low blood sugar', 'রক্তে শর্করা কমে যেতে পারে'] },
  { a: 'sulfonylurea', b: 'quinolone', level: 'care', why: ['Low blood sugar', 'রক্তে শর্করা কমে যেতে পারে'] },
];

export interface RxWarning { level: 'stop' | 'care'; drugs: string[]; why: Pair }
const sits = (side: Side, x: Drug) => (side.startsWith('#') ? x.id === side.slice(1) : x.cls === side);

/** Known pairs, allergies and doubled-up medicines in one prescription. */
export const checkRx = (ids: string[], allergies: string[]): RxWarning[] => {
  const list = [...new Set(ids)].map((id) => BY_ID.get(id)).filter((x): x is Drug => Boolean(x));
  const out: RxWarning[] = [];
  for (const x of list) for (const key of allergies) {
    const allergy = ALLERGIES[key];
    if (allergy?.classes.includes(x.cls)) out.push({ level: 'stop', drugs: [x.brand], why: [`Patient is allergic: ${allergy.name[0]}`, `রোগীর অ্যালার্জি: ${allergy.name[1]}`] });
    // Shared ring structure: a small but real risk of a cross reaction.
    if (key === 'penicillin' && x.cls === 'cephalosporin') out.push({ level: 'care', drugs: [x.brand], why: ['Penicillin allergy: a cross reaction is possible', 'পেনিসিলিনে অ্যালার্জি: ক্রস রিঅ্যাকশন হতে পারে'] });
  }
  list.forEach((x, i) => list.slice(i + 1).forEach((y) => {
    if (x.generic === y.generic) out.push({ level: 'stop', drugs: [x.brand, y.brand], why: ['Same medicine twice', 'একই ওষুধ দুইবার'] });
    else if (x.cls === y.cls && ['nsaid', 'ppi', 'statin', 'antihistamine', 'macrolide', 'penicillin', 'cephalosporin'].includes(x.cls)) out.push({ level: 'care', drugs: [x.brand, y.brand], why: ['Two medicines of the same kind', 'একই ধরনের দুটি ওষুধ'] });
    for (const r of INTERACTIONS) if ((sits(r.a, x) && sits(r.b, y)) || (sits(r.a, y) && sits(r.b, x))) out.push({ level: r.level, drugs: [x.brand, y.brand], why: r.why });
  }));
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'stop' ? -1 : 1));
};
