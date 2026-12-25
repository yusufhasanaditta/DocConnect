import { Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Welcome from './pages/Welcome';
import NotFound from './pages/NotFound';
import RouteSkeleton from './components/shared/RouteSkeleton';
import ErrorBoundary from './components/shared/ErrorBoundary';
import { lazyPage } from './lib/lazyPage';
import { trackView } from './lib/track';

const LoginFlow = lazyPage(() => import('./pages/LoginFlow'));
const CareApp = lazyPage(() => import('./pages/care/CareApp'));
const DoctorApp = lazyPage(() => import('./pages/doctor/DoctorApp'));
const HospitalApp = lazyPage(() => import('./pages/hospital/HospitalApp'));
const DeskApp = lazyPage(() => import('./pages/ops/DeskApp'));
const NearbyApp = lazyPage(() => import('./pages/nearby/NearbyApp'));
const DriveApp = lazyPage(() => import('./pages/drive/DriveApp'));
const Verify = lazyPage(() => import('./pages/Verify'));
const Shared = lazyPage(() => import('./pages/Shared'));
const PublicApp = lazyPage(() => import('./pages/public/PublicApp'));
const AdminApp = lazyPage(() => import('./pages/admin/AdminApp'));

/** Everything uses the whole window. Only a scanned verification page and a
 *  missing page stay a card, because they hold a single short answer. */
const rootClass = (pathname: string) => {
  if (pathname.startsWith('/admin')) return 'admin-root';
  if (pathname === '/' || /^\/(app|hospital|auth|care|desk|nearby|drive|s|places?|doctor|claim|download|faq)(\/|$)/.test(pathname)) return 'app-container app-container--wide';
  return 'app-container';
};

function App() {
  const { pathname } = useLocation();
  useEffect(() => { trackView(pathname); }, [pathname]);

  return (
    <div className={rootClass(pathname)}>
      <ErrorBoundary place={pathname}>
      <Suspense fallback={<RouteSkeleton />}>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/auth/*" element={<LoginFlow />} />
          <Route path="/care/*" element={<CareApp />} />
          <Route path="/app/*" element={<DoctorApp />} />
          <Route path="/hospital/*" element={<HospitalApp />} />
          <Route path="/desk/*" element={<DeskApp />} />
          <Route path="/nearby" element={<NearbyApp />} />
          <Route path="/places" element={<PublicApp page="districts" />} />
          <Route path="/places/:district" element={<PublicApp page="district" />} />
          <Route path="/place/:slug" element={<PublicApp page="place" />} />
          <Route path="/doctor/:slug" element={<PublicApp page="doctor" />} />
          <Route path="/claim" element={<PublicApp page="claim" />} />
          <Route path="/download" element={<PublicApp page="download" />} />
          <Route path="/faq" element={<PublicApp page="faq" />} />
          <Route path="/drive/*" element={<DriveApp />} />
          <Route path="/verify/:bmdc" element={<Verify />} />
          <Route path="/s" element={<Shared />} />
          <Route path="/admin/*" element={<AdminApp />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      </ErrorBoundary>
    </div>
  );
}

export default App;
