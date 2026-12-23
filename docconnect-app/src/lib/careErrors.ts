import type { Pair } from '../data/careData.ts';
import { CareError } from './careEngine.ts';
import type { CareErrorCode } from './careTypes.ts';

const TEXT: Record<CareErrorCode, Pair> = {
  forbidden: ['Your account cannot do that', 'আপনার অ্যাকাউন্ট থেকে এটি করা যায় না'],
  invalid: ['Something in the form is not right. Check it and try again', 'ফর্মে কিছু ভুল আছে। দেখে আবার চেষ্টা করুন'],
  not_found: ['That is no longer there', 'এটি আর নেই'],
  slot_taken: ['Someone just took that time. Pick another', 'এই সময়টি এইমাত্র বুক হয়ে গেছে। অন্য সময় বেছে নিন'],
  on_leave: ['This doctor is on leave', 'এই ডাক্তার ছুটিতে আছেন'],
  already_booked: ['You already have a visit at that time', 'ওই সময়ে আপনার আরেকটি ভিজিট আছে'],
  bad_code: ['No referral has that code. Check it with your doctor', 'এই কোডে কোনো রেফারেল নেই। ডাক্তারের কাছ থেকে মিলিয়ে নিন'],
  identifies_patient: ['Remove names, phone numbers and IDs from the note', 'নোট থেকে নাম, ফোন নম্বর ও আইডি মুছে দিন'],
  offline: ['Cannot reach the server. Check your connection', 'সার্ভারে সংযোগ হচ্ছে না। ইন্টারনেট দেখুন'],
  signed_out: ['Sign in first', 'আগে সাইন ইন করুন'],
  too_many: ['Too many tries. Wait a few minutes', 'অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট পরে আবার করুন'],
  wrong_login: ['Phone number or password is wrong', 'ফোন নম্বর বা পাসওয়ার্ড ভুল'],
  phone_used: ['That number already has an account. Sign in instead', 'এই নম্বরে অ্যাকাউন্ট আছে। সাইন ইন করুন'],
};

export const errorText = (e: unknown): Pair => TEXT[e instanceof CareError ? e.code : 'offline'];
