import type { Pair } from '../../data/careData';
import type { Bill } from '../../lib/clinicTypes';

/** Where money comes from, the same words on every screen. */
export const BILL_KIND: Record<Bill['kind'], Pair> = {
  desk: ['Doctor and lab', 'ডাক্তার ও ল্যাব'], bed: ['Beds and ICU', 'বেড ও আইসিইউ'], pharmacy: ['Pharmacy', 'ফার্মেসি'], ambulance: ['Ambulance', 'অ্যাম্বুলেন্স'], chamber: ['Chamber', 'চেম্বার'],
};
