import { itemDrug } from '../../lib/medicine';
import { useMemo, useState } from 'react';
import { Ambulance, Bell, ChevronRight, Droplet, FlaskConical, Hospital, Pill, Search, Siren, Stethoscope, Store, UserRound, Video } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AreaPicker from '../../components/care/AreaPicker';
import { DoctorCard } from '../../components/care/CareCards';
import CareMap from '../../components/care/CareMap';
import MyNow from '../../components/care/MyNow';
import NextVisitCard from '../../components/care/NextVisitCard';
import { LangToggle, ThemeToggle } from '../../components/care/PrefToggles';
import { PlaceCard, PlaceSheet } from '../../components/places/PlaceCard';
import { CARE_DOCTORS, CARE_HOSPITALS } from '../../data/careData';
import { drugName } from '../../data/drugs';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useHasSidebar, useIsDesktop } from '../../hooks/useMediaQuery';
import { useMedicine } from '../../hooks/useMedicine';
import { useNotices } from '../../hooks/useNotices';
import { usePlaces } from '../../hooks/usePlaces';
import { useLang } from '../../hooks/usePrefs';
import { byAvailability } from '../../lib/careStatus';
import { roadKm } from '../../lib/geo';
import type { Place } from '../../lib/places';

const SHOWN = 5;

/** What people open the app for, in thumb reach; the map follows below, or
 *  sits beside it where there is room. */
