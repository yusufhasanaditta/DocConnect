import type { Pair } from './careData.ts';
import type { Area, Job, Module, Plan, VehicleKind } from '../lib/clinicTypes.ts';

/** Sample subscription plans. Nothing is charged: there is no payment gateway. */
export const PLANS: Record<Plan, { name: Pair; price: number; doctors: number; staff: number; modules: boolean; note: Pair }> = {
  solo: { name: ['Solo chamber', 'একক চেম্বার'], price: 0, doctors: 1, staff: 2, modules: false, note: ['One doctor and a receptionist', 'একজন ডাক্তার ও রিসেপশনিস্ট'] },
  clinic: { name: ['Clinic', 'ক্লিনিক'], price: 2500, doctors: 10, staff: 12, modules: true, note: ['Up to 10 doctors, with lab and pharmacy', '১০ জন পর্যন্ত ডাক্তার, ল্যাব ও ফার্মেসিসহ'] },
  hospital: { name: ['Hospital', 'হাসপাতাল'], price: 12000, doctors: 500, staff: 1000, modules: true, note: ['Wards, ambulances and every department', 'ওয়ার্ড, অ্যাম্বুলেন্স ও সব বিভাগ'] },
};
export const PLAN_IDS = Object.keys(PLANS) as Plan[];

export const JOBS: Record<Job, { name: Pair; areas: Area[] }> = {
  admin: { name: ['Main admin', 'প্রধান অ্যাডমিন'], areas: ['desk', 'money', 'lab', 'sign', 'pharmacy', 'ambulance', 'care', 'setup'] },
  reception: { name: ['Receptionist', 'রিসেপশনিস্ট'], areas: ['desk', 'money', 'ambulance'] },
  nurse: { name: ['Nurse', 'নার্স'], areas: ['care'] },
  lab: { name: ['Lab assistant', 'ল্যাব সহকারী'], areas: ['lab'] },
  pathologist: { name: ['Pathologist', 'প্যাথলজিস্ট'], areas: ['lab', 'sign'] },
  pharmacist: { name: ['Pharmacist', 'ফার্মাসিস্ট'], areas: ['pharmacy'] },
  accountant: { name: ['Accountant', 'হিসাবরক্ষক'], areas: ['money'] },
  driver: { name: ['Ambulance driver', 'অ্যাম্বুলেন্স চালক'], areas: ['ambulance'] },
};
export const JOB_IDS = Object.keys(JOBS) as Job[];

export const AREA_NAMES: Record<Area, Pair> = {
  desk: ['Front desk', 'ফ্রন্ট ডেস্ক'], money: ['Billing', 'বিলিং'], lab: ['Lab work', 'ল্যাবের কাজ'], sign: ['Sign lab reports', 'রিপোর্ট অনুমোদন'],
  pharmacy: ['Pharmacy', 'ফার্মেসি'], ambulance: ['Ambulances', 'অ্যাম্বুলেন্স'], care: ['Wards and vitals', 'ওয়ার্ড ও ভাইটাল'], setup: ['Settings and staff', 'সেটিংস ও কর্মী'],
};
export const AREA_IDS_ALL = Object.keys(AREA_NAMES) as Area[];
export const MODULES: Record<Module, Pair> = { lab: ['Lab', 'ল্যাব'], pharmacy: ['Pharmacy', 'ফার্মেসি'], wards: ['Wards and beds', 'ওয়ার্ড ও বেড'], ambulance: ['Ambulances', 'অ্যাম্বুলেন্স'] };
export const MODULE_IDS = Object.keys(MODULES) as Module[];

/** Colours a tenant can wear. All clear 4.5:1 with white text. */
export const ORG_TONES: Record<string, string> = { teal: '#0a7a6b', blue: '#1f5fae', plum: '#7c3a78', brick: '#a8412a', forest: '#2f6b36', slate: '#46586b' };

export const VEHICLES: Record<VehicleKind, { name: Pair; base: number; perKm: number }> = {
  basic: { name: ['Basic ambulance', 'সাধারণ অ্যাম্বুলেন্স'], base: 500, perKm: 40 },
  ac: { name: ['AC ambulance', 'এসি অ্যাম্বুলেন্স'], base: 900, perKm: 60 },
  icu: { name: ['ICU ambulance', 'আইসিইউ অ্যাম্বুলেন্স'], base: 3000, perKm: 120 },
};
export const fareFor = (kind: VehicleKind, km: number) => Math.round((VEHICLES[kind].base + VEHICLES[kind].perKm * km) / 10) * 10;
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
