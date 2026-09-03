import { Routes, Route, useLocation } from 'react-router-dom';
import Welcome from './pages/Welcome';
import LoginFlow from './pages/LoginFlow';
import DoctorApp from './pages/doctor/DoctorApp';
import HospitalApp from './pages/hospital/HospitalApp';
import AdminApp from './pages/admin/AdminApp';

function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <div className={isAdmin ? 'admin-root' : 'app-container'}>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/auth/*" element={<LoginFlow />} />
        <Route path="/app/*" element={<DoctorApp />} />
        <Route path="/hospital/*" element={<HospitalApp />} />
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </div>
  );
}

export default App;
