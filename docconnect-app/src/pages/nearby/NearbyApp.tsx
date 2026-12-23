import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LangToggle, ThemeToggle } from '../../components/care/PrefToggles';
import { FINDER_TABS } from '../../components/places/placeLook';
import PlacesFinder from '../../components/places/PlacesFinder';
import CareProvider from '../../context/CareProvider';
import { useLang } from '../../hooks/usePrefs';
import { FOCUS_NAME, type Focus } from '../../lib/places';
import '../../styles/app.css';

/** Open to everybody: no account, nothing stored. */
const NearbyApp = () => {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const tab = FINDER_TABS.find((x) => x === params.get('show')) ?? 'hospitals';
  const focus = params.get('for') ?? '';
  useEffect(() => { document.title = t('Hospitals, doctors and pharmacies near you | DocConnect', 'কাছের হাসপাতাল, ডাক্তার ও ফার্মেসি | ডককানেক্ট'); }, [t]);
  return (
    <CareProvider side="patient">
      <div className="nearby-app care-app">
        <header className="nearby-bar">
          <Link to="/">Doc<span>Connect</span></Link>
          <LangToggle /><ThemeToggle />
          <Link to="/care" className="c-btn c-btn--primary">{t('Open the app', 'অ্যাপ খুলুন')}</Link>
        </header>
        <main className="finder-wrap"><h1 className="sr-only">{t('Find care near you', 'কাছেই চিকিৎসা খুঁজুন')}</h1><PlacesFinder tab={tab} focus={focus in FOCUS_NAME ? (focus as Focus) : ''} onTab={(show) => setParams({ show }, { replace: true })} /></main>
      </div>
    </CareProvider>
  );
};

export default NearbyApp;
