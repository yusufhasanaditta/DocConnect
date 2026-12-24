import type { Pair } from './careData.ts';

/** The everyday medicines, with a usual dose to start from. Brand, maker and
 *  price are real, taken from the open lists in data/medicines on the date shown
 *  (docs/FREE_STACK.md). All other medicines come from public/data/medicines.json. */
export type DrugClass =
  | 'penicillin' | 'cephalosporin' | 'macrolide' | 'quinolone' | 'sulfa' | 'nitroimidazole' | 'nsaid' | 'paracetamol' | 'ppi' | 'antacid' | 'statin'
  | 'ace' | 'arb' | 'ccb' | 'beta' | 'loop' | 'ksparing' | 'biguanide' | 'sulfonylurea' | 'dpp4' | 'antiplatelet' | 'anticoagulant' | 'nitrate'
  | 'antihistamine' | 'leukotriene' | 'inhaler' | 'ssri' | 'opioid' | 'thyroid' | 'iron' | 'calcium' | 'vitamin' | 'steroid' | 'ors' | 'pde5' | 'cardiacglycoside'
  | 'antifungal' | 'antiviral' | 'anthelmintic' | 'antiemetic' | 'antispasmodic' | 'laxative' | 'antidiarrhoeal' | 'h2blocker' | 'alphablocker' | 'thiazide' | 'sglt2' | 'insulin' | 'antiepileptic' | 'tca' | 'benzodiazepine' | 'tetracycline' | 'topical' | 'eyedrop' | 'tranexamic' | 'uricacid' | 'mucolytic' | 'other';
export type Form = 'tablet' | 'capsule' | 'syrup' | 'inhaler' | 'sachet' | 'drops' | 'cream' | 'injection' | 'suppository' | 'other';
export interface Drug {
  id: string; generic: string; brand: string; strength: string; form: Form; cls: DrugClass; price: number;
  /** All zeros on a medicine from the big list: the app never guesses a dose. */
  dose: [number, number, number]; days: number; food: 'before' | 'after' | 'any';
  maker?: string; use?: string; formName?: string; pack?: string; source?: string; sourceDate?: string; priceDate?: string;
  /** Every class in it: a combination has more than one. */
  classes?: DrugClass[];
}

/** `made` is brand, maker and the date of the price. */
const d = (id: string, generic: string, made: string, strength: string, form: Form, cls: DrugClass, price: number, dose: [number, number, number], days: number, food: Drug['food'] = 'after'): Drug => {
  const [brand, maker, priceDate] = made.split('|');
  return { id, generic, brand, maker, priceDate, sourceDate: priceDate, source: priceDate === '2022' ? 'MedEx dataset' : 'DGDA dataset', strength, form, cls, price, dose, days, food };
};

