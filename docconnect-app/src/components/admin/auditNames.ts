import type { Pair } from '../../data/careData';

const NAMES: Record<string, Pair> = {
  'admin.org': ['Hospital details changed', 'হাসপাতালের তথ্য বদল'], 'admin.newOrg': ['Hospital added', 'হাসপাতাল যোগ'], 'admin.cancel': ['Appointment cancelled by the admin', 'অ্যাডমিন অ্যাপয়েন্টমেন্ট বাতিল করেছেন'],
  'admin.mark': ['Admin decision', 'অ্যাডমিনের সিদ্ধান্ত'], 'admin.opened': ['Patient profile opened', 'রোগীর প্রোফাইল খোলা'], 'tenant.set': ['Hospital access changed', 'হাসপাতালের প্রবেশ বদল'],
  'staff.add': ['Staff added', 'কর্মী যোগ'], 'staff.set': ['Staff access changed', 'কর্মীর প্রবেশ বদল'], 'bill.make': ['Bill made', 'বিল তৈরি'], 'bill.pay': ['Bill paid', 'বিল পরিশোধ'], 'bill.refund': ['Money refunded', 'টাকা ফেরত'],
  'stock.add': ['Stock added', 'স্টক যোগ'], 'stock.out': ['Stock removed', 'স্টক বাদ'], 'sale.make': ['Medicine sold', 'ওষুধ বিক্রি'], 'trip.assign': ['Ambulance sent', 'অ্যাম্বুলেন্স পাঠানো'], 'stay.admit': ['Patient admitted', 'রোগী ভর্তি'], 'stay.leave': ['Patient discharged', 'রোগী ছাড়া পেয়েছেন'],
  'org.create': ['Clinic opened', 'ক্লিনিক খোলা'], 'org.save': ['Hospital settings changed', 'হাসপাতালের সেটিংস বদল'], 'org.invite': ['Doctor invited', 'ডাক্তারকে আমন্ত্রণ'],
};
const AREAS: Record<string, Pair> = {
  bill: ['Billing', 'বিলিং'], lab: ['Lab work', 'ল্যাবের কাজ'], test: ['Lab tests and prices', 'ল্যাব পরীক্ষা ও দাম'], stock: ['Stock', 'স্টক'], sale: ['Pharmacy sale', 'ফার্মেসি বিক্রি'], order: ['Medicine order', 'ওষুধের অর্ডার'], trip: ['Ambulance', 'অ্যাম্বুলেন্স'], vehicle: ['Ambulance', 'অ্যাম্বুলেন্স'],
  stay: ['Beds', 'বেড'], bed: ['Beds', 'বেড'], ward: ['Wards', 'ওয়ার্ড'], staff: ['Staff', 'কর্মী'], org: ['Hospital', 'হাসপাতাল'], visit: ['Appointment', 'অ্যাপয়েন্টমেন্ট'], desk: ['Reception', 'রিসেপশন'], file: ['Patient card', 'রোগীর কার্ড'], rx: ['Prescription work', 'প্রেসক্রিপশনের কাজ'],
  expense: ['Accounts', 'হিসাব'], worker: ['Payroll', 'বেতন'], closing: ['Cash count', 'ক্যাশ গণনা'], purchase: ['Purchase', 'ক্রয়'], job: ['Hiring', 'নিয়োগ'], apply: ['Hiring', 'নিয়োগ'], med: ['Medicine list', 'ওষুধের তালিকা'], chamber: ['Chamber', 'চেম্বার'], admin: ['Main admin', 'প্রধান অ্যাডমিন'], tenant: ['Hospital access', 'হাসপাতালের প্রবেশ'],
};
/** A line of the log in plain words. An action nobody named yet still says
 *  which part of the work it belongs to. */
export const actionName = (what: string): Pair => NAMES[what] ?? AREAS[what.split('.')[0]] ?? [what, what];
export const areaOfAction = (what: string) => what.split('.')[0];
export const AUDIT_AREAS = AREAS;
