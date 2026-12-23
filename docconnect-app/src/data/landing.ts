import type { Pair } from './careData.ts';

/** Everyone and everything named here is invented. */
export interface WalkStep { who: Pair; line: Pair; state: Pair; title: Pair; rows: { main: Pair; side?: Pair; tone?: 'now' | 'busy' | 'off' }[] }
/** One visit, told by the serial number that passes through every hand. */
export const WALK: WalkStep[] = [
  { who: ['Nadia, patient', 'নাদিয়া, রোগী'], state: ['Booked', 'বুক হয়েছে'],
    line: ['Nadia has had a fever for three days. She finds a doctor sitting nearby this evening and takes a serial.', 'তিন দিন ধরে নাদিয়ার জ্বর। আজ সন্ধ্যায় কাছে বসছেন এমন ডাক্তার খুঁজে সিরিয়াল নিলেন।'],
    title: ['Medicine doctors in Dhanmondi', 'ধানমন্ডির মেডিসিন ডাক্তার'],
    rows: [{ main: ['Dr. Farhana Islam', 'ডা. ফারহানা ইসলাম'], side: ['In chamber', 'চেম্বারে'], tone: 'now' }, { main: ['Dr. Rahim Uddin', 'ডা. রহিম উদ্দিন'], side: ['Busy', 'ব্যস্ত'], tone: 'busy' }, { main: ['Dr. Shirin Akter', 'ডা. শিরিন আক্তার'], side: ['On leave', 'ছুটিতে'], tone: 'off' }] },
  { who: ['Rina, receptionist', 'রিনা, রিসেপশনিস্ট'], state: ['Arrived', 'এসেছেন'],
    line: ['She walks in. Rina finds her by phone number, marks her here and takes the fee.', 'নাদিয়া এলেন। রিনা ফোন নম্বরে খুঁজে উপস্থিতি দিলেন, ফি নিলেন।'],
    title: ['Front desk', 'ফ্রন্ট ডেস্ক'],
    rows: [{ main: ['22 Rokeya', '২২ রোকেয়া'], side: ['Inside', 'ভেতরে'], tone: 'now' }, { main: ['23 Tanvir', '২৩ তানভীর'], side: ['Here', 'এসেছেন'], tone: 'busy' }, { main: ['24 Nadia', '২৪ নাদিয়া'], side: ['Here', 'এসেছেন'], tone: 'busy' }] },
  { who: ['Dr. Farhana, doctor', 'ডা. ফারহানা, ডাক্তার'], state: ['Inside', 'ভেতরে'],
    line: ['Serial 24 is called. The doctor sees her allergies first, then writes the prescription and orders a blood test.', '২৪ নম্বর ডাকা হলো। ডাক্তার আগে অ্যালার্জি দেখলেন, তারপর প্রেসক্রিপশন ও রক্ত পরীক্ষা দিলেন।'],
    title: ['Prescription', 'প্রেসক্রিপশন'],
    rows: [{ main: ['Paracetamol 500 mg', 'প্যারাসিটামল ৫০০ মিগ্রা'], side: ['1 + 1 + 1, after food', '১ + ১ + ১, খাবারের পরে'] }, { main: ['Oral saline', 'ওরস্যালাইন'], side: ['When needed', 'প্রয়োজনে'] }, { main: ['Complete blood count', 'সিবিসি পরীক্ষা'], side: ['Sent to the lab', 'ল্যাবে গেছে'], tone: 'busy' }] },
  { who: ['Mitu and Dr. Anwar, lab', 'মিতু ও ডা. আনোয়ার, ল্যাব'], state: ['Report ready', 'রিপোর্ট তৈরি'],
    line: ['Mitu takes the sample and enters the result. The pathologist signs it, and it reaches Nadia and her doctor together.', 'মিতু নমুনা নিয়ে ফল লিখলেন। প্যাথলজিস্ট অনুমোদন দিতেই রিপোর্ট পেলেন নাদিয়া ও ডাক্তার।'],
    title: ['Lab report', 'ল্যাব রিপোর্ট'],
    rows: [{ main: ['Haemoglobin', 'হিমোগ্লোবিন'], side: ['12.8 g/dL', '১২.৮ g/dL'] }, { main: ['Platelets', 'প্লাটিলেট'], side: ['210', '২১০'] }, { main: ['Signed by the pathologist', 'প্যাথলজিস্টের অনুমোদন'], side: ['Ready', 'তৈরি'], tone: 'now' }] },
  { who: ['Jamal, pharmacist', 'জামাল, ফার্মাসিস্ট'], state: ['Medicine given', 'ওষুধ দেওয়া হয়েছে'],
    line: ['Jamal scans the code on her phone. The medicines fill in, the stock goes down and nothing is read from handwriting.', 'জামাল ফোনের কোড স্ক্যান করলেন। ওষুধের তালিকা চলে এল, স্টক কমল, হাতের লেখা পড়তে হলো না।'],
    title: ['Pharmacy counter', 'ফার্মেসি কাউন্টার'],
    rows: [{ main: ['Paracetamol, 15', 'প্যারাসিটামল, ১৫টি'], side: ['In stock', 'স্টকে আছে'], tone: 'now' }, { main: ['Oral saline, 5', 'ওরস্যালাইন, ৫টি'], side: ['In stock', 'স্টকে আছে'], tone: 'now' }, { main: ['Already given once?', 'আগে দেওয়া হয়েছে?'], side: ['No', 'না'] }] },
  { who: ['Nadia, at home', 'নাদিয়া, বাসায়'], state: ['Getting better', 'সেরে উঠছেন'],
    line: ['Her medicine times are already set. She ticks each dose, and her next doctor will see the whole story if she lets them.', 'ওষুধের সময় আগেই ঠিক করা। প্রতিটি ডোজে টিক দেন, আর চাইলে পরের ডাক্তার পুরো ইতিহাস দেখবেন।'],
    title: ['Today', 'আজ'],
    rows: [{ main: ['8:00 AM, Paracetamol', 'সকাল ৮:০০, প্যারাসিটামল'], side: ['Taken', 'খেয়েছেন'], tone: 'now' }, { main: ['2:00 PM, Paracetamol', 'দুপুর ২:০০, প্যারাসিটামল'], side: ['Taken', 'খেয়েছেন'], tone: 'now' }, { main: ['9:00 PM, Paracetamol', 'রাত ৯:০০, প্যারাসিটামল'], side: ['Next', 'এরপর'], tone: 'busy' }] },
];

