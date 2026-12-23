/** Demo doctors and hospitals for the care side. Every person, hospital, fee
 *  and bed count here is invented. The server imports this file too, so it
 *  must not import anything that only a bundler can resolve. */

export type Pair = readonly [en: string, bn: string];

export const AREAS = {
  dhanmondi: { name: ['Dhanmondi', 'ধানমন্ডি'], lat: 23.7461, lng: 90.3742 },
  mohammadpur: { name: ['Mohammadpur', 'মোহাম্মদপুর'], lat: 23.7658, lng: 90.3584 },
  mirpur: { name: ['Mirpur', 'মিরপুর'], lat: 23.8069, lng: 90.3687 },
  farmgate: { name: ['Farmgate', 'ফার্মগেট'], lat: 23.758, lng: 90.39 },
  gulshan: { name: ['Gulshan', 'গুলশান'], lat: 23.7925, lng: 90.4148 },
  banani: { name: ['Banani', 'বনানী'], lat: 23.794, lng: 90.4043 },
  badda: { name: ['Badda', 'বাড্ডা'], lat: 23.7805, lng: 90.4267 },
  bashundhara: { name: ['Bashundhara', 'বসুন্ধরা'], lat: 23.8191, lng: 90.4526 },
  uttara: { name: ['Uttara', 'উত্তরা'], lat: 23.8759, lng: 90.3795 },
  motijheel: { name: ['Motijheel', 'মতিঝিল'], lat: 23.733, lng: 90.4172 },
  oldtown: { name: ['Old Dhaka', 'পুরান ঢাকা'], lat: 23.7189, lng: 90.3982 },
} as const satisfies Record<string, { name: Pair; lat: number; lng: number }>;
export type AreaId = keyof typeof AREAS;
export const AREA_IDS = Object.keys(AREAS) as AreaId[];

export const SPECIALTIES = {
  medicine: ['Medicine', 'মেডিসিন'],
  heart: ['Heart', 'হৃদরোগ'],
  child: ['Child health', 'শিশুরোগ'],
  gynae: ['Women’s health', 'স্ত্রীরোগ ও প্রসূতি'],
  skin: ['Skin', 'চর্মরোগ'],
  bone: ['Bones and joints', 'হাড় ও জোড়া'],
  brain: ['Brain and nerves', 'মস্তিষ্ক ও স্নায়ু'],
  gut: ['Stomach and liver', 'পেট ও লিভার'],
  chest: ['Lungs', 'বক্ষব্যাধি'],
  ent: ['Ear, nose, throat', 'নাক কান গলা'],
  eye: ['Eyes', 'চক্ষু'],
  mind: ['Mental health', 'মানসিক স্বাস্থ্য'],
  hormone: ['Diabetes and hormones', 'ডায়াবেটিস ও হরমোন'],
  kidney: ['Kidney and urine', 'কিডনি ও মূত্ররোগ'],
  dental: ['Teeth', 'দন্ত'],
} as const satisfies Record<string, Pair>;
export type SpecialtyId = keyof typeof SPECIALTIES;
export const SPECIALTY_IDS = Object.keys(SPECIALTIES) as SpecialtyId[];

export interface CareHospital {
  id: string;
  name: Pair;
  area: AreaId;
  lat: number;
  lng: number;
  /** Key into the photo map in lib/carePhotos. */
  photo: string;
  founded: number;
  about: Pair;
  departments: SpecialtyId[];
  services: Pair[];
}

const ER: Pair = ['24-hour emergency', '২৪ ঘণ্টা জরুরি বিভাগ'];
const LAB: Pair = ['Lab and X-ray', 'ল্যাব ও এক্স-রে'];
const PHARMACY: Pair = ['Pharmacy', 'ফার্মেসি'];
const OT: Pair = ['Operating theatre', 'অপারেশন থিয়েটার'];
const NICU: Pair = ['Newborn intensive care', 'নবজাতক আইসিইউ'];
const DIALYSIS: Pair = ['Dialysis', 'ডায়ালাইসিস'];
const BLOOD: Pair = ['Blood bank', 'ব্লাড ব্যাংক'];

