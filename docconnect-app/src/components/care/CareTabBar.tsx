import { CalendarCheck, HeartPulse, House, Siren } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import FloatTabs from '../shared/FloatTabs';
import type { NavGroup } from '../shared/Sidebar';
import { useLang } from '../../hooks/usePrefs';

/** Help in an emergency is the middle button, always one tap away. */
const CareTabBar = ({ groups, onSearch }: { groups: NavGroup[]; onSearch: () => void }) => {
  const { t } = useLang();
  return (
    <FloatTabs
      groups={groups} onSearch={onSearch}
      tabs={[
        { to: '/care', label: t('Home', 'হোম'), Icon: House, end: true },
        { to: '/care/health', label: t('Health', 'স্বাস্থ্য'), Icon: HeartPulse, also: ['/care/rx/', '/care/report/', '/care/paper/', '/care/costs', '/care/vaccines', '/care/questions', '/care/share', '/care/medicines'] },
        { to: '/care/visits', label: t('Visits', 'ভিজিট'), Icon: CalendarCheck, also: ['/care/call/', '/care/book/'] },
      ]}
      center={<NavLink to="/care/emergency" className="is-sos" aria-label={t('Emergency', 'জরুরি')}><Siren size={25} aria-hidden="true" /></NavLink>}
    />
  );
};

export default CareTabBar;
