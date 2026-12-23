import type { Pair } from './careData.ts';
import type { DrugClass } from './drugs.ts';

/** Starting points a doctor edits. Samples only, not treatment advice: the
 *  doctor decides, and every medicine still passes the safety check. */
export interface RxTemplate { id: string; name: Pair; words: string; diagnosis: string; drugs: string[]; tests: string[]; advice: string; followUp: number }
const x = (id: string, name: Pair, words: string, diagnosis: string, drugs: string[], tests: string[], advice: string, followUp: number): RxTemplate => ({ id, name, words, diagnosis, drugs, tests, advice, followUp });
export const RX_TEMPLATES: RxTemplate[] = [
  x('fever', ['Fever', 'জ্বর'], 'fever temperature জ্বর', 'Fever, cause being looked into', ['para500'], ['cbc', 'dengue'], 'Drink plenty of water. Rest. Come at once if there is bleeding, severe belly pain or drowsiness.', 3),
  x('dengue', ['Dengue suspected', 'ডেঙ্গু সন্দেহ'], 'dengue rash body ache ডেঙ্গু', 'Suspected dengue fever', ['para500', 'ors'], ['cbc', 'dengue'], 'No aspirin, ibuprofen or other pain relievers. Two to three litres of fluid a day. Repeat the blood count tomorrow. Come at once for bleeding, belly pain, vomiting or drowsiness.', 1),
  x('cold', ['Common cold', 'সর্দি কাশি'], 'cold runny nose sneeze cough সর্দি কাশি', 'Upper respiratory infection, likely viral', ['para500', 'ceti10'], [], 'Warm drinks and rest. Antibiotics do not help a cold. Come back if fever lasts more than three days or breathing is hard.', 5),
  x('tonsil', ['Sore throat, bacterial', 'টনসিলের ব্যথা'], 'throat tonsil swallow গলা টনসিল', 'Acute tonsillitis, likely bacterial', ['amox500', 'para500'], [], 'Finish the antibiotic even when you feel well. Warm salt water gargle.', 7),
  x('asthma', ['Asthma', 'হাঁপানি'], 'asthma wheeze breath শ্বাস হাঁপানি', 'Asthma', ['budefo', 'salb'], ['cxr'], 'Rinse the mouth after the inhaler. Keep away from dust and smoke. Go to an emergency department if the blue inhaler does not help.', 14),
  x('acid', ['Acidity', 'গ্যাস্ট্রিক'], 'acid gastric burn heartburn dyspepsia গ্যাস্ট্রিক বুক জ্বালা', 'Dyspepsia', ['ome20', 'antacid'], [], 'Small meals on time. Less oil and spice. No food for two hours before bed.', 14),
  x('loose', ['Diarrhoea', 'ডায়রিয়া'], 'diarrhoea diarrhea loose motion পাতলা পায়খানা ডায়রিয়া', 'Acute watery diarrhoea', ['ors'], [], 'Saline after every loose motion. Keep eating. Come at once if there is blood or very little urine.', 3),
  x('loosechild', ['Diarrhoea, child', 'শিশুর ডায়রিয়া'], 'child baby diarrhoea loose শিশু ডায়রিয়া', 'Acute watery diarrhoea in a child', ['ors', 'zincsyr'], [], 'Saline after every loose motion, and keep breastfeeding. Come at once if the child is drowsy, cannot drink or has sunken eyes.', 2),
  x('constipation', ['Constipation', 'কোষ্ঠকাঠিন্য'], 'constipation hard stool কোষ্ঠকাঠিন্য কষা', 'Constipation', ['lactu'], [], 'More water, vegetables and fruit. Walk every day.', 14),
  x('worm', ['Worms', 'কৃমি'], 'worm itching anus কৃমি', 'Worm infestation', ['alben400'], [], 'Wash hands before eating. Cut nails short. Treat the whole family on the same day.', 14),
  x('typhoid', ['Typhoid suspected', 'টাইফয়েড সন্দেহ'], 'typhoid enteric step ladder fever টাইফয়েড', 'Suspected enteric fever', ['cefix200', 'para500'], ['cbc', 'lft'], 'Send a blood culture before the first dose where possible. Boiled water and soft food. Finish the full course.', 5),
  x('uti', ['Urine infection', 'প্রস্রাবে ইনফেকশন'], 'urine burning uti dysuria প্রস্রাব জ্বালা', 'Urinary tract infection', ['cefur500'], ['urine', 'creat'], 'Drink plenty of water. Do not hold urine. Come at once for fever with shivering or back pain.', 5),
  x('sugar', ['Diabetes review', 'ডায়াবেটিস ফলোআপ'], 'diabetes sugar thirst সুগার ডায়াবেটিস', 'Type 2 diabetes', ['metf500'], ['fbs', 'hba1c', 'creat'], 'Walk 30 minutes a day. Keep a sugar diary. Check your feet each night.', 30),
  x('pressure', ['High blood pressure', 'উচ্চ রক্তচাপ'], 'pressure hypertension bp প্রেসার রক্তচাপ', 'Hypertension', ['amlo5'], ['creat', 'lipid', 'ecg'], 'Less salt. Measure your pressure twice a week and bring the readings.', 30),
  x('chest', ['Chest pain', 'বুকে ব্যথা'], 'chest pain heart angina বুকে ব্যথা', 'Chest pain, heart cause to be ruled out', [], ['ecg', 'lipid', 'cxr'], 'Go to an emergency department now if the pain is heavy, spreads to the arm or jaw, or comes with sweating.', 1),
  x('lipid', ['High cholesterol', 'কোলেস্টেরল'], 'cholesterol lipid fat কোলেস্টেরল', 'Dyslipidaemia', ['ator20'], ['lipid', 'lft'], 'Less fried food and red meat. Walk every day. Tell us about new muscle pain.', 60),
  x('thyroid', ['Low thyroid', 'থাইরয়েড কম'], 'thyroid tsh weight gain থাইরয়েড', 'Hypothyroidism', ['levo50'], ['tsh'], 'Take it on an empty stomach, half an hour before breakfast, every day.', 45),
  x('anaemia', ['Anaemia', 'রক্তস্বল্পতা'], 'anaemia anemia weak pale রক্তশূন্যতা দুর্বল', 'Iron deficiency anaemia, likely', ['iron'], ['cbc'], 'Eat liver, greens, lentils and fruit. Dark stools are normal with iron.', 30),
  x('pregnancy', ['Pregnancy check', 'গর্ভকালীন চেকআপ'], 'pregnant pregnancy antenatal গর্ভ', 'Antenatal visit', ['iron', 'calc'], ['cbc', 'urine', 'fbs', 'usg'], 'Take iron and calcium at different times of day. Come at once for bleeding, severe headache, swelling or less movement of the baby.', 28),
  x('back', ['Back pain', 'কোমর ব্যথা'], 'back pain waist lumbar কোমর ব্যথা', 'Mechanical low back pain', ['napro500', 'ome20'], [], 'Keep moving, avoid lifting. Come at once for numbness between the legs or trouble passing urine.', 10),
  x('migraine', ['Migraine', 'মাইগ্রেন'], 'migraine headache মাথাব্যথা মাইগ্রেন', 'Migraine', ['para500', 'domp10'], [], 'Rest in a dark quiet room. Keep a headache diary with sleep and food.', 21),
  x('hives', ['Itching, hives', 'চুলকানি, আমবাত'], 'itch allergy urticaria hives চুলকানি অ্যালার্জি', 'Urticaria', ['fexo120'], [], 'Stop any new food, soap or medicine. Go to an emergency department if lips swell or breathing is hard.', 7),
  x('scabies', ['Scabies', 'খোসপাঁচড়া'], 'scabies night itch খোসপাঁচড়া', 'Scabies', ['perme', 'ceti10'], [], 'Treat everyone at home on the same night. Wash clothes and sheets in hot water.', 14),
  x('ringworm', ['Ringworm', 'দাদ'], 'ringworm fungal tinea দাদ', 'Tinea corporis', ['clotri'], [], 'Keep the skin dry. Do not share towels. No steroid cream from the shop.', 21),
];

