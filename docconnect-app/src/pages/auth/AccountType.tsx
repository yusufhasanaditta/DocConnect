import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Building2 } from 'lucide-react';

const AccountType: React.FC = () => {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<'doctor' | 'hospital' | null>(null);

  const handleSelect = (type: 'doctor' | 'hospital') => {
    setAccountType(type);
    setTimeout(() => navigate('/auth/identify', { state: { accountType: type } }), 300);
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
            boxShadow: accountType === 'doctor' ? '0 8px 16px rgba(255, 106, 19, 0.12)' : 'var(--shadow-sm)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          <div style={{ 
            width: '56px', height: '56px', borderRadius: '14px', 
            background: accountType === 'doctor' ? 'linear-gradient(135deg, var(--primary-color) 0%, #ff823b 100%)' : '#f0f4f8', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            marginRight: '16px', 
            boxShadow: accountType === 'doctor' ? '0 4px 12px rgba(255, 106, 19, 0.3)' : 'none',
            color: accountType === 'doctor' ? 'white' : 'var(--text-light)',
            transition: 'all 0.3s ease'
          }}>
            <Stethoscope size={28} strokeWidth={2} />
          </div>
          <div>
            <h3 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>I am a Doctor</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>Join as a medical professional<br/>to connect with peers</p>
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
            boxShadow: accountType === 'hospital' ? '0 8px 16px rgba(255, 106, 19, 0.12)' : 'var(--shadow-sm)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          <div style={{ 
            width: '56px', height: '56px', borderRadius: '14px', 
            background: accountType === 'hospital' ? 'linear-gradient(135deg, var(--primary-color) 0%, #ff823b 100%)' : '#f0f4f8', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            marginRight: '16px', 
            boxShadow: accountType === 'hospital' ? '0 4px 12px rgba(255, 106, 19, 0.3)' : 'none',
            color: accountType === 'hospital' ? 'white' : 'var(--text-light)',
            transition: 'all 0.3s ease'
          }}>
            <Building2 size={28} strokeWidth={2} />
          </div>
          <div>
            <h3 style={{ fontSize: '17px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>I am a Hospital / Clinic</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>Create an institution account<br/>to recruit professionals</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountType;
