import type { Pair } from './careData';

/** Short codes that public sources agree on. Checked online in December 2026;
 *  nobody dialled them, so the screen asks people to use 999 first. */
export const HELPLINES: { number: string; name: Pair; note: Pair }[] = [
  { number: '999', name: ['National emergency', 'জাতীয় জরুরি সেবা'], note: ['Ambulance, fire, police', 'অ্যাম্বুলেন্স, ফায়ার, পুলিশ'] },
  { number: '16263', name: ['Shasthya Batayon', 'স্বাস্থ্য বাতায়ন'], note: ['Government health advice', 'সরকারি স্বাস্থ্য পরামর্শ'] },
  { number: '109', name: ['Women and children', 'নারী ও শিশু'], note: ['Help with violence', 'নির্যাতনে সহায়তা'] },
  { number: '333', name: ['Government information', 'সরকারি তথ্যসেবা'], note: ['Services and complaints', 'সেবা ও অভিযোগ'] },
];
