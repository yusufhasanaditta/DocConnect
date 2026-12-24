import type { Pair } from '../data/careData.ts';
import type { Pin, RxItem, RxSection } from './clinicTypes.ts';
import type { Drug } from '../data/drugs.ts';
import { genericKey } from './medicineList.ts';

/** The parts of a consultation, in the usual order. A doctor may move or hide
 *  any of them, and add some of their own. */
export const BASE: { id: string; name: Pair }[] = [
  { id: 'vitals', name: ['Vitals', 'ভাইটাল'] }, { id: 'complaints', name: ['Complaints', 'সমস্যা'] }, { id: 'history', name: ['History', 'আগের রোগ ও ইতিহাস'] },
  { id: 'findings', name: ['Examination', 'পরীক্ষায় পাওয়া'] }, { id: 'diagnosis', name: ['Diagnosis', 'রোগ নির্ণয়'] }, { id: 'tests', name: ['Tests', 'পরীক্ষা'] },
  { id: 'medicines', name: ['Medicines', 'ওষুধ'] }, { id: 'advice', name: ['Advice', 'পরামর্শ'] }, { id: 'followUp', name: ['Come back', 'আবার আসবেন'] },
];
/** The saved order, with anything newer than it at the end. */
export const sectionsOf = (saved: RxSection[] = []): RxSection[] => [...saved, ...BASE.filter((b) => !saved.some((x) => x.id === b.id)).map((b) => ({ id: b.id, title: b.name[0], on: true }))];

export interface RxDraft { vitals: Record<string, unknown>; words: { complaints: string; history: string; findings: string; diagnosis: string; advice: string }; items: RxItem[]; tests: string[]; followUp: number; more: Record<string, string> }
/** A draft is only text from storage: anything odd and it is left out. */
export const readDraft = (data: string): RxDraft | undefined => {
  try {
    const d = JSON.parse(data) as RxDraft;
    return d && typeof d.words?.complaints === 'string' && Array.isArray(d.items) && Array.isArray(d.tests) && d.vitals && d.more ? d : undefined;
  } catch { return undefined; }
};

export const fromPin = (p: Pin): RxItem => ({ drugId: p.drugId, med: p.med, dose: p.dose, days: p.days, food: p.food, note: p.note, eat: p.eat, avoid: p.avoid, why: p.why });

/** A doctor's own medicines that suit a problem: by what they wrote on the
 *  pin, or because the list says the same generic is for it. */
export const pinsFor = (pins: Pin[], problem: string, generics: string[], drugs: Drug[]) => {
  const words = problem.toLowerCase().split(/[^\p{L}\p{M}\d]+/u).filter((w) => w.length > 3);
  const keys = new Set([...generics, ...drugs.map((d) => d.generic)].map(genericKey));
  return pins.filter((p) => words.some((w) => `${p.why} ${p.group}`.toLowerCase().includes(w)) || keys.has(genericKey(p.med.generic)));
};
