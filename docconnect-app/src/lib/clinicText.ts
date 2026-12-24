import type { Pair } from '../data/careData.ts';
import type { Form } from '../data/drugs.ts';
import type { LabStatus, OrderStatus, OrgState, PayBy, Relation, Sex, Slot3, TripStatus } from './clinicTypes.ts';

type Status<T extends string> = Record<T, { label: Pair; tone: string }>;
export const LAB_STATUS: Status<LabStatus> = {
  ordered: { label: ['Sample needed', 'নমুনা লাগবে'], tone: 'busy' }, collected: { label: ['In the lab', 'ল্যাবে আছে'], tone: 'video' },
  entered: { label: ['Being checked', 'যাচাই চলছে'], tone: 'video' }, ready: { label: ['Ready', 'তৈরি'], tone: 'now' },
};
export const ORDER_STATUS: Status<OrderStatus> = {
  placed: { label: ['Waiting for the pharmacy', 'ফার্মেসির অপেক্ষায়'], tone: 'busy' }, packed: { label: ['Packed', 'প্যাক হয়েছে'], tone: 'video' },
  out: { label: ['On the way', 'পথে আছে'], tone: 'now' }, delivered: { label: ['Delivered', 'পৌঁছেছে'], tone: 'off' }, cancelled: { label: ['Cancelled', 'বাতিল'], tone: 'off' },
};
export const TRIP_STATUS: Status<TripStatus> = {
  asked: { label: ['Finding an ambulance', 'অ্যাম্বুলেন্স খোঁজা হচ্ছে'], tone: 'busy' }, coming: { label: ['On the way to you', 'আপনার দিকে আসছে'], tone: 'now' },
  arrived: { label: ['At the pickup point', 'পৌঁছে গেছে'], tone: 'now' }, riding: { label: ['Going to the hospital', 'হাসপাতালে যাচ্ছে'], tone: 'video' },
  done: { label: ['Finished', 'শেষ'], tone: 'off' }, cancelled: { label: ['Cancelled', 'বাতিল'], tone: 'off' },
};
export const ORG_STATE: Status<OrgState> = {
  checking: { label: ['Being checked', 'যাচাই চলছে'], tone: 'busy' }, active: { label: ['Active', 'চালু'], tone: 'now' }, suspended: { label: ['Paused', 'সাময়িক বন্ধ'], tone: 'full' },
};
export const SEX: Record<Sex, Pair> = { female: ['Female', 'নারী'], male: ['Male', 'পুরুষ'], other: ['Other', 'অন্যান্য'] };
export const RELATION: Record<Relation, Pair> = {
  self: ['Me', 'আমি'], child: ['Child', 'সন্তান'], parent: ['Parent', 'মা বা বাবা'], spouse: ['Husband or wife', 'স্বামী বা স্ত্রী'], sibling: ['Brother or sister', 'ভাই বা বোন'], other: ['Other', 'অন্য কেউ'],
};
export const SLOT_NAME: Record<Slot3, Pair> = { morning: ['Morning', 'সকাল'], noon: ['Afternoon', 'দুপুর'], night: ['Night', 'রাত'] };
export const PAY: Record<PayBy, Pair> = { cash: ['Cash', 'নগদ'], bkash: ['bKash', 'বিকাশ'], card: ['Card', 'কার্ড'] };
/** What a bill really brought in: paid, less anything given back. */
export const kept = (b: { paid: number; refunded: number }) => b.paid - b.refunded;
export const FORM_NAME: Record<Form, Pair> = {
  tablet: ['Tablet', 'ট্যাবলেট'], capsule: ['Capsule', 'ক্যাপসুল'], syrup: ['Syrup', 'সিরাপ'], drops: ['Drops', 'ড্রপ'], cream: ['Cream', 'ক্রিম'], inhaler: ['Inhaler', 'ইনহেলার'],
  sachet: ['Sachet', 'প্যাকেট'], injection: ['Injection', 'ইনজেকশন'], suppository: ['Suppository', 'সাপোজিটরি'], other: ['Other', 'অন্যান্য'],
};
