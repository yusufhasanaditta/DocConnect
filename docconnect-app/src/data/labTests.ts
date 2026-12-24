import type { Pair } from './careData.ts';

export interface LabField { name: string; unit: string; low?: number; high?: number; /** Past these somebody is phoned at once. */ alarmLow?: number; alarmHigh?: number }
export interface LabTest { id: string; name: Pair; sample: Pair; price: number; hours: number; fields: LabField[] }

const BLOOD: Pair = ['Blood', 'রক্ত'];
const f = (name: string, unit: string, low?: number, high?: number, alarmLow?: number, alarmHigh?: number): LabField => ({ name, unit, low, high, alarmLow, alarmHigh });

/** Ranges are common adult figures. A real lab sets its own by age and sex. */
export const LAB_TESTS: LabTest[] = [
  { id: 'cbc', name: ['Complete blood count', 'সিবিসি'], sample: BLOOD, price: 400, hours: 4, fields: [f('Haemoglobin', 'g/dL', 12, 17, 7, 20), f('White cells', '10⁹/L', 4, 11, 2, 30), f('Platelets', '10⁹/L', 150, 450, 50, 1000), f('ESR', 'mm/h', 0, 20)] },
  { id: 'fbs', name: ['Fasting blood sugar', 'খালি পেটে সুগার'], sample: BLOOD, price: 150, hours: 2, fields: [f('Glucose, fasting', 'mmol/L', 3.9, 6, 2.8, 22)] },
  { id: 'hba1c', name: ['HbA1c', 'এইচবিএ১সি'], sample: BLOOD, price: 900, hours: 6, fields: [f('HbA1c', '%', 4, 5.6)] },
  { id: 'creat', name: ['Serum creatinine', 'ক্রিয়েটিনিন'], sample: BLOOD, price: 350, hours: 4, fields: [f('Creatinine', 'mg/dL', 0.6, 1.3, undefined, 7.4)] },
  { id: 'lipid', name: ['Lipid profile', 'লিপিড প্রোফাইল'], sample: BLOOD, price: 1000, hours: 6, fields: [f('Total cholesterol', 'mg/dL', 0, 200), f('LDL', 'mg/dL', 0, 130), f('HDL', 'mg/dL', 40, 100), f('Triglycerides', 'mg/dL', 0, 150)] },
  { id: 'tsh', name: ['Thyroid (TSH)', 'থাইরয়েড (টিএসএইচ)'], sample: BLOOD, price: 800, hours: 8, fields: [f('TSH', 'mIU/L', 0.4, 4.5)] },
  { id: 'lft', name: ['Liver function', 'লিভার ফাংশন'], sample: BLOOD, price: 850, hours: 6, fields: [f('ALT (SGPT)', 'U/L', 0, 45), f('AST (SGOT)', 'U/L', 0, 40), f('Bilirubin', 'mg/dL', 0.2, 1.2, undefined, 15)] },
  { id: 'dengue', name: ['Dengue NS1', 'ডেঙ্গু এনএস১'], sample: BLOOD, price: 300, hours: 2, fields: [f('NS1 antigen', '')] },
  { id: 'urine', name: ['Urine routine', 'প্রস্রাব পরীক্ষা'], sample: ['Urine', 'প্রস্রাব'], price: 200, hours: 3, fields: [f('Pus cells', '/HPF', 0, 5), f('Red cells', '/HPF', 0, 3), f('Protein', ''), f('Sugar', '')] },
  { id: 'ecg', name: ['ECG', 'ইসিজি'], sample: ['Done on site', 'এখানেই হয়'], price: 400, hours: 1, fields: [f('Finding', '')] },
  { id: 'cxr', name: ['Chest X-ray', 'বুকের এক্স-রে'], sample: ['Done on site', 'এখানেই হয়'], price: 600, hours: 2, fields: [f('Finding', '')] },
  { id: 'usg', name: ['Ultrasound, whole abdomen', 'পেটের আলট্রাসাউন্ড'], sample: ['Done on site', 'এখানেই হয়'], price: 1500, hours: 2, fields: [f('Finding', '')] },
];
/** Tests only one lab offers, added while the app runs. */
let extra = new Map<string, LabTest>();
export const registerTests = (list: LabTest[]) => { extra = new Map(list.filter((x) => x.id.startsWith('t-')).map((x) => [x.id, x])); };
export const labTest = (id: string) => LAB_TESTS.find((x) => x.id === id) ?? extra.get(id);

export type Flag = 'low' | 'high' | 'ok' | 'none';
export const flagOf = (field: LabField, value: string): Flag => {
  const v = Number(value);
  if (!value.trim() || Number.isNaN(v) || field.high === undefined) return 'none';
  return v < (field.low ?? 0) ? 'low' : v > field.high ? 'high' : 'ok';
};

/** Common alarm limits, for the sample. A real lab sets its own. */
export const isUrgent = (field: LabField, value: string) => {
  const v = Number(value);
  if (!value.trim() || Number.isNaN(v)) return false;
  return (field.alarmLow !== undefined && v < field.alarmLow) || (field.alarmHigh !== undefined && v > field.alarmHigh);
};
