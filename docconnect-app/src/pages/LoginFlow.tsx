import { Navigate, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import Identify from './auth/Identify';
import EnterPassword from './auth/EnterPassword';
import VerifyOTP from './auth/VerifyOTP';
import CreatePassword from './auth/CreatePassword';
import AccountType from './auth/AccountType';
import DoctorSetup from './auth/DoctorSetup';
import HospitalSetup from './auth/HospitalSetup';
import Success from './auth/Success';
import CheckAccount from './auth/CheckAccount';
import ForgotPassword from './auth/ForgotPassword';
import ForgotPasswordVerify from './auth/ForgotPasswordVerify';
import ForgotPasswordNew from './auth/ForgotPasswordNew';
import WelcomeHero3D from '../components/three/WelcomeHero3D';
import { useMediaQuery } from '../hooks/useMediaQuery';
import './auth/Auth.css';

const LoginFlow = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const hasAside = useMediaQuery('(min-width: 900px)');

  // The success screen is terminal; going back into a completed flow is not
  // meaningful, and the account-check screen redirects on its own.
  const showBack =
    !location.pathname.includes('success') && !location.pathname.includes('check');

  return (
    <div className="auth-flow-container">
      {hasAside && (
        <aside className="auth-aside">
          <button type="button" className="brand-logo" onClick={() => navigate('/')}>Doc<span>Connect</span></button>
          <WelcomeHero3D />
          <p>Shifts, pay, renewals and peers for verified doctors, and the hospitals that hire them.</p>
        </aside>
      )}
      <main className="auth-main">
        <div className="auth-content scroll-y">
          <Routes>
            <Route path="identify" element={<Identify />} />
            <Route path="check" element={<CheckAccount />} />
            <Route path="password" element={<EnterPassword />} />
            <Route path="verify" element={<VerifyOTP />} />
            <Route path="create-password" element={<CreatePassword />} />
            <Route path="account-type" element={<AccountType />} />
            <Route path="doctor-setup/*" element={<DoctorSetup />} />
            <Route path="hospital-setup/*" element={<HospitalSetup />} />
            <Route path="success" element={<Success />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="forgot-password/verify" element={<ForgotPasswordVerify />} />
            <Route path="forgot-password/new" element={<ForgotPasswordNew />} />
            <Route path="*" element={<Navigate to="/auth/identify" replace />} />
          </Routes>
        </div>

        {showBack && (
          <div className="auth-footer">
            <button type="button" className="back-pill" onClick={() => navigate(-1)}>
              <ChevronLeft size={16} aria-hidden="true" />
              Go Back
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default LoginFlow;