export const CARE_HOSPITALS: CareHospital[] = [
  {
    id: 'greenlife', name: ['Nodi General Hospital', 'নদী জেনারেল হাসপাতাল'], area: 'dhanmondi', lat: 23.7437, lng: 90.3822, photo: 'exterior', founded: 2004,
    about: ['A general hospital with a busy emergency department and a large medicine unit.', 'ব্যস্ত জরুরি বিভাগ ও বড় মেডিসিন ইউনিটসহ একটি জেনারেল হাসপাতাল।'],
    departments: ['medicine', 'heart', 'child', 'bone', 'kidney'], services: [ER, LAB, PHARMACY, OT, BLOOD],
  },
  {
    id: 'popular', name: ['Shimul Medical College Hospital', 'শিমুল মেডিকেল কলেজ হাসপাতাল'], area: 'farmgate', lat: 23.7529, lng: 90.3868, photo: 'lobby', founded: 1998,
    about: ['A teaching hospital where students and consultants see patients together.', 'শিক্ষণ হাসপাতাল, যেখানে শিক্ষার্থী ও বিশেষজ্ঞরা একসঙ্গে রোগী দেখেন।'],
    departments: ['medicine', 'heart', 'brain', 'hormone', 'gut', 'ent'], services: [ER, LAB, PHARMACY, OT, DIALYSIS, BLOOD],
  },
  {
    id: 'surma', name: ['Surma Heart Centre', 'সুরমা হার্ট সেন্টার'], area: 'mohammadpur', lat: 23.7701, lng: 90.3672, photo: 'surgery', founded: 2011,
    about: ['A heart and chest centre with a cath lab open day and night.', 'দিন-রাত খোলা ক্যাথ ল্যাবসহ হৃদরোগ ও বক্ষব্যাধি কেন্দ্র।'],
    departments: ['heart', 'chest'], services: [ER, LAB, OT, BLOOD],
  },
  {
    id: 'korobi', name: ['Korobi Hospital', 'করবী হাসপাতাল'], area: 'gulshan', lat: 23.7889, lng: 90.4163, photo: 'clinician', founded: 2009,
    about: ['Care for women, newborns and children, with a mother-friendly birthing unit.', 'মাবান্ধব প্রসব ইউনিটসহ নারী, নবজাতক ও শিশুদের হাসপাতাল।'],
    departments: ['gynae', 'child', 'skin', 'mind'], services: [ER, LAB, PHARMACY, NICU],
  },
  {
    id: 'tetulia', name: ['Tetulia Trauma Centre', 'তেঁতুলিয়া ট্রমা সেন্টার'], area: 'mirpur', lat: 23.8042, lng: 90.3627, photo: 'ambulance', founded: 2015,
    about: ['Built for road accidents and broken bones, with surgeons on site all night.', 'সড়ক দুর্ঘটনা ও হাড় ভাঙার চিকিৎসার জন্য, রাতভর সার্জন উপস্থিত।'],
    departments: ['bone', 'brain', 'medicine'], services: [ER, LAB, OT, BLOOD],
  },
  {
    id: 'kashful', name: ['Kashful Hospital', 'কাশফুল হাসপাতাল'], area: 'uttara', lat: 23.8702, lng: 90.3914, photo: 'ward', founded: 2013,
    about: ['A neighbourhood general hospital for Uttara and Tongi.', 'উত্তরা ও টঙ্গীর মানুষের জন্য একটি জেনারেল হাসপাতাল।'],
    departments: ['medicine', 'child', 'eye', 'dental', 'chest'], services: [ER, LAB, PHARMACY, DIALYSIS],
  },
  {
    id: 'buriganga', name: ['Buriganga Community Hospital', 'বুড়িগঙ্গা কমিউনিটি হাসপাতাল'], area: 'oldtown', lat: 23.7146, lng: 90.4049, photo: 'lab', founded: 1989,
    about: ['A low-cost hospital serving the old town for over thirty years.', 'তিন দশকের বেশি সময় ধরে পুরান ঢাকায় স্বল্প খরচে সেবা।'],
    departments: ['medicine', 'gynae', 'gut', 'kidney'], services: [ER, LAB, PHARMACY],
  },
];

