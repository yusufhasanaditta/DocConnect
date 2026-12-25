import type { Pair } from '../../data/careData';
import type { ApplyKind, ApplyStatus, PayMethod, SubStatus } from '../../lib/siteTypes';

type Tone = 'green' | 'amber' | 'red' | 'blue' | 'slate' | 'violet';
export const SUB_LOOK: Record<SubStatus, { name: Pair; tone: Tone }> = {
  active: { name: ['Active', 'চালু'], tone: 'green' }, free: { name: ['Free plan', 'ফ্রি প্ল্যান'], tone: 'slate' }, unpaid: { name: ['Never paid', 'এখনো টাকা দেয়নি'], tone: 'amber' },
  paused: { name: ['Paused', 'থামানো'], tone: 'blue' }, expired: { name: ['Expired', 'মেয়াদ শেষ'], tone: 'red' }, cancelled: { name: ['Cancelled', 'বাতিল'], tone: 'slate' },
};
export const PAY_NAME: Record<PayMethod, Pair> = { bkash: ['bKash', 'বিকাশ'], nagad: ['Nagad', 'নগদ'], bank: ['Bank', 'ব্যাংক'], card: ['Card', 'কার্ড'], cash: ['Cash', 'ক্যাশ'] };
export const APPLY_KIND: Record<ApplyKind, Pair> = { hospital: ['Hospital', 'হাসপাতাল'], clinic: ['Clinic', 'ক্লিনিক'], doctor: ['Doctor', 'ডাক্তার'], pharmacy: ['Pharmacy', 'ফার্মেসি'], ambulance: ['Ambulance', 'অ্যাম্বুলেন্স'], job: ['Job', 'চাকরি'] };
export const APPLY_LOOK: Record<ApplyStatus, { name: Pair; tone: Tone }> = { pending: { name: ['Waiting', 'অপেক্ষায়'], tone: 'amber' }, approved: { name: ['Approved', 'অনুমোদিত'], tone: 'green' }, rejected: { name: ['Rejected', 'বাতিল'], tone: 'red' } };
export const ABOUT_NAME: Record<string, Pair> = { listing: ['Claims a page', 'পাতা দাবি'], doctor: ['Claims a page', 'পাতা দাবি'], join: ['Wants to join', 'যোগ দিতে চান'], remove: ['Wants a page removed', 'পাতা সরাতে চান'], account: ['New account', 'নতুন অ্যাকাউন্ট'], job: ['Job application', 'চাকরির আবেদন'] };
export const ISSUE_NAME: Record<string, Pair> = {
  'long-title': ['Title is too long', 'শিরোনাম বেশি লম্বা'], 'short-title': ['Title is too short', 'শিরোনাম বেশি ছোট'], 'no-description': ['No description', 'বিবরণ নেই'], 'short-description': ['Description is short', 'বিবরণ ছোট'],
  'long-description': ['Description is long', 'বিবরণ লম্বা'], 'no-schema': ['No structured data', 'স্ট্রাকচার্ড ডেটা নেই'], hidden: ['Hidden from search', 'সার্চে লুকানো'], 'other-canonical': ['Points to another page', 'অন্য পাতা দেখায়'], 'same-title': ['Same title twice', 'একই শিরোনাম দুইবার'],
};
