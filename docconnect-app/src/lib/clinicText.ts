import type { Pair } from '../data/careData.ts';
import type { Form } from '../data/drugs.ts';
import type { LabCategory, LabStatus, OrderStatus, OrgState, PayBy, Relation, Sex, Slot3, TokenDesk, TripStatus, Vitals } from './clinicTypes.ts';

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
/** A reading in words and units. */
export const readVitals = (v: Vitals, t: (en: string, bn: string) => string, n: (x: string) => string) => [
  v.bp && `${t('BP', 'রক্তচাপ')} ${v.bp} mmHg`, v.pulse && `${t('Pulse', 'পালস')} ${v.pulse}`, v.temp && `${v.temp} °F`, v.spo2 && `SpO2 ${v.spo2}%`, v.sugar && `${t('Sugar', 'সুগার')} ${v.sugar} mmol/L`, v.weight && `${v.weight} kg`, v.height && `${v.height} cm`,
].filter(Boolean).map((x) => n(x as string)).join(', ');
export const kept = (b: { paid: number; refunded: number }) => b.paid - b.refunded;
export const FORM_NAME: Record<Form, Pair> = {
  tablet: ['Tablet', 'ট্যাবলেট'], capsule: ['Capsule', 'ক্যাপসুল'], syrup: ['Syrup', 'সিরাপ'], drops: ['Drops', 'ড্রপ'], cream: ['Cream', 'ক্রিম'], inhaler: ['Inhaler', 'ইনহেলার'],
  sachet: ['Sachet', 'প্যাকেট'], injection: ['Injection', 'ইনজেকশন'], suppository: ['Suppository', 'সাপোজিটরি'], other: ['Other', 'অন্যান্য'],
};
export const DESK_NAME: Record<TokenDesk, Pair> = { reception: ['Reception', 'রিসেপশন'], lab: ['Lab', 'ল্যাব'], pharmacy: ['Pharmacy', 'ফার্মেসি'] };
export const LAB_CATEGORY: Record<LabCategory, Pair> = { blood: ['Blood', 'রক্ত'], urine: ['Urine', 'প্রস্রাব'], xray: ['X-ray', 'এক্স-রে'], usg: ['Ultrasound', 'আলট্রাসাউন্ড'], scan: ['CT and MRI', 'সিটি ও এমআরআই'], heart: ['ECG and heart', 'ইসিজি ও হার্ট'], other: ['Other', 'অন্যান্য'] };
/** Each step a sample takes, as the log keeps it. */
export const LAB_LOG: Record<string, Pair> = { ordered: ['Ordered', 'অর্ডার হয়েছে'], collected: ['Sample taken', 'নমুনা নেওয়া হয়েছে'], entered: ['Result written', 'ফল লেখা হয়েছে'], ready: ['Verified and signed', 'যাচাই ও স্বাক্ষর'], rejected: ['Sample refused', 'নমুনা বাতিল'], recheck: ['Sent for a second look', 'আবার পরীক্ষায় পাঠানো'], corrected: ['Corrected', 'সংশোধন'] };
