import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LangToggle, ThemeToggle } from '../../components/care/PrefToggles';
import { useLang } from '../../hooks/usePrefs';
import ClaimPage from './ClaimPage';
import DistrictPage from './DistrictPage';
import DistrictsPage from './DistrictsPage';
import DoctorPage from './DoctorPage';
import DownloadPage from './DownloadPage';
import FaqPage from './FaqPage';
import PlacePage from './PlacePage';
import '../../styles/app.css';
import './Public.css';

const PAGES = { districts: DistrictsPage, district: DistrictPage, place: PlacePage, doctor: DoctorPage, claim: ClaimPage, download: DownloadPage, faq: FaqPage };

/** Open pages about real places. They need no account and set no cookie. */
const PublicApp = ({ page }: { page: keyof typeof PAGES }) => {
  const { t } = useLang();
  const { pathname } = useLocation();
  const Page = PAGES[page];
  useEffect(() => { document.querySelector('.pub-scroll')?.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="nearby-app care-app">
      <header className="nearby-bar">
        <Link to="/">Doc<span>Connect</span></Link>
        <LangToggle /><ThemeToggle />
        <Link to="/nearby" className="c-btn c-btn--primary">{t('Open the map', 'ম্যাপ খুলুন')}</Link>
      </header>
      <div className="pub-scroll">
        <main className="pub"><Page key={pathname} /></main>
        <footer className="pub-foot">
          <nav aria-label={t('More pages', 'আরও পাতা')}>
            <Link to="/places">{t('All districts', 'সব জেলা')}</Link><Link to="/claim">{t('Claim or join', 'দাবি বা যোগ দিন')}</Link><Link to="/download">{t('Get the app', 'অ্যাপ নিন')}</Link><Link to="/faq">{t('Questions', 'প্রশ্ন')}</Link>
          </nav>
          <p>{t('Places from ', 'জায়গার তথ্য: ')}<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>{t(' contributors (ODbL), district borders from ', ' (ODbL), জেলার সীমানা: ')}<a href="https://www.geoboundaries.org" target="_blank" rel="noreferrer">geoBoundaries</a>{t(' (CC BY 3.0 IGO), and official pages. In an emergency call 999.', ' (CC BY 3.0 IGO), ও সরকারি পাতা। জরুরি প্রয়োজনে ৯৯৯।')}</p>
        </footer>
      </div>
    </div>
  );
};

export default PublicApp;