export const QUOTES: { text: Pair; who: Pair }[] = [
  { text: ['I used to sit in the waiting room for two hours. Now I leave home when four people are ahead of me.', 'আগে দুই ঘণ্টা বসে থাকতাম। এখন আমার আগে চারজন থাকতে বাসা থেকে বের হই।'], who: ['Salma, patient in Mirpur', 'সালমা, মিরপুরের রোগী'] },
  { text: ['My receptionist and I look at the same list. Nobody shouts names down the corridor any more.', 'আমি ও রিসেপশনিস্ট একই তালিকা দেখি। করিডরে আর নাম ধরে ডাকতে হয় না।'], who: ['Dr. Hasan, one-room chamber', 'ডা. হাসান, একক চেম্বার'] },
  { text: ['At closing time the cash, the bKash and the bills already agree.', 'দিন শেষে নগদ, বিকাশ আর বিলের হিসাব মিলেই থাকে।'], who: ['Biplob, clinic accountant', 'বিপ্লব, ক্লিনিকের হিসাবরক্ষক'] },
];

export const FAQ: { q: Pair; a: Pair }[] = [
  { q: ['Do I need an account to look for a doctor?', 'ডাক্তার খুঁজতে কি অ্যাকাউন্ট লাগে?'], a: ['No. Search, see who is sitting now and compare fees freely. An account keeps your visits and prescriptions on every device.', 'না। খুঁজুন, এখন কে বসছেন দেখুন, ফি তুলনা করুন। অ্যাকাউন্ট খুললে সব ডিভাইসে ভিজিট ও প্রেসক্রিপশন থাকবে।'] },
  { q: ['Who can see my health records?', 'আমার স্বাস্থ্যের তথ্য কে দেখতে পারেন?'], a: ['You, and the doctor of a visit you booked. Older records from other clinics open to them only if you switch sharing on. Lab and pharmacy staff see just the prescription whose code you give them.', 'আপনি, আর যে ডাক্তারের ভিজিট বুক করেছেন তিনি। অন্য ক্লিনিকের পুরোনো তথ্য শুধু আপনি শেয়ার চালু করলে দেখবেন। ল্যাব ও ফার্মেসি শুধু সেই প্রেসক্রিপশন দেখে যার কোড আপনি দেন।'] },
  { q: ['I am one doctor with one room. Is this for me?', 'আমি একা, একটি রুমে বসি। এটি কি আমার জন্য?'], a: ['Yes. Open your own clinic from the doctor app, add a receptionist and start with today’s queue. Add a lab or more doctors when you grow.', 'হ্যাঁ। ডাক্তার অ্যাপ থেকে নিজের ক্লিনিক খুলুন, রিসেপশনিস্ট যোগ করুন, আজকের লাইন দিয়ে শুরু করুন। পরে ল্যাব বা আরও ডাক্তার যোগ করুন।'] },
  { q: ['Does it work in Bangla?', 'বাংলায় চলে?'], a: ['Patients, clinic staff and the consultation screens work in Bangla and English. The doctor network, hiring and admin screens are in English for now.', 'রোগী, ক্লিনিকের কর্মী ও রোগী দেখার স্ক্রিন বাংলা ও ইংরেজিতে চলে। ডাক্তার নেটওয়ার্ক, নিয়োগ ও অ্যাডমিন অংশ আপাতত ইংরেজিতে।'] },
  { q: ['Is this a real service today?', 'এটি কি এখন আসল সেবা?'], a: ['Not yet. Doctors, clinics and prices here are invented so you can try every part safely. In a real emergency, call 999.', 'এখনো নয়। সব অংশ নিরাপদে দেখার জন্য ডাক্তার, ক্লিনিক ও দাম কাল্পনিক। সত্যিকারের জরুরি অবস্থায় ৯৯৯ নম্বরে কল করুন।'] },
];
