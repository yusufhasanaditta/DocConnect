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

      {!location.pathname.includes('success') && (
        <div style={{ padding: '12px 16px 24px', display: 'flex', justifyContent: 'center' }}>
          <button 
            onClick={handleBack}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '6px', 
              color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500,
              padding: '8px 16px', borderRadius: '20px', 
              backgroundColor: 'var(--secondary-color)', transition: 'all 0.2s'
            }}
          >
            <ChevronLeft size={16} />
            Go Back
          </button>
        </div>
      )}
    </div>
  );
};

export default LoginFlow;
