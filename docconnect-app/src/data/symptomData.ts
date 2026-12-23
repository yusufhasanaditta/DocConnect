import type { Pair, SpecialtyId } from './careData';

/** Points a person to a kind of doctor. It never names an illness. The lists
 *  are a starting point and need review by a clinician before real use. */

export interface Symptom { id: string; name: Pair; to: Partial<Record<SpecialtyId, number>> }
export interface BodyArea { id: string; name: Pair; symptoms: Symptom[] }

const s = (id: string, en: string, bn: string, to: Symptom['to']): Symptom => ({ id, name: [en, bn], to });

export const BODY_AREAS: BodyArea[] = [
  { id: 'general', name: ['Whole body', 'সারা শরীর'], symptoms: [
    s('fever', 'Fever', 'জ্বর', { medicine: 3 }), s('tired', 'Always tired', 'সব সময় ক্লান্তি', { medicine: 2, hormone: 2 }),
    s('thirst', 'Very thirsty, passing urine often', 'খুব পিপাসা, বারবার প্রস্রাব', { hormone: 4, medicine: 1 }),
    s('weight', 'Weight change without trying', 'কারণ ছাড়া ওজন কমা বা বাড়া', { hormone: 3, medicine: 2 }),
    s('pressure', 'High blood pressure', 'উচ্চ রক্তচাপ', { heart: 2, medicine: 3 }),
  ] },
  { id: 'head', name: ['Head and mind', 'মাথা ও মন'], symptoms: [
    s('headache', 'Headache', 'মাথাব্যথা', { brain: 3, medicine: 2 }), s('dizzy', 'Dizziness', 'মাথা ঘোরা', { brain: 2, ent: 2, medicine: 1 }),
    s('numb', 'Tingling or numbness', 'ঝিনঝিন বা অবশ ভাব', { brain: 4, hormone: 1 }), s('sleep', 'Cannot sleep', 'ঘুম না হওয়া', { mind: 3, medicine: 1 }),
    s('worry', 'Constant worry or low mood', 'সব সময় দুশ্চিন্তা বা মন খারাপ', { mind: 5 }),
  ] },
  { id: 'face', name: ['Eyes, ears, mouth', 'চোখ, কান, মুখ'], symptoms: [
    s('blurry', 'Blurry vision', 'ঝাপসা দেখা', { eye: 4, hormone: 1 }), s('redeye', 'Red or itchy eyes', 'চোখ লাল বা চুলকানি', { eye: 4 }),
    s('ear', 'Ear pain or poor hearing', 'কানে ব্যথা বা কম শোনা', { ent: 4 }), s('throat', 'Sore throat', 'গলা ব্যথা', { ent: 3, medicine: 2 }),
    s('nose', 'Blocked nose or sinus pain', 'নাক বন্ধ বা সাইনাস ব্যথা', { ent: 4 }), s('tooth', 'Toothache or bleeding gums', 'দাঁত ব্যথা বা মাড়ি থেকে রক্ত', { dental: 5 }),
  ] },
  { id: 'chest', name: ['Chest', 'বুক'], symptoms: [
    s('cough', 'Cough for over two weeks', 'দুই সপ্তাহের বেশি কাশি', { chest: 4, medicine: 1 }), s('wheeze', 'Wheezing', 'শ্বাসে সাঁ সাঁ শব্দ', { chest: 4 }),
    s('palpitations', 'Heart racing or skipping', 'বুক ধড়ফড়', { heart: 4 }), s('exertion', 'Chest tightness when climbing stairs', 'সিঁড়ি উঠলে বুকে চাপ', { heart: 5 }),
  ] },
  { id: 'belly', name: ['Belly', 'পেট'], symptoms: [
    s('acid', 'Burning or acidity', 'বুক জ্বালা বা গ্যাস্ট্রিক', { gut: 4 }), s('belly', 'Belly pain', 'পেট ব্যথা', { gut: 3, medicine: 2 }),
    s('loose', 'Loose motion', 'পাতলা পায়খানা', { medicine: 3, gut: 2 }), s('yellow', 'Yellow eyes or skin', 'চোখ বা ত্বক হলুদ', { gut: 5 }),
    s('urine', 'Burning when passing urine', 'প্রস্রাবে জ্বালা', { kidney: 4, medicine: 1 }), s('flank', 'Pain in the side of the back', 'কোমরের পাশে ব্যথা', { kidney: 4 }),
  ] },
  { id: 'women', name: ['Women’s health', 'নারীর স্বাস্থ্য'], symptoms: [
    s('period', 'Painful or irregular periods', 'মাসিকে ব্যথা বা অনিয়ম', { gynae: 5 }), s('pregnant', 'Pregnancy check-up', 'গর্ভকালীন চেকআপ', { gynae: 6 }),
    s('discharge', 'Itching or discharge', 'চুলকানি বা স্রাব', { gynae: 4 }),
  ] },
  { id: 'bones', name: ['Bones and skin', 'হাড় ও ত্বক'], symptoms: [
    s('joint', 'Joint pain', 'জোড়ায় ব্যথা', { bone: 4, medicine: 1 }), s('back', 'Back or neck pain', 'পিঠ বা ঘাড় ব্যথা', { bone: 4, brain: 1 }),
    s('injury', 'Sprain or old injury', 'মচকানো বা পুরোনো আঘাত', { bone: 5 }), s('rash', 'Rash or itching', 'ফুসকুড়ি বা চুলকানি', { skin: 4 }),
    s('acne', 'Acne or hair loss', 'ব্রণ বা চুল পড়া', { skin: 5 }),
  ] },
];

