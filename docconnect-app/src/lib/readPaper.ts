import { DRUGS, drugName, type Drug } from '../data/drugs';
import type { PaperItem, PaperResult } from './clinicTypes';

/** Reading a photographed prescription or report, on the device itself.
 *  Printed text comes out well, handwriting mostly does not, so what comes
 *  back is always a draft for a person to check. */
export interface ReadPaper { text: string; items: PaperItem[]; results: PaperResult[]; date: string; doctor: string; place: string; sure: number }

const MAX_SIDE = 2000;
/** Large phone photos are slow to read and too big to store. */
export const shrinkPhoto = async (file: Blob): Promise<Blob> => {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((done, fail) => { canvas.toBlob((b) => (b ? done(b) : fail(new Error('photo'))), 'image/jpeg', 0.86); });
};

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** How many letters apart two words are, giving up past one or two. */
const isClose = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 1) return false;
  const allowed = b.length > 7 ? 2 : 1;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length] <= allowed;
};
/** How alike two words look, 0 to 1. */
export const likeness = (a: string, b: string) => {
  if (!a || !b) return 0;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    row = next;
  }
  return 1 - row[b.length] / Math.max(a.length, b.length);
};
const drugIn = (line: string): Drug | undefined => {
  const list = words(line).split(' ').filter((w) => w.length > 3);
  const named = (d: Drug) => [words(d.brand).split(' ')[0], words(d.generic).split(' ')[0]].filter((w) => w.length > 3);
  const all = DRUGS.filter((d) => named(d).some((name) => list.some((w) => isClose(w, name))));
  return all.find((d) => d.strength && words(line).includes(words(d.strength).split(' ')[0])) ?? all[0];
};
const latin = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));

export const draftFrom = (raw: string): Omit<ReadPaper, 'sure'> => {
  const text = latin(raw).replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const items: PaperItem[] = [];
  const results: PaperResult[] = [];
  lines.forEach((line, i) => {
    const near = `${line} ${lines[i + 1] ?? ''}`;
    const drug = drugIn(line);
    const isForm = /^(?:\d+[.)]?\s*)?(tab|cap|syp|syr|inj|tablet|capsule|syrup|drop|cream|oint)\b\.?/i.test(line);
    if (drug || isForm) {
      const dose = /([0-4½])\s*[+\-x]\s*([0-4½])\s*[+\-x]\s*([0-4½])/.exec(near);
      const days = /(\d{1,3})\s*(?:days?|দিন|d\b)/i.exec(near);
      const food = /before|আগে|a\.?c\.?\b/i.test(near) ? 'Before food' : /after|পরে|p\.?c\.?\b/i.test(near) ? 'After food' : '';
      items.push({ name: drug ? drugName(drug) : line.replace(/^\d+[.)]\s*/, '').slice(0, 80), dose: dose ? `${dose[1]}+${dose[2]}+${dose[3]}` : '', days: days ? Math.min(365, Number(days[1])) : 0, note: food });
      return;
    }
    const value = /^([A-Za-z][A-Za-z0-9 ().,/\-%]{2,48}?)\s*[:.-]?\s+(\d{1,6}(?:\.\d+)?)\s*([A-Za-z%µ/][A-Za-z0-9%µ/^.]{0,14})?/.exec(line);
    if (value && /mg|dl|%|mmol|g\/|u\/|iu|fl|pg|cumm|\/l|mm/i.test(value[3] ?? '')) results.push({ name: value[1].trim(), value: value[2], unit: value[3] ?? '' });
  });
  const found = /\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})\b/.exec(text);
  const [day, month] = found ? [Number(found[1]), Number(found[2])] : [0, 0];
  const date = found && month >= 1 && month <= 12 && day >= 1 && day <= 31 ? `${found[3]}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}` : '';
  return {
    text: text.slice(0, 6000), items: items.slice(0, 30), results: results.slice(0, 60), date,
    doctor: (/\b((?:prof\.?\s*)?dr\.?\s+[a-z .]{3,50})/i.exec(text)?.[1] ?? '').trim().slice(0, 80),
    place: (lines.find((l) => /hospital|clinic|diagnostic|medical|হাসপাতাল|ক্লিনিক/i.test(l)) ?? '').slice(0, 80),
  };
};

export const readPaper = async (photo: Blob, onProgress: (share: number) => void): Promise<ReadPaper> => {
  const { createWorker, OEM } = await import('tesseract.js');
  const base = new URL(`${import.meta.env.BASE_URL}ocr`, window.location.href).href;
  const worker = await createWorker(['eng', 'ben'], OEM.LSTM_ONLY, {
    workerPath: `${base}/worker.min.js`, corePath: base, langPath: base, workerBlobURL: false,
    logger: (m) => { if (m.status === 'recognizing text') onProgress(m.progress); },
  });
  try {
    const { data } = await worker.recognize(photo);
    return { ...draftFrom(data.text), sure: data.confidence };
  } finally {
    await worker.terminate();
  }
};
