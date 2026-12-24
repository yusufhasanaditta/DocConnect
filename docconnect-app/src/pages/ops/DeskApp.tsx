import { useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import AppShell from '../../components/shared/AppShell';
import Sidebar from '../../components/shared/Sidebar';
import { commandsFromNav } from '../../components/shared/commands';
import DeskTabBar from '../../components/ops/DeskTabBar';
import RolePick from '../../components/ops/RolePick';
import { pagesFor } from '../../components/ops/opsNav';
import { ORG_TONES } from '../../data/plans';
import CareProvider from '../../context/CareProvider';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import DeskStart from './DeskStart';
import OpsRoutes from './OpsRoutes';

const NO_BAR = [/^\/desk\/screen$/];

const DeskShell = () => {
  const { t, p } = useLang();
  const { org, post } = useOps();
  const pages = useMemo(() => pagesFor(post, org), [post, org]);
  const nav = useMemo(() => [{ label: t('Work', 'কাজ'), items: pages.map((x) => ({ to: x.path ? `/desk/${x.path}` : '/desk', label: p(x.label), Icon: x.Icon, end: true })) }], [pages, t, p]);
  return (
    <AppShell
      className="care-app desk-app"
      nav={nav}
      commands={commandsFromNav(nav)}
      ownBottomBar={NO_BAR}
      sidebar={(openSearch) => (
        <Sidebar groups={nav} badges={{}} onSearch={openSearch}
          action={<p className="ops-org desk-org"><span className="ops-mark" style={{ background: ORG_TONES[org.tone] }} aria-hidden="true">{org.name[0]}</span><strong>{org.name}</strong></p>}
          account={<RolePick />}
        />
      )}
      tabBar={(openSearch) => <DeskTabBar groups={nav} onSearch={openSearch} />}
      inbox={null}
    >
      <OpsRoutes />
    </AppShell>
  );
};

/** Signed out, or opening a new clinic: the start page. Otherwise the desk. */
const DeskGate = () => {
  const { signedIn, view } = useCare();
  const { pathname } = useLocation();
  if (pathname === '/desk/start') return <div className="doctor-app care-app"><DeskStart /></div>;
  return signedIn && view.post ? <DeskShell /> : <Navigate to="/desk/start" replace />;
};

const DeskApp = () => <CareProvider side="staff"><DeskGate /></CareProvider>;

export default DeskApp;
