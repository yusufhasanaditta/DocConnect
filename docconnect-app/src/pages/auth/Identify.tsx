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
          <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary-color)', fontWeight: 600, borderRight: '1.5px solid var(--border-color)', paddingRight: '12px', zIndex: 2 }}>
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
          <button type="button" className="social-btn" style={{ color: 'var(--primary-color)' }}>
            Continue with Google
          </button>
          <button type="button" className="social-btn" style={{ color: 'var(--primary-color)' }}>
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