export const DRUGS: Drug[] = [
  d('para500', 'Paracetamol', 'Napa|Beximco Pharmaceuticals Ltd.|2025-12', '500 mg', 'tablet', 'paracetamol', 0.8, [1, 1, 1], 5),
  d('parasyr', 'Paracetamol', 'Napa|Beximco Pharmaceuticals Ltd.|2022', '120 mg/5 ml', 'syrup', 'paracetamol', 35, [1, 1, 1], 5),
  d('ibu400', 'Ibuprofen', 'Flamex|Advanced Chemical Industries Limited|2025-12', '400 mg', 'tablet', 'nsaid', 1.43, [1, 0, 1], 5),
  d('napro500', 'Naproxen', 'Naprox|Eskayef Pharmaceuticals Ltd.|2025-12', '500 mg', 'tablet', 'nsaid', 11, [1, 0, 1], 7),
  d('amox500', 'Amoxicillin', 'Moxacil|Square Pharmaceuticals Ltd.|2025-12', '500 mg', 'capsule', 'penicillin', 6.79, [1, 1, 1], 7),
  d('coamox', 'Amoxicillin and clavulanate', 'Moxaclav|Square Pharmaceuticals PLC|2025-12', '625 mg', 'tablet', 'penicillin', 25.08, [1, 0, 1], 7),
  d('cefix200', 'Cefixime', 'Cef-3|Square Pharmaceuticals Ltd.|2025-12', '200 mg', 'capsule', 'cephalosporin', 45, [1, 0, 1], 7),
  d('cefur500', 'Cefuroxime', 'Kilmax|Eskayef Pharmaceuticals Ltd.|2025-12', '500 mg', 'tablet', 'cephalosporin', 45, [1, 0, 1], 7),
  d('azi500', 'Azithromycin', 'Zimax|Square Pharmaceuticals Ltd.|2025-12', '500 mg', 'tablet', 'macrolide', 40, [1, 0, 0], 3),
  d('clari500', 'Clarithromycin', 'Klabex|Opsonin Pharma Ltd.|2025-12', '500 mg', 'tablet', 'macrolide', 40.27, [1, 0, 1], 7),
  d('cipro500', 'Ciprofloxacin', 'Ciprocin|Square Pharmaceuticals Ltd.|2025-12', '500 mg', 'tablet', 'quinolone', 15.05, [1, 0, 1], 7),
  d('metro400', 'Metronidazole', 'Amodis|Square Pharmaceuticals Ltd.|2025-12', '400 mg', 'tablet', 'nitroimidazole', 1.58, [1, 1, 1], 7),
  d('cotri', 'Co-trimoxazole', 'Cotrim|Square Pharmaceuticals PLC|2025-12', '960 mg', 'tablet', 'sulfa', 2.66, [1, 0, 1], 5),
  d('ome20', 'Omeprazole', 'Seclo|Square Pharmaceuticals Ltd.|2025-12', '20 mg', 'capsule', 'ppi', 5.02, [1, 0, 1], 14, 'before'),
  d('eso20', 'Esomeprazole', 'Maxpro|Renata Limited|2025-12', '20 mg', 'tablet', 'ppi', 7, [1, 0, 1], 14, 'before'),
  d('antacid', 'Aluminium and magnesium hydroxide', 'Entacyd|Square Pharmaceuticals Ltd.|2025-12', '200 ml', 'syrup', 'antacid', 55.16, [2, 2, 2], 7),
  d('metf500', 'Metformin', 'Comet|Square Pharmaceuticals Ltd.|2025-12', '500 mg', 'tablet', 'biguanide', 4.02, [1, 0, 1], 30),
  d('gli80', 'Gliclazide', 'Comprid|Square Lifesciences Limited|2025-12', '80 mg', 'tablet', 'sulfonylurea', 8, [1, 0, 1], 30, 'before'),
  d('lina5', 'Linagliptin', 'Ligazid|Eskayef Pharmaceuticals Ltd.|2022', '5 mg', 'tablet', 'dpp4', 18, [1, 0, 0], 30, 'any'),
  d('amlo5', 'Amlodipine', 'Amdocal|Beximco Pharmaceuticals Ltd.|2025-12', '5 mg', 'tablet', 'ccb', 5, [0, 0, 1], 30, 'any'),
  d('losa50', 'Losartan', 'Osartil|Incepta Pharmaceuticals Ltd.|2025-12', '50 mg', 'tablet', 'arb', 8, [1, 0, 0], 30, 'any'),
  d('rami5', 'Ramipril', 'Ripril|Square Pharmaceuticals PLC|2025-12', '5 mg', 'capsule', 'ace', 8.06, [0, 0, 1], 30, 'any'),
  d('biso25', 'Bisoprolol', 'Bisocor|Square Pharmaceuticals Ltd.|2025-12', '2.5 mg', 'tablet', 'beta', 7, [1, 0, 0], 30, 'any'),
  d('furo40', 'Furosemide', 'Lasix|Synovia pharma plc|2025-12', '40 mg', 'tablet', 'loop', 0.64, [1, 0, 0], 14, 'any'),
  d('spiro25', 'Spironolactone', 'Inospiron|Incepta Pharmaceuticals Ltd.|2025-12', '25 mg', 'tablet', 'ksparing', 5, [1, 0, 0], 30),
  d('ator20', 'Atorvastatin', 'Lipicon|Eskayef Pharmaceuticals Ltd.|2025-12', '20 mg', 'tablet', 'statin', 18, [0, 0, 1], 30, 'any'),
  d('asp75', 'Aspirin', 'Carva|Square Pharmaceuticals Ltd.|2025-12', '75 mg', 'tablet', 'antiplatelet', 0.63, [0, 1, 0], 30),
  d('clop75', 'Clopidogrel', 'Anclog|Square Pharmaceuticals Ltd.|2025-12', '75 mg', 'tablet', 'antiplatelet', 12.03, [0, 1, 0], 30),
  d('warf5', 'Warfarin', 'Warin|Incepta Pharmaceuticals Ltd.|2025-12', '5 mg', 'tablet', 'anticoagulant', 3, [0, 0, 1], 30, 'any'),
  d('gtn', 'Glyceryl trinitrate', 'Nitrocard Spray|Aristopharma Limited|2025-12', '400 mcg', 'inhaler', 'nitrate', 250, [0, 0, 0], 30, 'any'),
  d('dig', 'Digoxin', 'Agoxin|Aristopharma Ltd.|2022', '0.25 mg', 'tablet', 'cardiacglycoside', 1.09, [1, 0, 0], 30, 'any'),
  d('ceti10', 'Cetirizine', 'Alatrol|Square Lifesciences Limited|2025-12', '10 mg', 'tablet', 'antihistamine', 3.01, [0, 0, 1], 7, 'any'),
  d('fexo120', 'Fexofenadine', 'Fexo|Square Pharmaceuticals Ltd.|2025-12', '120 mg', 'tablet', 'antihistamine', 9, [0, 0, 1], 10, 'any'),
  d('monte10', 'Montelukast', 'Montene|Square Pharmaceuticals Ltd.|2025-12', '10 mg', 'tablet', 'leukotriene', 16, [0, 0, 1], 30, 'any'),
  d('salb', 'Salbutamol', 'Azmasol HFA|Beximco Pharmaceuticals Ltd.|2025-12', '100 mcg', 'inhaler', 'inhaler', 230, [2, 0, 2], 30, 'any'),
  d('pred20', 'Prednisolone', 'Cortan|Incepta Pharmaceuticals Ltd.|2025-12', '20 mg', 'tablet', 'steroid', 6.27, [1, 0, 0], 5),
  d('sert50', 'Sertraline', 'Bextralin|Beximco Pharmaceuticals Ltd.|2025-12', '50 mg', 'tablet', 'ssri', 5, [1, 0, 0], 30),
  d('tram50', 'Tramadol', 'Anadol|Square Pharmaceuticals Ltd.|2025-12', '50 mg', 'capsule', 'opioid', 8.07, [1, 0, 1], 5),
  d('levo50', 'Levothyroxine', 'Thyrin|Square Pharmaceuticals Ltd.|2025-12', '50 mcg', 'tablet', 'thyroid', 2.25, [1, 0, 0], 30, 'before'),
  d('iron', 'Ferrous sulphate and folic acid', 'F + F|Zenith Pharmaceuticals Ltd.|2025-12', '150 mg + 0.5 mg', 'capsule', 'iron', 2.8, [0, 1, 0], 30),
  d('calc', 'Calcium and vitamin D3', 'Calbo-D|Square Formulations Ltd.|2025-12', '500 mg', 'tablet', 'calcium', 5.02, [0, 0, 1], 30),
  d('vitb', 'Vitamin B complex', 'Aristovit B|Beximco Pharmaceuticals Ltd.|2022', '', 'tablet', 'vitamin', 0.61, [1, 0, 1], 30),
  d('ors', 'Oral rehydration salts', 'ORSaline N|SMC Enterprise Limited|2025-12', '10.25 g', 'sachet', 'ors', 5, [1, 1, 1], 3, 'any'),
  d('sild50', 'Sildenafil', 'Vigorex|Square Pharmaceuticals Ltd.|2025-12', '50 mg', 'tablet', 'pde5', 30.1, [0, 0, 1], 4, 'any'),
  d('para665', 'Paracetamol', 'Napa Extend|Beximco Pharmaceuticals Ltd.|2025-12', '665 mg', 'tablet', 'paracetamol', 1.51, [1, 1, 1], 5),
  d('diclo50', 'Diclofenac', 'Clofenac|Square Pharmaceuticals Ltd.|2025-12', '50 mg', 'tablet', 'nsaid', 2, [1, 0, 1], 5),
  d('keto10', 'Ketorolac', 'Rolac|Renata Limited|2025-12', '10 mg', 'tablet', 'nsaid', 12, [1, 0, 1], 3),
  d('amoxsyr', 'Amoxicillin', 'Moxacil|Square Pharmaceuticals Ltd.|2025-12', '125 mg/5 ml', 'syrup', 'penicillin', 47.61, [1, 1, 1], 7),
  d('fluclox500', 'Flucloxacillin', 'Phylopen DS|Square Pharmaceuticals Ltd.|2025-12', '500 mg', 'capsule', 'penicillin', 10.57, [1, 1, 1], 7, 'before'),
  d('cephra500', 'Cephradine', 'Intracef|Beximco Pharmaceuticals Ltd.|2025-12', '500 mg', 'capsule', 'cephalosporin', 12.5, [1, 1, 1], 7),
  d('cefixsyr', 'Cefixime', 'Orcef|Renata Limited|2025-12', '100 mg/5 ml', 'syrup', 'cephalosporin', 175, [1, 0, 1], 7),
  d('azisyr', 'Azithromycin', 'Zimax|Square Pharmaceuticals Ltd.|2022', '200 mg/5 ml', 'syrup', 'macrolide', 95, [1, 0, 0], 3),
  d('levoflox', 'Levofloxacin', 'Trevox|Square Pharmaceuticals Ltd.|2025-12', '500 mg', 'tablet', 'quinolone', 15.1, [1, 0, 0], 7),
  d('doxy100', 'Doxycycline', 'Doxacil|Square Pharmaceuticals Ltd.|2025-12', '100 mg', 'capsule', 'tetracycline', 2, [1, 0, 1], 7),
  d('fluco150', 'Fluconazole', 'Flucoder|Eskayef Pharmaceuticals Ltd.|2025-12', '150 mg', 'capsule', 'antifungal', 22, [1, 0, 0], 1, 'any'),
  d('acic400', 'Aciclovir', 'Virux|Square Pharmaceuticals Ltd.|2025-12', '400 mg', 'tablet', 'antiviral', 22.24, [1, 1, 1], 7, 'any'),
  d('alben400', 'Albendazole', 'Almex|Square Pharmaceuticals Ltd.|2025-12', '400 mg', 'tablet', 'anthelmintic', 5.02, [0, 0, 1], 1),
  d('famo20', 'Famotidine', 'Famotack|Square Pharmaceuticals Ltd.|2025-12', '20 mg', 'tablet', 'h2blocker', 2, [1, 0, 1], 14, 'any'),
  d('panto40', 'Pantoprazole', 'Trupan|Square Pharmaceuticals Ltd.|2025-12', '40 mg', 'tablet', 'ppi', 10, [1, 0, 0], 14, 'before'),
  d('ondan8', 'Ondansetron', 'Emistat|Healthcare Pharmaceuticals Ltd.|2022', '8 mg', 'tablet', 'antiemetic', 11, [1, 0, 1], 3, 'before'),
  d('domp10', 'Domperidone', 'Motigut|Square Lifesciences Limited|2025-12', '10 mg', 'tablet', 'antiemetic', 3.5, [1, 1, 1], 5, 'before'),
  d('tiem50', 'Tiemonium', 'Algin|Renata Limited|2025-12', '50 mg', 'tablet', 'antispasmodic', 8, [1, 1, 1], 3),
  d('hyos10', 'Hyoscine butylbromide', 'Spanil|Beximco Pharmaceuticals Ltd.|2025-12', '10 mg', 'tablet', 'antispasmodic', 3.45, [1, 1, 1], 3, 'any'),
  d('lactu', 'Lactulose', 'Avolac|Aristopharma Ltd.|2022', '3.35 g/5 ml', 'syrup', 'laxative', 140, [0, 0, 3], 7, 'any'),
  d('zinc20', 'Zinc sulphate', 'Xinc|Eskayef Pharmaceuticals Ltd.|2025-12', '20 mg', 'tablet', 'vitamin', 3.5, [1, 0, 0], 10),
  d('zincsyr', 'Zinc sulphate', 'Pep|Orion Pharma Ltd.|2022', '4.05 mg/5 ml', 'syrup', 'vitamin', 36, [2, 0, 2], 10),
  d('hctz', 'Hydrochlorothiazide', 'Acuren|Incepta Pharmaceuticals Ltd.|2025-12', '25 mg', 'tablet', 'thiazide', 0.7, [1, 0, 0], 30, 'any'),
  d('telmi40', 'Telmisartan', 'Telmilok|Square Pharmaceuticals Ltd.|2025-12', '40 mg', 'tablet', 'arb', 12.5, [1, 0, 0], 30, 'any'),
  d('olme20', 'Olmesartan', 'Olmesan|Beximco Pharmaceuticals Ltd.|2025-12', '20 mg', 'tablet', 'arb', 10, [1, 0, 0], 30, 'any'),
  d('ateno50', 'Atenolol', 'Tenoloc|ACME Laboratories Ltd.|2022', '50 mg', 'tablet', 'beta', 0.77, [1, 0, 0], 30, 'any'),
  d('propra10', 'Propranolol', 'Indever|Advanced Chemical Industries Limited|2025-12', '10 mg', 'tablet', 'beta', 0.51, [1, 0, 1], 30, 'any'),
  d('rosu10', 'Rosuvastatin', 'Rocovas|Incepta Pharmaceuticals Ltd.|2025-12', '10 mg', 'tablet', 'statin', 20, [0, 0, 1], 30, 'any'),
  d('empa10', 'Empagliflozin', 'Emjard|Square Pharmaceuticals Ltd.|2025-12', '10 mg', 'tablet', 'sglt2', 25, [1, 0, 0], 30, 'any'),
  d('sita50', 'Sitagliptin', 'Siglita|Square Pharmaceuticals Ltd.|2025-12', '50 mg', 'tablet', 'dpp4', 18.05, [1, 0, 1], 30, 'any'),
  d('insmix', 'Insulin 30/70', 'Maxulin 30/70|Incepta Pharmaceuticals Ltd.|2025-12', '100 IU/ml', 'injection', 'insulin', 415, [10, 0, 8], 30, 'before'),
  d('tams04', 'Tamsulosin', 'Uromax|Unimed Unihealth Pharmaceuticals Ltd.|2025-12', '0.4 mg', 'capsule', 'alphablocker', 10, [0, 0, 1], 30),
  d('febu40', 'Febuxostat', 'Febus|Advanced Chemical Industries Limited|2025-12', '40 mg', 'tablet', 'uricacid', 12.04, [1, 0, 0], 30, 'any'),
  d('levet500', 'Levetiracetam', 'Iracet|Square Pharmaceuticals Ltd.|2025-12', '500 mg', 'tablet', 'antiepileptic', 30, [1, 0, 1], 30, 'any'),
  d('preg75', 'Pregabalin', 'Nervalin|Beximco Pharmaceuticals Ltd.|2025-12', '75 mg', 'capsule', 'antiepileptic', 16, [0, 0, 1], 14, 'any'),
  d('ami10', 'Amitriptyline', 'Tryptin|Square Pharmaceuticals Ltd.|2025-12', '10 mg', 'tablet', 'tca', 0.85, [0, 0, 1], 30, 'any'),
  d('clon05', 'Clonazepam', 'Denixil|Renata Limited|2022', '0.5 mg', 'tablet', 'benzodiazepine', 6, [0, 0, 1], 7, 'any'),
  d('esci10', 'Escitalopram', 'Oxapro|Square Pharmaceuticals Ltd.|2025-12', '10 mg', 'tablet', 'ssri', 10.03, [1, 0, 0], 30, 'any'),
  d('txa500', 'Tranexamic acid', 'Frabex|Square Pharmaceuticals Ltd.|2025-12', '500 mg', 'capsule', 'tranexamic', 20, [1, 1, 1], 4, 'any'),
  d('ambro', 'Ambroxol', 'Ambrox|Square Pharmaceuticals Ltd.|2025-12', '15 mg/5 ml', 'syrup', 'mucolytic', 50, [2, 2, 2], 5),
  d('deslo5', 'Desloratadine', 'Deslorin|Advanced Chemical Industries Limited|2025-12', '5 mg', 'tablet', 'antihistamine', 2.51, [0, 0, 1], 10, 'any'),
  d('chlor4', 'Chlorpheniramine', 'Histacin|Jayson Pharmaceuticals Ltd.|2025-12', '4 mg', 'tablet', 'antihistamine', 0.29, [0, 0, 1], 5, 'any'),
  d('budefo', 'Budesonide and formoterol', 'Symbion|Beximco Pharmaceuticals Ltd.|2025-12', '160/4.5 mcg', 'inhaler', 'inhaler', 980, [2, 0, 2], 30, 'any'),
  d('d3', 'Vitamin D3', 'D-Rise|Beximco Pharmaceuticals Ltd.|2025-12', '40,000 IU', 'capsule', 'vitamin', 35, [1, 0, 0], 1),
  d('folic5', 'Folic acid', 'Folcid|Pharmik Laboratories Ltd.|2022', '5 mg', 'tablet', 'vitamin', 0.27, [1, 0, 0], 30, 'any'),
  d('moxieye', 'Moxifloxacin eye drops', 'Visomox|Eskayef Pharmaceuticals Ltd.|2025-12', '0.5%', 'drops', 'eyedrop', 100, [1, 1, 1], 7, 'any'),
  d('tears', 'Carboxymethylcellulose eye drops', 'Refresh Tears|Allergan|2022', '0.5%', 'drops', 'eyedrop', 300, [1, 1, 1], 30, 'any'),
  d('clotri', 'Clotrimazole', 'Afun|Square Pharmaceuticals Ltd.|2022', '1%', 'cream', 'topical', 35.11, [1, 0, 1], 14, 'any'),
  d('fusidic', 'Fusidic acid', 'Facid|Eskayef Pharmaceuticals Ltd.|2025-12', '2%', 'cream', 'topical', 90, [1, 0, 1], 7, 'any'),
  d('perme', 'Permethrin', 'Elimate|Incepta Pharmaceuticals Ltd.|2022', '5%', 'cream', 'topical', 40, [0, 0, 1], 1, 'any'),
  d('beta', 'Betamethasone', 'Betnova|NIPRO JMI Pharma Ltd.|2022', '0.1%', 'cream', 'topical', 33.6, [1, 0, 1], 7, 'any'),
];
const BY_ID = new Map(DRUGS.map((x) => [x.id, x]));
let listed: (id: string) => Drug | undefined = () => undefined;
/** The server, and a browser that has opened the big list, find the rest here. */
export const setDrugList = (find: typeof listed) => { listed = find; };
/** Medicines that came with somebody's records, or that an admin approved, so
 *  they show without the big list. An approved correction replaces the old one. */
