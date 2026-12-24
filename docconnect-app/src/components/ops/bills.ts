import type { Pair } from '../../data/careData';
import type { Bill, Org } from '../../lib/clinicTypes';

/** Where money comes from, the same words on every screen. */
export const BILL_KIND: Record<Bill['kind'], Pair> = {
  desk: ['Doctor and lab', 'ডাক্তার ও ল্যাব'], bed: ['Beds and ICU', 'বেড ও আইসিইউ'], pharmacy: ['Pharmacy', 'ফার্মেসি'], ambulance: ['Ambulance', 'অ্যাম্বুলেন্স'], chamber: ['Chamber', 'চেম্বার'],
};
/** Money taken before a part was switched off stays in the books, without naming the part. */
export const incomeBy = (bills: Bill[], org: Org, worth: (b: Bill) => number) => {
  const sums = new Map<string, { name: Pair; value: number }>();
  for (const b of bills) {
    const off = (b.kind === 'pharmacy' || b.kind === 'ambulance') && !org.modules.includes(b.kind);
    const at = off ? 'other' : b.kind;
    sums.set(at, { name: off ? ['Other', 'অন্যান্য'] : BILL_KIND[b.kind], value: (sums.get(at)?.value ?? 0) + worth(b) });
  }
  return [...sums].filter(([, x]) => x.value).map(([id, x]) => ({ id, ...x }));
};
