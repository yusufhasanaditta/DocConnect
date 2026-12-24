import { Building2 } from 'lucide-react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { pagesFor } from '../../components/ops/opsNav';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import Accounts from './Accounts';
import Ambulances from './Ambulances';
import AuditLog from './AuditLog';
import Billing from './Billing';
import FrontDesk from './FrontDesk';
import Lab from './Lab';
import News from './News';
import Overview from './Overview';
import People from './People';
import Pharmacy from './Pharmacy';
import Plans from './Plans';
import QueueScreen from './QueueScreen';
import Setup from './Setup';
import SmsPage from './SmsPage';
import Wards from './Wards';

const PAGES: Record<string, () => React.ReactNode> = {
  '': Overview, front: FrontDesk, screen: QueueScreen, billing: Billing, accounts: Accounts, lab: Lab, pharmacy: Pharmacy, ambulance: Ambulances, wards: Wards, people: People, setup: Setup, plans: Plans, messages: SmsPage, audit: AuditLog,
};

/** The same clinic workspace in three places: staff, hospital and a doctor's
 *  own clinic. Only routes this person's job covers exist at all. */
const OpsRoutes = () => {
  const { t } = useLang();
  const { org, post, base } = useOps();
  if (!org || !post) {
    return <div className="screen"><div className="c-empty"><Building2 size={28} aria-hidden="true" /><h2>{t('No clinic yet', 'এখনো ক্লিনিক নেই')}</h2><p>{t('Open your own clinic from My chambers.', 'আমার চেম্বার থেকে নিজের ক্লিনিক খুলুন।')}</p><Link to="/app/chambers" className="c-btn c-btn--primary">{t('My chambers', 'আমার চেম্বার')}</Link></div></div>;
  }
  return (
    <Routes>
      {pagesFor(post, org).map(({ path }) => { const Page = PAGES[path]; return path ? <Route key={path} path={path} element={<Page />} /> : <Route key="index" index element={<Page />} />; })}
      <Route path="news" element={<News />} />
      <Route path="*" element={<Navigate to={base} replace />} />
    </Routes>
  );
};

export default OpsRoutes;