export const registerDrugs = (list: (Drug | undefined)[], replace = false) => { for (const x of list) if (x && (replace || !BY_ID.has(x.id))) BY_ID.set(x.id, x); };
export const drugOf = (id: string) => BY_ID.get(id) ?? listed(id);

const NAMED: [RegExp, DrugClass][] = [
  [/insulin/, 'insulin'], [/cillin/, 'penicillin'], [/^cef|^ceph/, 'cephalosporin'], [/thromycin/, 'macrolide'], [/floxacin/, 'quinolone'], [/sul(f|ph)a|trimoxazole/, 'sulfa'],
  [/(metro|ti|sec|or)nidazole/, 'nitroimidazole'], [/cycline$/, 'tetracycline'], [/conazole|terbinafine|nystatin|griseofulvin/, 'antifungal'], [/vir$/, 'antiviral'], [/bendazole|ivermectin|levamisole|pyrantel/, 'anthelmintic'],
  [/paracetamol|acetaminophen/, 'paracetamol'], [/ibuprofen|naproxen|diclofenac|ketorolac|aceclofenac|indomet|meloxicam|coxib|ketoprofen|piroxicam|mefenamic|flurbiprofen|etodolac/, 'nsaid'],
  [/tramadol|morphine|pethidine|fentanyl|tapentadol|codeine|oxycodone|nalbuphine/, 'opioid'], [/(ome|panto|rabe|lanso)prazole/, 'ppi'], [/tidine$/, 'h2blocker'], [/hydroxide|magaldrate|alginate/, 'antacid'],
  [/setron|domperidone|metoclopramide|prochlorperazine/, 'antiemetic'], [/hyoscine|tiemonium|drotaverine|mebeverine|dicyclo/, 'antispasmodic'], [/lactulose|bisacodyl|picosulfate|macrogol/, 'laxative'], [/loperamide|racecadotril/, 'antidiarrhoeal'],
  [/pril$/, 'ace'], [/sartan/, 'arb'], [/dipine$|diltiazem|verapamil/, 'ccb'], [/olol$|carvedilol/, 'beta'], [/furosemide|frusemide|torasemide|torsemide|bumetanide/, 'loop'], [/spironolactone|eplerenone|amiloride|triamterene/, 'ksparing'], [/thiazide|indapamide|chlorthalidone/, 'thiazide'],
  [/(ator|rosu|simva|prava|fluva|pitava|lova)statin/, 'statin'], [/aspirin|acetylsalicylic|clopidogrel|ticagrelor|prasugrel|cilostazol/, 'antiplatelet'], [/warfarin|xaban|dabigatran|heparin|enoxaparin/, 'anticoagulant'], [/trinitrate|isosorbide|nitroglycerin/, 'nitrate'], [/digoxin/, 'cardiacglycoside'],
  [/metformin/, 'biguanide'], [/^gli(claz|mep|ben|piz)/, 'sulfonylurea'], [/gliptin$/, 'dpp4'], [/gliflozin$/, 'sglt2'], [/thyroxine/, 'thyroid'], [/afil$/, 'pde5'], [/[lz]osin$|dosin$/, 'alphablocker'], [/febuxostat|allopurinol|colchicine/, 'uricacid'],
  [/cetirizine|loratadine|fexofenadine|chlorphen|rupatadine|bilastine|ebastine|ketotifen|hydroxyzine|promethazine/, 'antihistamine'], [/lukast$/, 'leukotriene'], [/salbutamol|salmeterol|tropium|formoterol/, 'inhaler'], [/bromhexine|ambroxol|acetylcysteine|guaiphenesin|guaifenesin|carbocisteine/, 'mucolytic'],
  [/predniso|dexamethasone|betamethasone|hydrocortisone|deflazacort|triamcinolone|mometasone|fluticasone|budesonide|beclomet|clobetasol|fluocinolone/, 'steroid'], [/sertraline|fluoxetine|paroxetine|fluvoxamine|citalopram/, 'ssri'], [/triptyline|imipramine|clomipramine/, 'tca'], [/zepam$|zolam$|clobazam/, 'benzodiazepine'],
  [/gabalin|gabapentin|racetam|valpro|carbamazepine|carbazepine|phenytoin|lamotrigine|topiramate|phenobarb/, 'antiepileptic'], [/tranexamic/, 'tranexamic'], [/ferrous|\biron\b|ferric/, 'iron'], [/calcium/, 'calcium'], [/vitamin|zinc|folic|cobalamin|calciferol|retinol/, 'vitamin'], [/rehydration/, 'ors'],
];
const SALT = / (sodium|hydrochloride|hcl|potassium|bes[iy]late|maleate|succinate|tartrate|trihydrate|calcium|magnesium|(bi)?sul(f|ph)ate|monohydrate|dihydrate|acetate|fumarate|mes[iy]late)$/;
const partsOf = (generic: string) => generic.toLowerCase().replace(/\(.*?\)/g, '').split(/\+|&| and /).map((x) => x.trim().replace(SALT, ''));
/** Read from the generic name, each part of a mixture by itself. Allergy and
 *  interaction checks stand on this, so an unknown name stays unknown. */