/** Templates whose words appear in what the doctor has typed. */
export const suggestFor = (typed: string) => {
  const words = typed.toLowerCase().split(/[^a-z\u0980-\u09ff]+/).filter((w) => w.length > 2);
  if (!words.length) return [];
  return RX_TEMPLATES.map((t) => [t, words.filter((w) => `${t.words} ${t.name.join(' ')}`.toLowerCase().includes(w)).length] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
};

/** What to eat with a medicine and what to keep away from, by its class.
 *  The doctor can change every line before it is saved. */
export const FOOD_ADVICE: Partial<Record<DrugClass, { eat?: Pair; avoid?: Pair }>> = {
  nsaid: { eat: ['A full meal', 'ভরা পেটে খাবার'], avoid: ['An empty stomach, alcohol', 'খালি পেট, অ্যালকোহল'] },
  steroid: { eat: ['Breakfast', 'সকালের নাশতা'], avoid: ['Stopping suddenly', 'হঠাৎ বন্ধ করা'] },
  antiplatelet: { eat: ['A meal', 'খাবার'], avoid: ['Other pain relievers', 'অন্য ব্যথার ওষুধ'] },
  anticoagulant: { avoid: ['Pain relievers, sudden changes in green vegetables', 'ব্যথার ওষুধ, শাকসবজি হঠাৎ বাড়ানো বা কমানো'] },
  quinolone: { eat: ['Plenty of water', 'প্রচুর পানি'], avoid: ['Milk, iron, calcium or antacid within 2 hours', '২ ঘণ্টার মধ্যে দুধ, আয়রন, ক্যালসিয়াম, অ্যান্টাসিড'] },
  tetracycline: { eat: ['A full glass of water', 'এক গ্লাস পানি'], avoid: ['Milk within 2 hours, lying down, strong sun', '২ ঘণ্টার মধ্যে দুধ, শুয়ে পড়া, কড়া রোদ'] },
  iron: { eat: ['Lemon or orange', 'লেবু বা কমলা'], avoid: ['Tea, coffee or milk within 2 hours', '২ ঘণ্টার মধ্যে চা, কফি, দুধ'] },
  calcium: { avoid: ['Iron tablets at the same time', 'একই সময়ে আয়রন'] },
  thyroid: { eat: ['Water only', 'শুধু পানি'], avoid: ['Food for 30 minutes, calcium or iron for 4 hours', '৩০ মিনিট খাবার, ৪ ঘণ্টা ক্যালসিয়াম বা আয়রন'] },
  biguanide: { eat: ['With a meal', 'খাবারের সাথে'], avoid: ['Alcohol', 'অ্যালকোহল'] },
  sulfonylurea: { eat: ['A meal right after', 'খাওয়ার ঠিক আগে'], avoid: ['Skipping meals', 'খাবার বাদ দেওয়া'] },
  insulin: { eat: ['A meal within 30 minutes', '৩০ মিনিটের মধ্যে খাবার'], avoid: ['Skipping meals', 'খাবার বাদ দেওয়া'] },
  nitroimidazole: { avoid: ['Alcohol until 3 days after', 'শেষ হওয়ার ৩ দিন পর পর্যন্ত অ্যালকোহল'] },
  statin: { avoid: ['Grapefruit', 'জাম্বুরা জাতীয় ফল'] },
  ccb: { avoid: ['Grapefruit', 'জাম্বুরা জাতীয় ফল'] },
  ace: { avoid: ['Salt substitutes', 'পটাশিয়ামযুক্ত লবণ'] },
  arb: { avoid: ['Salt substitutes', 'পটাশিয়ামযুক্ত লবণ'] },
  ksparing: { avoid: ['Salt substitutes, extra bananas and coconut water', 'পটাশিয়ামযুক্ত লবণ, বেশি কলা ও ডাবের পানি'] },
  antihistamine: { avoid: ['Driving if you feel sleepy', 'ঘুম পেলে গাড়ি চালানো'] },
  opioid: { avoid: ['Alcohol, driving', 'অ্যালকোহল, গাড়ি চালানো'] },
  benzodiazepine: { avoid: ['Alcohol, driving, stopping suddenly', 'অ্যালকোহল, গাড়ি চালানো, হঠাৎ বন্ধ করা'] },
  uricacid: { eat: ['Plenty of water', 'প্রচুর পানি'], avoid: ['Red meat, organ meat', 'লাল মাংস, কলিজা'] },
};
