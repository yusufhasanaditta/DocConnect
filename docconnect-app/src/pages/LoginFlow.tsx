import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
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
import './auth/Auth.css';

const LoginFlow = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // The success screen is terminal; going back into a completed flow is not
  // meaningful, and the account-check screen redirects on its own.
  const showBack =
    !location.pathname.includes('success') && !location.pathname.includes('check');

  return (
    <div className="auth-flow-container">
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
    </div>
  );
};

export default LoginFlow;