export const classesFor = (generic: string): DrugClass[] => [...new Set(partsOf(generic).flatMap((x) => NAMED.find(([rx]) => rx.test(x))?.[1] ?? []))];
const classesOf = (x: Drug) => x.classes ?? [x.cls];
/** On the skin or in the eye it does not meet the other medicines, though an allergy still counts. */
const inBlood = (x: Drug) => (x.cls === 'topical' || x.cls === 'eyedrop' ? [x.cls] : classesOf(x));
export const drugName = (x: Drug) => `${x.brand} ${x.strength}`.trim();

export const findDrugs = (query: string, limit = 8) => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const rank = (x: Drug) => (x.brand.toLowerCase().startsWith(q) || x.generic.toLowerCase().startsWith(q) ? 0 : 1);
  return DRUGS.filter((x) => `${x.brand} ${x.generic} ${x.strength}`.toLowerCase().includes(q)).sort((a, b) => rank(a) - rank(b)).slice(0, limit);
};

export const FORM_UNIT: Record<Form, Pair> = {
  tablet: ['tablet', 'ট্যাবলেট'], capsule: ['capsule', 'ক্যাপসুল'], syrup: ['spoon', 'চামচ'], inhaler: ['puff', 'পাফ'], sachet: ['sachet', 'প্যাকেট'],
  drops: ['drop', 'ফোঁটা'], cream: ['thin layer', 'পাতলা প্রলেপ'], injection: ['unit', 'ইউনিট'], suppository: ['suppository', 'সাপোজিটরি'], other: ['dose', 'ডোজ'],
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
/** Pairs any formulary lists. `#id` names one generic, otherwise a whole class. */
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
  { a: 'insulin', b: 'sulfonylurea', level: 'care', why: ['Low blood sugar', 'রক্তে শর্করা কমে যেতে পারে'] },
  { a: 'insulin', b: 'beta', level: 'care', why: ['Hides the signs of low blood sugar', 'শর্করা কমার লক্ষণ ঢেকে রাখে'] },
  { a: 'opioid', b: 'benzodiazepine', level: 'stop', why: ['Breathing can slow dangerously', 'শ্বাস বিপজ্জনকভাবে ধীর হতে পারে'] },
  { a: 'opioid', b: 'antiepileptic', level: 'care', why: ['Drowsiness and slow breathing', 'ঝিমুনি ও শ্বাস ধীর হতে পারে'] },
  { a: 'ssri', b: 'tca', level: 'care', why: ['Serotonin syndrome, raises the tricyclic level', 'সেরোটোনিন সিনড্রোম, ট্রাইসাইক্লিকের মাত্রা বাড়ে'] },
  { a: 'tetracycline', b: 'iron', level: 'care', why: ['Blocks absorption, keep 2 hours apart', 'শোষণে বাধা, ২ ঘণ্টা ব্যবধান রাখুন'] },
  { a: 'tetracycline', b: 'calcium', level: 'care', why: ['Blocks absorption, keep 2 hours apart', 'শোষণে বাধা, ২ ঘণ্টা ব্যবধান রাখুন'] },
  { a: 'tetracycline', b: 'antacid', level: 'care', why: ['Blocks absorption, keep 2 hours apart', 'শোষণে বাধা, ২ ঘণ্টা ব্যবধান রাখুন'] },
  { a: '#domp10', b: 'macrolide', level: 'stop', why: ['Heart rhythm problem', 'হৃদস্পন্দনের সমস্যা'] },
  { a: '#domp10', b: 'antifungal', level: 'stop', why: ['Heart rhythm problem', 'হৃদস্পন্দনের সমস্যা'] },
  { a: 'quinolone', b: 'antiemetic', level: 'care', why: ['Both can affect heart rhythm', 'দুটিই হৃদস্পন্দনে প্রভাব ফেলে'] },
  { a: 'anticoagulant', b: 'antifungal', level: 'stop', why: ['Raises INR, bleeding', 'আইএনআর বেড়ে রক্তক্ষরণ'] },
  { a: 'statin', b: 'antifungal', level: 'care', why: ['Muscle damage is more likely', 'পেশির ক্ষতির সম্ভাবনা বাড়ে'] },
  { a: 'thiazide', b: 'cardiacglycoside', level: 'care', why: ['Low potassium makes digoxin toxic', 'পটাশিয়াম কমে ডিগক্সিন বিষক্রিয়া'] },
];

