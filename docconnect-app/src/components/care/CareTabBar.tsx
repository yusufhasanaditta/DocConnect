import { CalendarCheck, HeartPulse, House, MessageCircle, Siren } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';

/** Help in an emergency is the raised middle button, always one tap away. */
const CareTabBar = () => {
  const { t } = useLang();
  const tab = (to: string, label: string, Icon: typeof House, end = false) => (
    <NavLink to={to} end={end} className="tab">
      <span className="tab-icon"><Icon size={22} aria-hidden="true" /></span>
      <span className="tab-label">{label}</span>
    </NavLink>
  );
  return (
    <nav className="tabbar care-tabs" aria-label={t('Main', 'প্রধান')}>
      {tab('/care', t('Nearby', 'কাছাকাছি'), House, true)}
      {tab('/care/health', t('Health', 'স্বাস্থ্য'), HeartPulse)}
      <NavLink to="/care/emergency" className="sos-tab">
        <Siren size={24} aria-hidden="true" /><span className="sr-only">{t('Emergency', 'জরুরি')}</span>
      </NavLink>
      {tab('/care/visits', t('Visits', 'ভিজিট'), CalendarCheck)}
      {tab('/care/messages', t('Messages', 'বার্তা'), MessageCircle)}
    </nav>
  );
};

export default CareTabBar;
