import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Mail } from 'lucide-react';
import './Auth.css';

const Identify: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier) return;
    
    // Go to the Check Account loading screen
    navigate('/auth/check', { state: { identifier, accountType: location.state?.accountType } });
  };

  return (
    <div className="page-transition">
      <div className="brand-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="brand-logo">Doc<span>Connect</span></h1>
      </div>
      
      <h2 className="auth-title">Get Started</h2>
      <p className="auth-subtitle">Enter your phone number<br/>to continue</p>
      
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
          Next
        </button>
        
        <div className="divider">or continue with</div>
        
        <div className="social-btns">
          <button type="button" className="social-btn">
            <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
          <button type="button" className="social-btn">
            <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg" fill="currentColor"><path d="M17.05 13.92c-.03-2.6 2.11-3.84 2.21-3.9-1.22-1.78-3.11-2.02-3.79-2.05-1.61-.16-3.15.96-3.97.96-.83 0-2.08-.94-3.41-.92-1.73.03-3.32 1-4.22 2.56-1.83 3.17-.47 7.84 1.3 10.4 .87 1.25 1.9 2.65 3.26 2.6 1.3-.06 1.81-.85 3.37-.85 1.56 0 2.02.85 3.39.82 1.4-.03 2.28-1.27 3.13-2.52 1.01-1.46 1.43-2.88 1.45-2.95-.03-.01-2.65-1.02-2.68-4.08zM14.37 3.86c.71-.85 1.19-2.04 1.06-3.23-1.02.04-2.28.68-3.02 1.56-.66.77-1.22 1.98-1.07 3.14 1.13.09 2.31-.62 3.03-1.47z"/></svg>
            Continue with Apple
          </button>
        </div>
        
        <p className="terms-text">
          By continuing, you agree to our<br/>
          <a href="#">Terms & Conditions</a> and <a href="#">Privacy Policy</a>
        </p>
      </form>
    </div>
  );
};

export default Identify;
