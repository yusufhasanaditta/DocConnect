import type { Pair } from '../data/careData.ts';

/** Openly licensed pictures that stand in for scans in the demo. The three
 *  photographs are CC0 from Wikimedia Commons, the ECG is drawn by us. */
export interface SampleFile { url: string; name: Pair; credit: string }
export const SAMPLE_FILES: Record<string, SampleFile> = {
  'sample-xray': { url: '/samples/xray.webp', name: ['Chest X-ray', 'বুকের এক্স-রে'], credit: 'Mikael Häggström, CC0, Wikimedia Commons' },
  'sample-usg': { url: '/samples/usg.webp', name: ['Ultrasound', 'আলট্রাসাউন্ড'], credit: 'Mikael Häggström, M.D., CC0, Wikimedia Commons' },
  'sample-ct': { url: '/samples/ct.webp', name: ['CT scan, head', 'মাথার সিটি স্ক্যান'], credit: 'Department of Radiology, Uppsala University Hospital, CC0, Wikimedia Commons' },
  'sample-ecg': { url: '/samples/ecg.svg', name: ['ECG', 'ইসিজি'], credit: 'Drawn for DocConnect' },
};
