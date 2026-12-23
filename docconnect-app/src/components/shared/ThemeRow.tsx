import { Moon } from 'lucide-react';
import { useIsDark } from '../../hooks/usePrefs';
import { setPrefs } from '../../lib/prefs';

/** Dark colours, on both Settings pages. Follows the device until it is touched. */
const ThemeRow = () => {
  const dark = useIsDark();
  return (
    <button type="button" className="settings-row" onClick={() => setPrefs({ theme: dark ? 'light' : 'dark' })} aria-pressed={dark}>
      <Moon size={18} aria-hidden="true" />
      <span>Dark Mode</span>
      <span className={`toggle${dark ? ' is-on' : ''}`} aria-hidden="true" />
    </button>
  );
};

export default ThemeRow;
