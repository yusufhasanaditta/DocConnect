import { useEffect, useState } from 'react';
import { CarFront, ListChecks, Wallet } from 'lucide-react';
import CareProvider from '../../context/CareProvider';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import DriveHome from './DriveHome';
import DriveSignIn from './DriveSignIn';
import DriveTrips from './DriveTrips';
import '../../styles/app.css';

/** The ambulance driver's own app: go online, take calls, get paid. */
const DriveGate = () => {
  const { t } = useLang();
  const { view, signedIn } = useCare();
  const [tab, setTab] = useState<'drive' | 'trips' | 'money'>('drive');
  useEffect(() => { document.title = t('Driver | DocConnect', 'চালক | ডককানেক্ট'); }, [t]);
  if (!signedIn || view.post?.job !== 'driver') return <DriveSignIn />;
  const tabs = [['drive', CarFront, t('Drive', 'চালান')], ['trips', ListChecks, t('Trips', 'ট্রিপ')], ['money', Wallet, t('Earnings', 'আয়')]] as const;
  return (
    <>
      <main className="drive-main">{tab === 'drive' ? <DriveHome /> : <DriveTrips isMoney={tab === 'money'} />}</main>
      <nav className="tab-bar drive-tabs" aria-label={t('Main', 'প্রধান')}>{tabs.map(([id, Icon, label]) => <button key={id} type="button" className={`tab-item${tab === id ? ' active' : ''}`} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}><Icon size={22} aria-hidden="true" /><span>{label}</span></button>)}</nav>
    </>
  );
};

const DriveApp = () => <CareProvider side="staff"><div className="drive-app care-app"><DriveGate /></div></CareProvider>;

export default DriveApp;
