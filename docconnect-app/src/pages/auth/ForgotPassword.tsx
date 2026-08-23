import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User } from 'lucide-react';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState(location.state?.identifier || '');

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier) return;
    
    navigate('/auth/forgot-password/verify', { state: { identifier } });
  };

  return (
    <div className="page-transition">
      <h2 className="auth-title">Forgot Password?</h2>
      <p className="auth-subtitle">Enter your phone number<br/>to reset password</p>
      
      <form className="auth-form" onSubmit={handleNext}>
        <div className="form-group" style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', fontWeight: 600, borderRight: '1.5px solid var(--border-color)', paddingRight: '12px', zIndex: 2 }}>
            <svg width="24" height="16" viewBox="0 0 24 16" style={{ borderRadius: '2px' }}>
              <rect width="24" height="16" fill="#006a4e"/>
              <circle cx="11" cy="8" r="5" fill="#f42a41"/>
            </svg>
            <span>+880</span>
          </div>
          <input
            type="tel"
            className="form-input"
            style={{ paddingLeft: '110px' }}
            placeholder="1712 345678"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value.replace(/[^0-9]/g, ''))}
            maxLength={10}
          />
        </div>
        
        <button type="submit" className="btn-primary" disabled={identifier.length !== 10}>
          Send OTP
        </button>
        
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '24px' }}>
          <button 
            type="button" 
            className="text-btn"
            style={{ color: 'var(--primary-color)' }}
            onClick={() => navigate('/auth/identify')}
          >
            Back to Login
          </button>
        </div>
      </form>
    </div>
  );
};

export default ForgotPassword;
