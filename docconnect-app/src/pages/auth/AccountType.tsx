import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Building } from 'lucide-react';

const AccountType: React.FC = () => {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<'doctor' | 'hospital' | null>(null);

  const handleSelect = (type: 'doctor' | 'hospital') => {
    setAccountType(type);
    if (type === 'doctor') {
      setTimeout(() => navigate('/auth/doctor-setup/step1'), 300);
    } else {
      // Navigate to hospital setup later
      setTimeout(() => navigate('/auth/success', { state: { type: 'registration' } }), 300);
    }
  };

  return (
    <div className="page-transition">
      <h2 className="auth-title">I am creating account as</h2>
      <p className="auth-subtitle">Choose the option that best<br/>describes you</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div 
          className="account-type-card"
          onClick={() => handleSelect('doctor')}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '20px',
            border: `2px solid ${accountType === 'doctor' ? 'var(--primary-color)' : 'var(--border-color)'}`,
            borderRadius: '16px',
            marginBottom: '16px',
            cursor: 'pointer',
            backgroundColor: accountType === 'doctor' ? 'var(--primary-light)' : 'white',
            boxShadow: accountType === 'doctor' ? '0 4px 12px rgba(255, 106, 19, 0.1)' : 'var(--shadow-sm)',
            transition: 'all 0.3s ease'
          }}
        >
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginRight: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            👨‍⚕️
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>I am a Doctor</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>Create account as medical professional</p>
          </div>
        </div>

        <div 
          className="account-type-card"
          onClick={() => handleSelect('hospital')}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '20px',
            border: `2px solid ${accountType === 'hospital' ? 'var(--primary-color)' : 'var(--border-color)'}`,
            borderRadius: '16px',
            marginBottom: '32px',
            cursor: 'pointer',
            backgroundColor: accountType === 'hospital' ? 'var(--primary-light)' : 'white',
            boxShadow: accountType === 'hospital' ? '0 4px 12px rgba(255, 106, 19, 0.1)' : 'var(--shadow-sm)',
            transition: 'all 0.3s ease'
          }}
        >
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginRight: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            🏥
          </div>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>I am a Hospital / Clinic</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>Create account for hospital or institution</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountType;
