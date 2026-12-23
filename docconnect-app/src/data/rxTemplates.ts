import type { Pair } from './careData.ts';

/** Starting points a doctor edits. Samples only, not treatment advice. */
export interface RxTemplate { id: string; name: Pair; diagnosis: string; drugs: string[]; tests: string[]; advice: string; followUp: number }
export const RX_TEMPLATES: RxTemplate[] = [
  { id: 'fever', name: ['Fever', 'জ্বর'], diagnosis: 'Fever, cause being looked into', drugs: ['para500'], tests: ['cbc', 'dengue'], advice: 'Drink plenty of water. Rest. Come at once if there is bleeding, severe belly pain or drowsiness.', followUp: 3 },
  { id: 'acid', name: ['Acidity', 'গ্যাস্ট্রিক'], diagnosis: 'Dyspepsia', drugs: ['ome20', 'antacid'], tests: [], advice: 'Small meals on time. Less oil and spice. No food for two hours before bed.', followUp: 14 },
  { id: 'sugar', name: ['Diabetes review', 'ডায়াবেটিস ফলোআপ'], diagnosis: 'Type 2 diabetes', drugs: ['metf500'], tests: ['fbs', 'hba1c', 'creat'], advice: 'Walk 30 minutes a day. Keep a sugar diary. Check your feet each night.', followUp: 30 },
  { id: 'pressure', name: ['High blood pressure', 'উচ্চ রক্তচাপ'], diagnosis: 'Hypertension', drugs: ['amlo5'], tests: ['creat', 'lipid', 'ecg'], advice: 'Less salt. Measure your pressure twice a week and bring the readings.', followUp: 30 },
  { id: 'loose', name: ['Diarrhoea', 'ডায়রিয়া'], diagnosis: 'Acute watery diarrhoea', drugs: ['ors'], tests: [], advice: 'Saline after every loose motion. Keep eating. Come at once if there is blood or very little urine.', followUp: 3 },
];