export interface CareDoctor {
  id: string;
  name: Pair;
  /** Key into AVATARS. Doctors without a photo show initials. */
  avatar?: string;
  specialty: SpecialtyId;
  title: Pair;
  degrees: string;
  years: number;
  bmdc: string;
  area: AreaId;
  chamber: Pair;
  lat: number;
  lng: number;
  hospitals: string[];
  fee: number;
  /** Video fee; absent when the doctor does not see patients by video. */
  videoFee?: number;
  rating: number;
  ratings: number;
  /** Weekdays the chamber is open, 0 = Sunday. */
  days: number[];
  start: string;
  end: string;
  /** Minutes per patient. */
  step: number;
  languages: Pair;
  about: Pair;
}

const BOTH: Pair = ['Bangla, English', 'বাংলা, ইংরেজি'];
const THREE: Pair = ['Bangla, English, Hindi', 'বাংলা, ইংরেজি, হিন্দি'];

export const CARE_DOCTORS: CareDoctor[] = [
  { id: 'farhana', name: ['Dr. Farhana Islam', 'ডা. ফারহানা ইসলাম'], avatar: 'farhana', specialty: 'medicine', title: ['Consultant Physician', 'মেডিসিন বিশেষজ্ঞ'], degrees: 'MBBS, FCPS (Medicine)', years: 6, bmdc: 'A-123456', area: 'dhanmondi', chamber: ['Dhanmondi Medicine Chamber', 'ধানমন্ডি মেডিসিন চেম্বার'], lat: 23.7409, lng: 90.3738, hospitals: ['greenlife'], fee: 1000, videoFee: 700, rating: 4.9, ratings: 212, days: [1, 3, 6], start: '17:00', end: '20:00', step: 15, languages: BOTH, about: ['Sees adults with fever, diabetes, high blood pressure and long-term illness. Explains the plan in plain words before you leave.', 'জ্বর, ডায়াবেটিস, উচ্চ রক্তচাপ ও দীর্ঘমেয়াদি রোগের চিকিৎসা করেন। চেম্বার ছাড়ার আগে সহজ ভাষায় সব বুঝিয়ে দেন।'] },
  { id: 'tania', name: ['Dr. Tania Rahman', 'ডা. তানিয়া রহমান'], avatar: 'tania', specialty: 'heart', title: ['Cardiologist', 'হৃদরোগ বিশেষজ্ঞ'], degrees: 'MBBS, MD (Cardiology)', years: 8, bmdc: 'A-224551', area: 'dhanmondi', chamber: ['Lakeside Heart Clinic', 'লেকসাইড হার্ট ক্লিনিক'], lat: 23.7502, lng: 90.3772, hospitals: ['greenlife', 'surma'], fee: 1200, videoFee: 900, rating: 4.8, ratings: 176, days: [0, 2, 4, 6], start: '16:00', end: '20:00', step: 20, languages: BOTH, about: ['Chest pain, palpitations and blood pressure. ECG is done in the chamber.', 'বুকে ব্যথা, বুক ধড়ফড় ও রক্তচাপ। চেম্বারেই ইসিজি করা হয়।'] },
  { id: 'nusrat', name: ['Dr. Nusrat Jahan', 'ডা. নুসরাত জাহান'], avatar: 'nusrat', specialty: 'child', title: ['Paediatrician', 'শিশুরোগ বিশেষজ্ঞ'], degrees: 'MBBS, DCH, FCPS (Paediatrics)', years: 6, bmdc: 'A-201338', area: 'gulshan', chamber: ['Little Steps Child Clinic', 'লিটল স্টেপস চাইল্ড ক্লিনিক'], lat: 23.7815, lng: 90.4159, hospitals: ['korobi', 'greenlife'], fee: 900, videoFee: 600, rating: 4.9, ratings: 304, days: [0, 1, 2, 3, 4], start: '15:00', end: '19:00', step: 15, languages: BOTH, about: ['Newborns to age 16. Vaccines, asthma, feeding and growth.', 'নবজাতক থেকে ১৬ বছর। টিকা, হাঁপানি, খাওয়ানো ও বৃদ্ধি।'] },
  { id: 'sadia', name: ['Dr. Sadia Anwar', 'ডা. সাদিয়া আনোয়ার'], avatar: 'sadia', specialty: 'skin', title: ['Dermatologist', 'চর্মরোগ বিশেষজ্ঞ'], degrees: 'MBBS, DDV', years: 8, bmdc: 'A-160284', area: 'banani', chamber: ['Banani Skin Studio', 'বনানী স্কিন স্টুডিও'], lat: 23.7955, lng: 90.4017, hospitals: ['korobi'], fee: 1100, videoFee: 800, rating: 4.7, ratings: 158, days: [0, 1, 2, 3, 4, 6], start: '16:00', end: '21:00', step: 15, languages: THREE, about: ['Acne, eczema, hair loss and fungal infection.', 'ব্রণ, একজিমা, চুল পড়া ও ছত্রাক সংক্রমণ।'] },
  { id: 'adnan', name: ['Dr. Adnan Ahmed', 'ডা. আদনান আহমেদ'], avatar: 'adnan', specialty: 'bone', title: ['Orthopaedic Surgeon', 'অর্থোপেডিক সার্জন'], degrees: 'MBBS, MS (Ortho)', years: 15, bmdc: 'A-093117', area: 'mohammadpur', chamber: ['Town Hall Bone Clinic', 'টাউন হল বোন ক্লিনিক'], lat: 23.7604, lng: 90.3664, hospitals: ['greenlife', 'tetulia'], fee: 1200, rating: 4.8, ratings: 241, days: [0, 2, 4], start: '17:00', end: '21:00', step: 15, languages: BOTH, about: ['Knee, shoulder and sports injuries. Over 500 keyhole operations.', 'হাঁটু, কাঁধ ও খেলাধুলার আঘাত। ৫০০-র বেশি আর্থ্রোস্কোপিক অপারেশন।'] },
  { id: 'mashrur', name: ['Dr. Mashrur Rahman', 'ডা. মাশরুর রহমান'], avatar: 'mashrur', specialty: 'heart', title: ['Cardiologist', 'হৃদরোগ বিশেষজ্ঞ'], degrees: 'MBBS, D-Card', years: 5, bmdc: 'A-255019', area: 'mirpur', chamber: ['Mirpur Heart Corner', 'মিরপুর হার্ট কর্নার'], lat: 23.8113, lng: 90.3711, hospitals: ['surma'], fee: 800, videoFee: 600, rating: 4.6, ratings: 89, days: [0, 1, 2, 3, 4, 5, 6], start: '18:00', end: '22:00', step: 15, languages: BOTH, about: ['Open every evening, including Friday.', 'শুক্রবারসহ প্রতিদিন সন্ধ্যায় খোলা।'] },
  { id: 'kamal', name: ['Dr. Kamal Uddin Sarker', 'ডা. কামাল উদ্দিন সরকার'], specialty: 'brain', title: ['Neurologist', 'নিউরোলজিস্ট'], degrees: 'MBBS, MD (Neurology)', years: 17, bmdc: 'A-088412', area: 'farmgate', chamber: ['Green Road Neuro Clinic', 'গ্রিন রোড নিউরো ক্লিনিক'], lat: 23.7551, lng: 90.3852, hospitals: ['popular', 'tetulia'], fee: 1500, videoFee: 1000, rating: 4.7, ratings: 193, days: [0, 1, 3, 6], start: '17:00', end: '21:00', step: 20, languages: BOTH, about: ['Headache, stroke recovery, epilepsy and tremor.', 'মাথাব্যথা, স্ট্রোক-পরবর্তী চিকিৎসা, মৃগী ও কাঁপুনি।'] },
  { id: 'shirin', name: ['Dr. Shirin Sultana', 'ডা. শিরিন সুলতানা'], specialty: 'gynae', title: ['Gynaecologist and Obstetrician', 'স্ত্রীরোগ ও প্রসূতি বিশেষজ্ঞ'], degrees: 'MBBS, FCPS (Gynae and Obs)', years: 14, bmdc: 'A-097760', area: 'gulshan', chamber: ['Korobi Outdoor, Room 6', 'করবী বহির্বিভাগ, কক্ষ ৬'], lat: 23.7899, lng: 90.4139, hospitals: ['korobi'], fee: 1300, videoFee: 900, rating: 4.9, ratings: 327, days: [0, 1, 2, 3, 4], start: '14:00', end: '18:00', step: 15, languages: BOTH, about: ['Pregnancy care, period problems and family planning. Female attendants throughout.', 'গর্ভকালীন সেবা, মাসিকের সমস্যা ও পরিবার পরিকল্পনা। সব সময় নারী সহকারী।'] },
  { id: 'moushumi', name: ['Dr. Moushumi Akter', 'ডা. মৌসুমী আক্তার'], specialty: 'gynae', title: ['Obstetrician', 'প্রসূতি বিশেষজ্ঞ'], degrees: 'MBBS, DGO', years: 9, bmdc: 'A-148833', area: 'oldtown', chamber: ['Lalbagh Mother Care', 'লালবাগ মাদার কেয়ার'], lat: 23.7201, lng: 90.3891, hospitals: ['buriganga'], fee: 600, rating: 4.6, ratings: 141, days: [0, 1, 2, 3, 4, 6], start: '10:00', end: '14:00', step: 15, languages: BOTH, about: ['Low-cost pregnancy check-ups in the old town.', 'পুরান ঢাকায় স্বল্প খরচে গর্ভকালীন চেকআপ।'] },
  { id: 'rakib', name: ['Dr. Rakibul Hasan', 'ডা. রাকিবুল হাসান'], specialty: 'child', title: ['Paediatrician', 'শিশুরোগ বিশেষজ্ঞ'], degrees: 'MBBS, MD (Paediatrics)', years: 11, bmdc: 'A-131907', area: 'uttara', chamber: ['Sector 7 Child Care', 'সেক্টর ৭ চাইল্ড কেয়ার'], lat: 23.8741, lng: 90.3988, hospitals: ['kashful'], fee: 900, videoFee: 650, rating: 4.7, ratings: 167, days: [0, 1, 2, 3, 4, 6], start: '17:00', end: '21:00', step: 15, languages: BOTH, about: ['Fever, cough, allergy and childhood nutrition.', 'জ্বর, কাশি, অ্যালার্জি ও শিশুর পুষ্টি।'] },
  { id: 'habib', name: ['Dr. Habibur Rahman', 'ডা. হাবিবুর রহমান'], specialty: 'medicine', title: ['Physician', 'মেডিসিন বিশেষজ্ঞ'], degrees: 'MBBS, MRCP (UK)', years: 18, bmdc: 'A-081265', area: 'uttara', chamber: ['Uttara Family Doctors', 'উত্তরা ফ্যামিলি ডক্টরস'], lat: 23.8655, lng: 90.3992, hospitals: ['kashful'], fee: 1200, videoFee: 900, rating: 4.8, ratings: 256, days: [0, 1, 2, 3, 4, 5, 6], start: '09:00', end: '13:00', step: 15, languages: THREE, about: ['A family doctor for all ages from 14 up. Mornings only.', '১৪ বছর থেকে সব বয়সের জন্য ফ্যামিলি ডাক্তার। শুধু সকালে।'] },
  { id: 'sharmin', name: ['Dr. Sharmin Nahar', 'ডা. শারমিন নাহার'], specialty: 'medicine', title: ['General Physician', 'জেনারেল ফিজিশিয়ান'], degrees: 'MBBS, CCD', years: 4, bmdc: 'A-268114', area: 'badda', chamber: ['Link Road Clinic', 'লিংক রোড ক্লিনিক'], lat: 23.7792, lng: 90.4251, hospitals: ['korobi'], fee: 500, videoFee: 350, rating: 4.5, ratings: 73, days: [0, 1, 2, 3, 4, 5, 6], start: '18:00', end: '23:00', step: 10, languages: BOTH, about: ['Everyday illness at a low fee, open late every night.', 'কম খরচে সাধারণ রোগের চিকিৎসা, প্রতি রাতে দেরি পর্যন্ত খোলা।'] },
  { id: 'imran', name: ['Dr. Imran Kabir', 'ডা. ইমরান কবির'], specialty: 'ent', title: ['ENT Surgeon', 'নাক কান গলা সার্জন'], degrees: 'MBBS, DLO', years: 10, bmdc: 'A-140092', area: 'farmgate', chamber: ['Tejgaon ENT Point', 'তেজগাঁও ইএনটি পয়েন্ট'], lat: 23.7609, lng: 90.3937, hospitals: ['popular'], fee: 900, videoFee: 600, rating: 4.6, ratings: 118, days: [1, 2, 3, 4, 6], start: '17:00', end: '21:00', step: 15, languages: BOTH, about: ['Sinus, hearing loss, tonsils and snoring.', 'সাইনাস, কানে কম শোনা, টনসিল ও নাক ডাকা।'] },
  { id: 'lubna', name: ['Dr. Lubna Mahmud', 'ডা. লুবনা মাহমুদ'], specialty: 'mind', title: ['Psychiatrist', 'মনোরোগ বিশেষজ্ঞ'], degrees: 'MBBS, MD (Psychiatry)', years: 9, bmdc: 'A-151276', area: 'banani', chamber: ['Quiet Room Clinic', 'কোয়ায়েট রুম ক্লিনিক'], lat: 23.7912, lng: 90.4061, hospitals: ['korobi'], fee: 1500, videoFee: 1200, rating: 4.9, ratings: 134, days: [0, 1, 2, 3, 4], start: '11:00', end: '17:00', step: 30, languages: BOTH, about: ['Anxiety, low mood, sleep and stress. Unhurried 30-minute visits.', 'উদ্বেগ, মন খারাপ, ঘুম ও মানসিক চাপ। ৩০ মিনিট সময় নিয়ে কথা বলেন।'] },
  { id: 'faisal', name: ['Dr. Faisal Karim', 'ডা. ফয়সাল করিম'], specialty: 'gut', title: ['Gastroenterologist', 'গ্যাস্ট্রোএন্টারোলজিস্ট'], degrees: 'MBBS, MD (Gastro)', years: 12, bmdc: 'A-126640', area: 'motijheel', chamber: ['Motijheel Digestive Centre', 'মতিঝিল ডাইজেস্টিভ সেন্টার'], lat: 23.7311, lng: 90.4203, hospitals: ['popular', 'buriganga'], fee: 1200, videoFee: 800, rating: 4.7, ratings: 162, days: [0, 1, 2, 3, 4], start: '16:00', end: '20:00', step: 15, languages: BOTH, about: ['Acidity, jaundice, liver disease and endoscopy.', 'গ্যাস্ট্রিক, জন্ডিস, লিভারের রোগ ও এন্ডোস্কোপি।'] },
  { id: 'rumana', name: ['Dr. Rumana Haque', 'ডা. রুমানা হক'], specialty: 'eye', title: ['Eye Specialist', 'চক্ষু বিশেষজ্ঞ'], degrees: 'MBBS, DO', years: 7, bmdc: 'A-183305', area: 'uttara', chamber: ['Clear View Eye Care', 'ক্লিয়ার ভিউ আই কেয়ার'], lat: 23.8628, lng: 90.3897, hospitals: ['kashful'], fee: 700, rating: 4.6, ratings: 97, days: [0, 1, 2, 4, 6], start: '15:00', end: '19:00', step: 15, languages: BOTH, about: ['Glasses, cataract checks and diabetic eye screening.', 'চশমা, ছানি পরীক্ষা ও ডায়াবেটিক চোখ পরীক্ষা।'] },
  { id: 'zahid', name: ['Dr. Zahid Hossain', 'ডা. জাহিদ হোসেন'], specialty: 'chest', title: ['Chest Physician', 'বক্ষব্যাধি বিশেষজ্ঞ'], degrees: 'MBBS, MD (Chest)', years: 13, bmdc: 'A-114478', area: 'mohammadpur', chamber: ['Asad Gate Chest Clinic', 'আসাদ গেট চেস্ট ক্লিনিক'], lat: 23.7639, lng: 90.3712, hospitals: ['surma', 'kashful'], fee: 1000, videoFee: 700, rating: 4.7, ratings: 149, days: [0, 1, 2, 3, 4, 6], start: '17:00', end: '21:00', step: 15, languages: BOTH, about: ['Asthma, long cough, TB and breathing tests.', 'হাঁপানি, দীর্ঘদিনের কাশি, যক্ষ্মা ও ফুসফুস পরীক্ষা।'] },
  { id: 'tasnim', name: ['Dr. Tasnim Ferdous', 'ডা. তাসনিম ফেরদৌস'], specialty: 'hormone', title: ['Endocrinologist', 'হরমোন বিশেষজ্ঞ'], degrees: 'MBBS, MD (Endocrinology)', years: 8, bmdc: 'A-166021', area: 'bashundhara', chamber: ['Sugar and Thyroid Clinic', 'সুগার অ্যান্ড থাইরয়েড ক্লিনিক'], lat: 23.8166, lng: 90.4331, hospitals: ['popular'], fee: 1100, videoFee: 800, rating: 4.8, ratings: 188, days: [0, 1, 2, 3, 6], start: '15:00', end: '20:00', step: 15, languages: BOTH, about: ['Diabetes, thyroid, PCOS and weight.', 'ডায়াবেটিস, থাইরয়েড, পিসিওএস ও ওজন।'] },
  { id: 'omar', name: ['Dr. Omar Faruque', 'ডা. ওমর ফারুক'], specialty: 'kidney', title: ['Nephrologist', 'কিডনি রোগ বিশেষজ্ঞ'], degrees: 'MBBS, MD (Nephrology)', years: 16, bmdc: 'A-091873', area: 'motijheel', chamber: ['Paltan Kidney Care', 'পল্টন কিডনি কেয়ার'], lat: 23.7362, lng: 90.4131, hospitals: ['buriganga', 'greenlife'], fee: 1300, videoFee: 900, rating: 4.7, ratings: 121, days: [0, 2, 3, 4], start: '17:00', end: '20:00', step: 15, languages: BOTH, about: ['Kidney disease, stones and dialysis planning.', 'কিডনি রোগ, পাথর ও ডায়ালাইসিস পরিকল্পনা।'] },
  { id: 'nabila', name: ['Dr. Nabila Chowdhury', 'ডা. নাবিলা চৌধুরী'], specialty: 'dental', title: ['Dental Surgeon', 'ডেন্টাল সার্জন'], degrees: 'BDS, PGT', years: 5, bmdc: 'D-011925', area: 'mirpur', chamber: ['Mirpur 10 Dental', 'মিরপুর ১০ ডেন্টাল'], lat: 23.8068, lng: 90.3745, hospitals: ['kashful'], fee: 500, rating: 4.6, ratings: 110, days: [0, 1, 2, 3, 4, 5, 6], start: '10:00', end: '20:00', step: 30, languages: BOTH, about: ['Toothache, fillings, root canal and cleaning.', 'দাঁত ব্যথা, ফিলিং, রুট ক্যানেল ও স্কেলিং।'] },
];

export const careDoctor = (id?: string) => CARE_DOCTORS.find((d) => d.id === id);
export const careHospital = (id?: string) => CARE_HOSPITALS.find((h) => h.id === id);

/** The accounts a demo visitor can use. Everyone else is a fixture. */
export const DEMO_IDS = { patient: 'demo-patient', doctor: 'farhana', hospital: 'greenlife', staff: 'seed-s-rina', super: 'super-admin' } as const;