export interface RxWarning { level: 'stop' | 'care'; drugs: string[]; why: Pair }
const sits = (side: Side, x: Drug) => (side.startsWith('#') ? partsOf(x.generic).includes(BY_ID.get(side.slice(1))!.generic.toLowerCase()) : inBlood(x).includes(side as DrugClass));

const ONE_ONLY: DrugClass[] = ['nsaid', 'ppi', 'statin', 'antihistamine', 'macrolide', 'penicillin', 'cephalosporin', 'quinolone', 'arb', 'beta', 'dpp4', 'ssri'];
const SUPPLEMENT: DrugClass[] = ['vitamin', 'calcium', 'iron'];

/** Known pairs, allergies and doubled-up medicines in one prescription. */
export const checkRx = (ids: string[], allergies: string[]): RxWarning[] => {
  const list = [...new Set(ids)].map(drugOf).filter((x): x is Drug => Boolean(x));
  const out: RxWarning[] = [];
  for (const x of list) for (const key of allergies) {
    const allergy = ALLERGIES[key];
    if (allergy?.classes.some((c) => classesOf(x).includes(c))) out.push({ level: 'stop', drugs: [x.brand], why: [`Patient is allergic: ${allergy.name[0]}`, `রোগীর অ্যালার্জি: ${allergy.name[1]}`] });
    // Shared ring structure: a small but real risk of a cross reaction.
    if (key === 'penicillin' && classesOf(x).includes('cephalosporin')) out.push({ level: 'care', drugs: [x.brand], why: ['Penicillin allergy: a cross reaction is possible', 'পেনিসিলিনে অ্যালার্জি: ক্রস রিঅ্যাকশন হতে পারে'] });
  }
  list.forEach((x, i) => list.slice(i + 1).forEach((y) => {
    const shared = partsOf(x.generic).filter((g) => partsOf(y.generic).includes(g));
    if (shared.length) out.push({ level: x.generic !== y.generic && shared.every((g) => SUPPLEMENT.includes(classesFor(g)[0])) ? 'care' : 'stop', drugs: [x.brand, y.brand], why: ['Same medicine twice', 'একই ওষুধ দুইবার'] });
    else if (inBlood(x).some((c) => ONE_ONLY.includes(c) && inBlood(y).includes(c))) out.push({ level: 'care', drugs: [x.brand, y.brand], why: ['Two medicines of the same kind', 'একই ধরনের দুটি ওষুধ'] });
    for (const r of INTERACTIONS) if ((sits(r.a, x) && sits(r.b, y)) || (sits(r.a, y) && sits(r.b, x))) out.push({ level: r.level, drugs: [x.brand, y.brand], why: r.why });
  }));
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'stop' ? -1 : 1));
};

