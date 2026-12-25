import type { AreaId } from '../data/careData.ts';
import { AREAS } from '../data/careData.ts';

/** Choices about this device: language, theme, and the area to search from. */
export interface Prefs { lang: 'en' | 'bn'; theme: 'system' | 'light' | 'dark'; area: AreaId }

const KEY = 'docconnect.prefs.v1';
const DEFAULTS: Prefs = { lang: 'en', theme: 'system', area: 'dhanmondi' };

const read = (): Prefs => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Prefs> | null;
    return {
      lang: v?.lang === 'bn' ? 'bn' : 'en',
      theme: v?.theme === 'light' || v?.theme === 'dark' ? v.theme : 'system',
      area: v?.area && Object.hasOwn(AREAS, v.area) ? v.area : DEFAULTS.area,
    };
  } catch {
    return DEFAULTS;
  }
};

let prefs = read();
const listeners = new Set<() => void>();
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

let isForced = false;
export const isDark = () => isForced || prefs.theme === 'dark' || (prefs.theme === 'system' && darkQuery.matches);

/** Puts the choices on <html>, where the stylesheets read them. */
export const applyPrefs = () => {
  const root = document.documentElement;
  root.lang = prefs.lang;
  root.dataset.theme = isDark() ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark() ? '#0e1413' : '#ffffff');
};

const publish = () => { applyPrefs(); listeners.forEach((l) => l()); };
darkQuery.addEventListener('change', publish);
window.addEventListener('storage', (e) => { if (e.key === KEY) { prefs = read(); publish(); } });

/** The admin console is dark whatever the reader chose for the rest. */
export const forceDark = (on: boolean) => { isForced = on; publish(); };
export const getPrefs = () => prefs;
export const setPrefs = (patch: Partial<Prefs>) => {
  prefs = { ...prefs, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* Storage blocked: lasts for this visit. */ }
  publish();
};
export const subscribePrefs = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
