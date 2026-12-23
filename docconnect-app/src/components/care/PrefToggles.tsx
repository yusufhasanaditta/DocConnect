import { Moon, Sun } from 'lucide-react';
import { useIsDark, useLang } from '../../hooks/usePrefs';
import './Bits.css';
import { setPrefs } from '../../lib/prefs';

export const LangToggle = () => {
  const { lang } = useLang();
  return (
    <button type="button" className="pref-btn" onClick={() => setPrefs({ lang: lang === 'en' ? 'bn' : 'en' })} lang={lang === 'en' ? 'bn' : 'en'}
      aria-label={lang === 'en' ? 'বাংলায় দেখুন' : 'Switch to English'}>
      {lang === 'en' ? 'বাংলা' : 'EN'}
    </button>
  );
};

export const ThemeToggle = () => {
  const { t } = useLang();
  const dark = useIsDark();
  return (
    <button type="button" className="pref-btn pref-btn--icon" onClick={() => setPrefs({ theme: dark ? 'light' : 'dark' })} aria-label={dark ? t('Use light colours', 'হালকা রং') : t('Use dark colours', 'গাঢ় রং')}>
      {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
};
