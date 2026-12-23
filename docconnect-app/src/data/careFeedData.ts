import type { Pair } from './careData';

export type FeedKind = 'tip' | 'case' | 'update';
export const FEED_KINDS: Record<FeedKind, Pair> = {
  tip: ['Health tips', 'স্বাস্থ্য টিপস'], case: ['Case discussions', 'কেস আলোচনা'], update: ['Hospital updates', 'হাসপাতালের খবর'],
};

export interface FeedPost {
  id: string;
  /** Doctor or hospital id in careData. */
  by: string;
  kind: FeedKind;
  hours: number;
  title: Pair;
  body: Pair;
  photo?: string;
  likes: number;
  /** A question readers can answer before the author's view is shown. */
  poll?: { options: Pair[]; votes: number[]; answer: number; why: Pair };
}

export const CARE_FEED: FeedPost[] = [
  { id: 'c1', by: 'nusrat', kind: 'tip', hours: 2, likes: 318, photo: 'child', title: ['Making ORS at home', 'ঘরে খাবার স্যালাইন তৈরি'], body: ['One packet in exactly half a litre of safe water. Not a glass, not a full jug. Give small sips every few minutes and throw away what is left after 12 hours.', 'এক প্যাকেট স্যালাইন ঠিক আধা লিটার নিরাপদ পানিতে গুলুন। এক গ্লাস বা পুরো জগ নয়। কয়েক মিনিট পরপর অল্প অল্প খাওয়ান, ১২ ঘণ্টা পর বাকিটা ফেলে দিন।'] },
  { id: 'c2', by: 'kamal', kind: 'case', hours: 5, likes: 142, title: ['A headache that comes every Friday', 'প্রতি শুক্রবার মাথাব্যথা'], body: ['Invented teaching case. An office worker has a throbbing headache only on days off. Normal examination, no warning signs. Six cups of tea on workdays, none on Fridays. What would you think of first?', 'কাল্পনিক শিক্ষামূলক কেস। একজন অফিসকর্মীর শুধু ছুটির দিনে মাথা দপদপ করে। পরীক্ষা স্বাভাবিক, কোনো বিপদচিহ্ন নেই। কাজের দিনে ছয় কাপ চা, শুক্রবারে এক কাপও না। প্রথমে কী ভাববেন?'], poll: { options: [['Migraine', 'মাইগ্রেন'], ['Caffeine withdrawal', 'ক্যাফেইন বন্ধের প্রভাব'], ['Eye strain', 'চোখের চাপ']], votes: [61, 118, 24], answer: 1, why: ['The timing follows the tea. Cutting down slowly over two weeks settles it in most people.', 'সময়টা চায়ের সঙ্গে মিলে যায়। দুই সপ্তাহ ধরে ধীরে কমালে বেশির ভাগের সেরে যায়।'] } },
  { id: 'c3', by: 'surma', kind: 'update', hours: 8, likes: 96, photo: 'surgery', title: ['Second cath lab now open at night', 'রাতে দ্বিতীয় ক্যাথ ল্যাব চালু'], body: ['Two teams are on site from 8 PM to 8 AM, so a heart attack no longer waits for a room.', 'রাত ৮টা থেকে সকাল ৮টা পর্যন্ত দুটি দল উপস্থিত থাকে, তাই হার্ট অ্যাটাকের রোগীকে আর অপেক্ষা করতে হয় না।'] },
  { id: 'c4', by: 'tasnim', kind: 'tip', hours: 20, likes: 257, title: ['Checking sugar during Ramadan', 'রমজানে সুগার মাপা'], body: ['A finger prick does not break the fast in the view of most scholars. If your reading is under 3.9, eat something straight away and speak to your doctor about your dose.', 'অধিকাংশ আলেমের মতে আঙুলে সুচ ফোটালে রোজা ভাঙে না। সুগার ৩.৯-এর নিচে নামলে সঙ্গে সঙ্গে কিছু খান এবং ওষুধের মাত্রা নিয়ে ডাক্তারের সঙ্গে কথা বলুন।'] },
  { id: 'c5', by: 'korobi', kind: 'update', hours: 26, likes: 188, photo: 'camp', title: ['Free vaccine catch-up on Saturday', 'শনিবার বিনামূল্যে টিকা'], body: ['Bring your child’s vaccine card to the ground floor, 9 AM to 1 PM. No booking needed.', 'শিশুর টিকা কার্ড নিয়ে নিচতলায় আসুন, সকাল ৯টা থেকে দুপুর ১টা। বুকিং লাগবে না।'] },
  { id: 'c6', by: 'adnan', kind: 'case', hours: 31, likes: 121, title: ['Swollen knee after football', 'ফুটবল খেলার পর হাঁটু ফোলা'], body: ['Invented teaching case. A teenager twisted a knee, heard a pop, and it swelled within two hours. X-ray shows no fracture. Which structure worries you most?', 'কাল্পনিক শিক্ষামূলক কেস। এক কিশোরের হাঁটু মুচড়ে শব্দ হয়, দুই ঘণ্টার মধ্যে ফুলে যায়। এক্স-রেতে হাড় ভাঙেনি। কোন অংশ নিয়ে বেশি চিন্তা করবেন?'], poll: { options: [['Kneecap tendon', 'হাঁটুর বাটির টেন্ডন'], ['Front cruciate ligament', 'সামনের ক্রুসিয়েট লিগামেন্ট'], ['Outer meniscus', 'বাইরের মেনিসকাস']], votes: [12, 97, 31], answer: 1, why: ['A pop with fast swelling suggests bleeding from a torn ligament. Rest, ice and an early specialist check.', 'শব্দের পর দ্রুত ফোলা মানে ছেঁড়া লিগামেন্ট থেকে রক্তক্ষরণ হতে পারে। বিশ্রাম, বরফ ও দ্রুত বিশেষজ্ঞ দেখান।'] } },
  { id: 'c7', by: 'lubna', kind: 'tip', hours: 48, likes: 402, title: ['Four-minute reset before sleep', 'ঘুমের আগে চার মিনিট'], body: ['Put the phone in another room. Breathe in for four counts, out for six, for four minutes. A longer breath out tells the body it is safe to rest.', 'ফোন অন্য ঘরে রাখুন। চার গুনে শ্বাস নিন, ছয় গুনে ছাড়ুন, চার মিনিট ধরে। লম্বা করে শ্বাস ছাড়লে শরীর বোঝে এখন বিশ্রামের সময়।'] },
];