/** Any one of these means stop reading and get help. */
export const RED_FLAGS: { id: string; name: Pair }[] = [
  { id: 'chestpain', name: ['Crushing chest pain, now', 'এখন বুকে প্রচণ্ড চাপ বা ব্যথা'] },
  { id: 'breath', name: ['Struggling to breathe', 'শ্বাস নিতে খুব কষ্ট'] },
  { id: 'stroke', name: ['Face drooping, weak arm, slurred speech', 'মুখ বেঁকে যাওয়া, হাত অবশ, কথা জড়ানো'] },
  { id: 'faint', name: ['Unconscious, or a fit', 'অজ্ঞান বা খিঁচুনি'] },
  { id: 'bleed', name: ['Heavy bleeding that will not stop', 'রক্ত পড়া বন্ধ হচ্ছে না'] },
  { id: 'dengue', name: ['Fever with severe belly pain, vomiting or bleeding', 'জ্বরের সঙ্গে তীব্র পেট ব্যথা, বমি বা রক্তক্ষরণ'] },
  { id: 'pregbleed', name: ['Bleeding in pregnancy', 'গর্ভাবস্থায় রক্তক্ষরণ'] },
  { id: 'harm', name: ['Thoughts of ending your life', 'নিজের জীবন শেষ করার চিন্তা'] },
];

const ALL = BODY_AREAS.flatMap((a) => a.symptoms);
export const findSymptoms = (ids: string[]) => ALL.filter((x) => ids.includes(x.id));

/** Plain words people type, in either language, beside the listed names. */
const ALSO: Record<string, string> = {
  thirst: 'sugar diabetes সুগার ডায়াবেটিস', pressure: 'bp blood pressure প্রেসার', fever: 'temperature hot জ্বর', headache: 'migraine মাইগ্রেন', worry: 'stress depression anxiety মানসিক', tooth: 'teeth gum দাঁত', throat: 'tonsil টনসিল',
  exertion: 'heart chest pain বুকে ব্যথা হার্ট', palpitations: 'heart beat হার্ট', cough: 'cold কাশি', wheeze: 'asthma breath হাঁপানি শ্বাস', blurry: 'eye sight চোখ', redeye: 'eye চোখ', ear: 'কান', weight: 'thyroid থাইরয়েড',
};
export const searchSymptoms = (query: string) => {
  const list = query.trim().toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  const hits = (x: Symptom) => { const text = `${x.name.join(' ')} ${ALSO[x.id] ?? ''}`.toLowerCase(); return list.filter((w) => text.includes(w)).length; };
  return ALL.map((x) => [x, hits(x)] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).map(([x]) => x);
};

/** Best matches first. A child sees a children's doctor whatever the symptom,
 *  except for teeth and eyes. */
export const suggestSpecialties = (ids: string[], isChild: boolean): SpecialtyId[] => {
  const score = new Map<SpecialtyId, number>();
  for (const symptom of findSymptoms(ids)) {
    for (const [id, points] of Object.entries(symptom.to) as [SpecialtyId, number][]) score.set(id, (score.get(id) ?? 0) + points);
  }
  const ranked = [...score].sort((a, b) => b[1] - a[1]);
  const top = ranked[0]?.[1] ?? 0;
  const close = ranked.filter(([, n]) => n >= top * 0.6).map(([id]) => id).slice(0, 3);
  if (!close.length || !isChild || close[0] === 'dental' || close[0] === 'eye') return close;
  return ['child', ...close.filter((id) => id !== 'child' && id !== 'medicine')].slice(0, 2) as SpecialtyId[];
};
