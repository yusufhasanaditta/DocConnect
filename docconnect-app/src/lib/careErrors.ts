import type { Pair } from '../data/careData.ts';
import { CareError } from './careEngine.ts';
import type { CareErrorCode } from './careTypes.ts';

const TEXT: Record<CareErrorCode, Pair> = {
  forbidden: ['Your account cannot do that', 'আপনার অ্যাকাউন্ট থেকে এটি করা যায় না'],
  invalid: ['Something in the form is not right. Check it and try again', 'ফর্মে কিছু ভুল আছে। দেখে আবার চেষ্টা করুন'],
  not_found: ['That is no longer there', 'এটি আর নেই'],
  slot_taken: ['Someone just took that time. Pick another', 'এই সময়টি এইমাত্র বুক হয়ে গেছে। অন্য সময় বেছে নিন'],
  on_leave: ['This doctor is on leave', 'এই ডাক্তার ছুটিতে আছেন'],
  already_booked: ['That clashes with something already booked', 'আগের একটি বুকিংয়ের সঙ্গে মিলে যাচ্ছে'],
  bad_code: ['Nothing has that code. Check each letter and try again', 'এই কোডে কিছু নেই। অক্ষরগুলো মিলিয়ে আবার দিন'],
  identifies_patient: ['Remove names, phone numbers and IDs from the note', 'নোট থেকে নাম, ফোন নম্বর ও আইডি মুছে দিন'],
  offline: ['Cannot reach the server. Check your connection', 'সার্ভারে সংযোগ হচ্ছে না। ইন্টারনেট দেখুন'],
  signed_out: ['Sign in first', 'আগে সাইন ইন করুন'],
  too_many: ['Too many tries. Wait a few minutes', 'অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট পরে আবার করুন'],
  wrong_login: ['Phone number or password is wrong', 'ফোন নম্বর বা পাসওয়ার্ড ভুল'],
  unpaid: ['The bed bill has to be paid first', 'আগে বেডের বিল পরিশোধ করতে হবে'],
  room_busy: ['Another doctor sits in that room at that time', 'ওই সময়ে রুমটিতে অন্য ডাক্তার বসেন'],
  bed_busy: ['That bed is not free', 'ওই বেড খালি নেই'],
  day_full: ['That day is full. Pick another', 'ওই দিনের সব সিরিয়াল শেষ। অন্য দিন বেছে নিন'],
  plan_limit: ['Your plan does not cover this. Move to a larger plan', 'আপনার প্ল্যানে এটি নেই। বড় প্ল্যান নিন'],
  out_of_stock: ['Not enough in stock that has not expired', 'মেয়াদ আছে এমন যথেষ্ট স্টক নেই'],
  suspended: ['This clinic is paused. Contact DocConnect', 'এই ক্লিনিক সাময়িক বন্ধ। ডককানেক্টে যোগাযোগ করুন'],
  dispensed: ['Medicines were already handed over, so this cannot change', 'ওষুধ দেওয়া হয়ে গেছে, তাই এটি বদলানো যাবে না'],
  name_used: ['That sign-in name is taken. Pick another', 'এই সাইন ইন নাম নেওয়া হয়েছে। অন্যটি দিন'],
  no_dose: ['Set the dose, or write when to take it', 'ডোজ ঠিক করুন, অথবা কখন খাবেন লিখুন'],
  main_only: ['Only the main owner can do that', 'শুধু প্রধান মালিক এটি করতে পারবেন'],
  must_change: ['Choose your own password first', 'আগে নিজের পাসওয়ার্ড ঠিক করুন'],
  sms_off: ['We cannot send a code from here yet. Ask the reception desk to reset it', 'এখান থেকে এখনো কোড পাঠানো যায় না। রিসেপশনে বলে পাসওয়ার্ড বদলান'],
  wait: ['A code was just sent. Wait one minute before asking again', 'এইমাত্র কোড পাঠানো হয়েছে। এক মিনিট পরে আবার চান'],
  bad_otp: ['That code is wrong or too old', 'কোডটি ভুল বা মেয়াদ শেষ'],
  same_password: ['Pick a password that is different from the one you were given', 'যে পাসওয়ার্ড দেওয়া হয়েছে তার চেয়ে আলাদা একটি দিন'],
  too_big: ['That file is too large. 3 MB is the most', 'ফাইলটি বেশি বড়। সর্বোচ্চ ৩ এমবি'],
  busy_vehicle: ['That ambulance is on another trip', 'ওই অ্যাম্বুলেন্স অন্য ট্রিপে আছে'],
  phone_used: ['That number already has an account. Sign in instead', 'এই নম্বরে অ্যাকাউন্ট আছে। সাইন ইন করুন'],
  busy: ['The server did not answer. Try again in a moment', 'সার্ভার সাড়া দেয়নি। একটু পরে আবার চেষ্টা করুন'],
  signup_closed: ['New sign-ups are closed for now. Try again later', 'নতুন নিবন্ধন এখন বন্ধ। পরে আবার চেষ্টা করুন'],
};

export const errorText = (e: unknown): Pair => TEXT[e instanceof CareError ? e.code : 'offline'];
