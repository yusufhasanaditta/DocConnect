import { useMemo, useSyncExternalStore } from 'react';
import type { Pair } from '../data/careData';
import { getPrefs, isDark, subscribePrefs } from '../lib/prefs';

export const usePrefs = () => useSyncExternalStore(subscribePrefs, getPrefs);
export const useIsDark = () => useSyncExternalStore(subscribePrefs, isDark);

const DIGITS = '০১২৩৪৫৬৭৮৯';

const makeLang = (lang: 'en' | 'bn') => {
  const bn = lang === 'bn';
  const locale = bn ? 'bn-BD' : 'en-GB';
  const digits = (s: string | number) => (bn ? String(s).replace(/\d/g, (d) => DIGITS[Number(d)]) : String(s));
  const dateOf = (key: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${key}T00:00Z`).toLocaleDateString(locale, { timeZone: 'UTC', ...options });
  return {
    lang,
    /** Both languages sit side by side in the code, so neither can go missing. */
    t: (english: string, bangla: string) => (bn ? bangla : english),
    p: (pair: Pair) => (bn ? pair[1] : pair[0]),
    n: digits,
    money: (amount: number) => `${amount < 0 ? '-' : ''}৳${digits(Math.abs(amount).toLocaleString('en-IN'))}`,
    day: (key: string) => dateOf(key, { weekday: 'short', day: 'numeric', month: 'short' }),
    dateOf,
    /** Clinic time, always Dhaka. */
    time: (hhmm: string) => {
      const [h, m] = hhmm.split(':').map(Number);
      const clock = digits(`${h % 12 || 12}:${String(m).padStart(2, '0')}`);
      if (!bn) return `${clock} ${h < 12 ? 'AM' : 'PM'}`;
      const part = h < 6 ? 'রাত' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
      return `${part} ${clock}`;
    },
    ago: (at: number, now: number) => {
      const min = Math.max(0, Math.floor((now - at) / 60_000));
      if (min < 1) return bn ? 'এইমাত্র' : 'just now';
      if (min < 60) return bn ? `${digits(min)} মিনিট আগে` : `${min} min ago`;
      const h = Math.floor(min / 60);
      if (h < 24) return bn ? `${digits(h)} ঘণ্টা আগে` : `${h} h ago`;
      const d = Math.floor(h / 24);
      return bn ? `${digits(d)} দিন আগে` : `${d} d ago`;
    },
  };
};
export type Lang = ReturnType<typeof makeLang>;

export const useLang = () => {
  const { lang } = usePrefs();
  return useMemo(() => makeLang(lang), [lang]);
};