const CareHome = () => {
  const { t, n, time } = useLang();
  const { view } = useCare();
  const navigate = useNavigate();
  const here = useHere();
  const hasSidebar = useHasSidebar();
  const isDesktop = useIsDesktop();
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState<Place>();
  const { next, doses, taken } = useMedicine();
  const { list } = usePlaces('hospitals');
  const notices = useNotices().filter((x) => x.kind === 'turn' || x.kind === 'medicine' || x.kind === 'refill').length;

  const { lat, lng } = here;
  const doctors = useMemo(() => [...CARE_DOCTORS].sort(byAvailability(view.presence, { lat, lng })), [view.presence, lat, lng]);
  const real = useMemo(() => (list ?? []).filter((x) => x.kind !== 'clinic' && x.kind !== 'diagnostic' && x.kind !== 'centre').map((place) => ({ place, km: roadKm({ lat, lng }, place) })).sort((a, b) => a.km - b.km).slice(0, 4), [list, lat, lng]);
  const freeNow = doctors.filter((d) => view.presence[d.id].status === 'now').length;
  const nextDrug = next && itemDrug(next.item);
  const map = <CareMap doctors={doctors} hospitals={CARE_HOSPITALS} active={active} />;

  const small = [
    { to: '/care/search?video=1', Icon: Video, label: t('Video visit', 'ভিডিও ভিজিট') },
    { to: '/care/places', Icon: Hospital, label: t('Hospitals', 'হাসপাতাল') },
    { to: '/care/places?show=pharmacies', Icon: Store, label: t('Pharmacy', 'ফার্মেসি') },
    { to: '/care/health?tab=reports', Icon: FlaskConical, label: t('Reports', 'রিপোর্ট') },
    { to: '/care/health', Icon: Pill, label: t('Medicine', 'ওষুধ') },
    { to: '/care/blood', Icon: Droplet, label: t('Blood', 'রক্ত') },
  ];

  return (
    <div className="hub">
      <div className="hub-main">
        <header className="hub-top">
          <div className="hub-bar">
            <AreaPicker />
            {hasSidebar ? null : <><LangToggle /><ThemeToggle /></>}
            <Link to="/care/notifications" className="hub-round" aria-label={t('Notifications', 'নোটিফিকেশন')}><Bell size={20} aria-hidden="true" />{notices ? <span className="dot-count">{n(notices)}</span> : null}</Link>
            {hasSidebar ? null : <Link to="/care/me" className="hub-round" aria-label={t('Account', 'অ্যাকাউন্ট')}><UserRound size={20} aria-hidden="true" /></Link>}
          </div>
          <h1>{t('What do you need today?', 'আজ কী দরকার?')}</h1>
          <button type="button" className="care-searchbar" onClick={() => navigate('/care/search')}><Search size={20} aria-hidden="true" /><span>{t('Doctor, problem or hospital', 'ডাক্তার, সমস্যা বা হাসপাতাল')}</span></button>
        </header>

        <div className="hub-body">
          <nav className="hub-tiles" aria-label={t('Services', 'সেবা')}>
            <Link to="/care/search" className="hub-tile hub-tile--doctor"><Stethoscope size={30} aria-hidden="true" /><strong>{t('Book a doctor', 'ডাক্তার বুক করুন')}</strong><small>{t(`${freeNow} free now`, `এখন ${n(freeNow)} জন ফাঁকা`)}</small></Link>
            <Link to="/care/symptoms" className="hub-tile hub-tile--which"><UserRound size={30} aria-hidden="true" /><strong>{t('Which doctor?', 'কোন ডাক্তার?')}</strong><small>{t('Start from the problem', 'সমস্যা দিয়ে শুরু')}</small></Link>
            <Link to="/care/ambulance" className="hub-tile hub-tile--ride"><Ambulance size={30} aria-hidden="true" /><strong>{t('Ambulance', 'অ্যাম্বুলেন্স')}</strong><small>{t('Track it on a map', 'মানচিত্রে দেখুন')}</small></Link>
            <Link to="/care/emergency" className="hub-tile hub-tile--sos"><Siren size={30} aria-hidden="true" /><strong>{t('Emergency', 'জরুরি')}</strong><small>{t('999 and family', '৯৯৯ ও পরিবার')}</small></Link>
          </nav>
          <nav className="hub-row" aria-label={t('More services', 'আরও সেবা')}>{small.map(({ to, Icon, label }) => <Link key={label} to={to}><span><Icon size={23} aria-hidden="true" /></span>{label}</Link>)}</nav>

          <MyNow />
          <NextVisitCard />
          {next && nextDrug ? <Link to="/care/health" className="hub-dose"><Pill size={22} aria-hidden="true" /><span><strong>{drugName(nextDrug)}</strong><small>{time(next.time)}, {t(`${taken} of ${doses.length} taken today`, `আজ ${n(doses.length)}টির ${n(taken)}টি খাওয়া হয়েছে`)}</small></span><ChevronRight size={20} aria-hidden="true" /></Link> : null}

          {isDesktop ? null : <div className="hub-map">{map}</div>}

          <section>
            <div className="c-head"><h2>{t('Doctors near you', 'কাছের ডাক্তার')}</h2><Link to="/care/search">{t('See all', 'সব দেখুন')}</Link></div>
            <div className="c-list">{doctors.slice(0, SHOWN).map((d) => <DoctorCard key={d.id} doctor={d} onHover={setActive} />)}</div>
          </section>
          <section>
            <div className="c-head"><h2>{t('Hospitals near you', 'কাছের হাসপাতাল')}</h2><Link to="/care/places">{t('See all', 'সব দেখুন')}</Link></div>
            <div className="c-list">{list ? real.map(({ place, km }) => <PlaceCard key={place.id} place={place} km={km} onOpen={setOpen} />) : [1, 2].map((i) => <span key={i} className="skeleton skeleton--card" />)}</div>
          </section>
          <p className="c-hint">{t('Doctors and bed counts are samples. The hospital list is real, from OpenStreetMap, and not verified by us.', 'ডাক্তার ও বেডের সংখ্যা নমুনা। হাসপাতালের তালিকা আসল, OpenStreetMap থেকে নেওয়া, আমরা যাচাই করিনি।')}</p>
        </div>
      </div>
      {isDesktop ? <aside className="hub-side">{map}</aside> : null}
      {open ? <PlaceSheet place={open} km={roadKm(here, open)} onClose={() => setOpen(undefined)} /> : null}
    </div>
  );
};

export default CareHome;
