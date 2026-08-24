import React from 'react';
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

const LoginFlow: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="auth-flow-container">
      {/* Conditionally render header based on current route if needed */}
      <div className="nav-header">
        <button className="back-btn" onClick={handleBack}>
          <ChevronLeft size={28} />
        </button>
      </div>
      
      <div className="auth-content">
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
    </div>
  );
};

export default LoginFlow;
