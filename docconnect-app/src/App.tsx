import { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Welcome from './pages/Welcome';
import NotFound from './pages/NotFound';
import RouteSkeleton from './components/shared/RouteSkeleton';

const LoginFlow = lazy(() => import('./pages/LoginFlow'));
const CareApp = lazy(() => import('./pages/care/CareApp'));
const DoctorApp = lazy(() => import('./pages/doctor/DoctorApp'));
const HospitalApp = lazy(() => import('./pages/hospital/HospitalApp'));
const DeskApp = lazy(() => import('./pages/ops/DeskApp'));
const NearbyApp = lazy(() => import('./pages/nearby/NearbyApp'));
const DriveApp = lazy(() => import('./pages/drive/DriveApp'));
const Verify = lazy(() => import('./pages/Verify'));
const AdminApp = lazy(() => import('./pages/admin/AdminApp'));

/** Everything uses the whole window. Only a scanned verification page and a
 *  missing page stay a card, because they hold a single short answer. */
const rootClass = (pathname: string) => {
  if (pathname.startsWith('/admin')) return 'admin-root';
  if (pathname === '/' || /^\/(app|hospital|auth|care|desk|nearby|drive)(\/|$)/.test(pathname)) return 'app-container app-container--wide';
  return 'app-container';
};

function App() {
  const { pathname } = useLocation();

  return (
    <div className={rootClass(pathname)}>
      <Suspense fallback={<RouteSkeleton />}>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/auth/*" element={<LoginFlow />} />
          <Route path="/care/*" element={<CareApp />} />
          <Route path="/app/*" element={<DoctorApp />} />
          <Route path="/hospital/*" element={<HospitalApp />} />
          <Route path="/desk/*" element={<DeskApp />} />
          <Route path="/nearby" element={<NearbyApp />} />
          <Route path="/drive/*" element={<DriveApp />} />
          <Route path="/verify/:bmdc" element={<Verify />} />
          <Route path="/admin/*" element={<AdminApp />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
