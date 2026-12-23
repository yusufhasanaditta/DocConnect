import { useMemo, useState } from 'react';
import { Ambulance, Bell, Building2, Droplet, FlaskConical, Pill, Search, Siren, Stethoscope, UserRound, Video } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AreaPicker from '../../components/care/AreaPicker';
import { DoctorCard, HospitalCard } from '../../components/care/CareCards';
import CareMap from '../../components/care/CareMap';
import NextVisitCard from '../../components/care/NextVisitCard';
import { LangToggle, ThemeToggle } from '../../components/care/PrefToggles';
import { CARE_DOCTORS, CARE_HOSPITALS } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useHasSidebar } from '../../hooks/useMediaQuery';
import { useNotices } from '../../hooks/useNotices';
import { useLang } from '../../hooks/usePrefs';
import { byAvailability } from '../../lib/careStatus';
import { roadKm } from '../../lib/geo';

const SHOWN = 6;

/** The map is the first thing on screen; everything else slides over it. */
const CareHome = () => {
  const { t, n } = useLang();
  const { view } = useCare();
  const navigate = useNavigate();
  const here = useHere();
  const hasSidebar = useHasSidebar();
  const [active, setActive] = useState<string | null>(null);
  const notices = useNotices().filter((x) => x.kind === 'turn' || x.kind === 'medicine').length;

  const doctors = useMemo(() => [...CARE_DOCTORS].sort(byAvailability(view.presence, here)), [view.presence, here]);
  const hospitals = useMemo(() => [...CARE_HOSPITALS].sort((a, b) => roadKm(here, a) - roadKm(here, b)), [here]);
  const freeNow = doctors.filter((d) => view.presence[d.id].status === 'now').length;

  const services = [
    { to: '/care/search', Icon: Stethoscope, label: t('Doctors', 'ডাক্তার') },
    { to: '/care/search?video=1', Icon: Video, label: t('Video visit', 'ভিডিও ভিজিট') },
    { to: '/care/symptoms', Icon: UserRound, label: t('Which doctor?', 'কোন ডাক্তার?') },
    { to: '/care/search?tab=hospitals', Icon: Building2, label: t('Hospitals', 'হাসপাতাল') },
    { to: '/care/health', Icon: Pill, label: t('Medicine', 'ওষুধ') },
    { to: '/care/health?tab=reports', Icon: FlaskConical, label: t('Reports', 'রিপোর্ট') },
    { to: '/care/ambulance', Icon: Ambulance, label: t('Ambulance', 'অ্যাম্বুলেন্স') },
    { to: '/care/blood', Icon: Droplet, label: t('Blood', 'রক্ত') },
  ];

  return (
    <div className="care-home">
      <div className="care-stage">
        <CareMap doctors={doctors} hospitals={hospitals} active={active} />
      </div>
      <div className="care-over">
        <div className="care-top">
          <button type="button" className="care-searchbar" onClick={() => navigate('/care/search')}>
            <Search size={20} aria-hidden="true" />
            <span>{t('Search doctor, specialty, hospital', 'ডাক্তার, বিভাগ, হাসপাতাল খুঁজুন')}</span>
          </button>
          {hasSidebar ? null : <Link to="/care/notifications" className="care-top-me" aria-label={t('Notifications', 'নোটিফিকেশন')}><Bell size={20} aria-hidden="true" />{notices ? <span className="dot-count">{n(notices)}</span> : null}</Link>}
          {hasSidebar ? null : <Link to="/care/me" className="care-top-me" aria-label={t('Account', 'অ্যাকাউন্ট')}><UserRound size={20} aria-hidden="true" /></Link>}
        </div>
        <div className="care-top-row">
          <AreaPicker />
          {hasSidebar ? null : <><LangToggle /><ThemeToggle /></>}
        </div>

        <div className="care-panel">
          <NextVisitCard />
          <section>
            <h1 className="c-h1">{t('Find care near you', 'কাছেই চিকিৎসা খুঁজুন')}</h1>
            <nav className="service-grid" aria-label={t('Services', 'সেবা')}>
              {services.map(({ to, Icon, label }) => (
                <Link key={to} to={to} className="service"><span><Icon size={24} aria-hidden="true" /></span>{label}</Link>
              ))}
            </nav>
          </section>

          <section>
            <div className="c-head">
              <h2>{t('Available near you', 'কাছে এখন আছেন')}</h2>
              <Link to="/care/search">{t('See all', 'সব দেখুন')}</Link>
            </div>
            <p className="live-line" aria-live="off"><i aria-hidden="true" />{t(`${freeNow} doctors free right now`, `এখন ${n(freeNow)} জন ডাক্তার ফাঁকা আছেন`)}</p>
            <div className="c-list">{doctors.slice(0, SHOWN).map((d) => <DoctorCard key={d.id} doctor={d} onHover={setActive} />)}</div>
          </section>

          <Link to="/care/emergency" className="sos-strip">
            <Siren size={24} aria-hidden="true" />
            <span><strong>{t('Is it an emergency?', 'জরুরি অবস্থা?')}</strong>{t('See the nearest hospital with a free ICU bed', 'আইসিইউ খালি আছে এমন কাছের হাসপাতাল দেখুন')}</span>
          </Link>

          <section>
            <div className="c-head">
              <h2>{t('Hospitals close by', 'কাছের হাসপাতাল')}</h2>
              <Link to="/care/search?tab=hospitals">{t('See all', 'সব দেখুন')}</Link>
            </div>
            <div className="c-list">{hospitals.slice(0, 3).map((h) => <HospitalCard key={h.id} hospital={h} onHover={setActive} />)}</div>
          </section>
          <p className="c-hint">{t('Demo: every doctor, hospital and bed count here is invented.', 'ডেমো: এখানকার সব ডাক্তার, হাসপাতাল ও বেডের সংখ্যা কাল্পনিক।')}</p>
        </div>
      </div>
    </div>
  );
};

export default CareHome;