/** Shelves a doctor or pharmacist can narrow the list to. */
export const DRUG_GROUPS: { id: string; name: Pair; classes: DrugClass[] }[] = [
  { id: 'antibiotic', name: ['Antibiotic', 'অ্যান্টিবায়োটিক'], classes: ['penicillin', 'cephalosporin', 'macrolide', 'quinolone', 'sulfa', 'nitroimidazole', 'tetracycline'] },
  { id: 'pain', name: ['Pain and fever', 'ব্যথা ও জ্বর'], classes: ['paracetamol', 'nsaid', 'opioid'] },
  { id: 'stomach', name: ['Stomach', 'পেট'], classes: ['ppi', 'antacid', 'h2blocker', 'antiemetic', 'antispasmodic', 'laxative', 'antidiarrhoeal', 'ors', 'anthelmintic'] },
  { id: 'heart', name: ['Heart and pressure', 'হার্ট ও প্রেসার'], classes: ['ace', 'arb', 'ccb', 'beta', 'loop', 'ksparing', 'thiazide', 'statin', 'antiplatelet', 'anticoagulant', 'nitrate', 'cardiacglycoside'] },
  { id: 'sugar', name: ['Diabetes, thyroid', 'ডায়াবেটিস, থাইরয়েড'], classes: ['biguanide', 'sulfonylurea', 'dpp4', 'sglt2', 'insulin', 'thyroid'] },
  { id: 'chest', name: ['Allergy and chest', 'অ্যালার্জি ও বুক'], classes: ['antihistamine', 'leukotriene', 'inhaler', 'mucolytic', 'steroid'] },
  { id: 'mind', name: ['Nerves and sleep', 'স্নায়ু ও ঘুম'], classes: ['ssri', 'tca', 'benzodiazepine', 'antiepileptic'] },
  { id: 'vitamin', name: ['Vitamins, iron', 'ভিটামিন, আয়রন'], classes: ['iron', 'calcium', 'vitamin'] },
  { id: 'skin', name: ['Skin and eye', 'ত্বক ও চোখ'], classes: ['topical', 'eyedrop', 'antifungal', 'antiviral'] },
];
