import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Lock, Eye, EyeOff } from 'lucide-react';

const EnterPassword: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const identifier = location.state?.identifier || '1712345678';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    
    // Simulate login success -> Go to Success or directly to Dashboard
    navigate('/auth/success', { state: { type: 'login' } });
  };

  return (
    <div className="page-transition">
      <h2 className="auth-title">Welcome back!</h2>
      <p className="auth-subtitle">Enter your password to continue your account</p>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', fontWeight: 600 }}>
            <span style={{ fontSize: '15px' }}>+880 {identifier}</span>
          </div>
        </div>
        <button 
          className="text-btn"
          onClick={() => navigate('/auth/identify')}
        >
          Change
        </button>
      </div>
      
      <form className="auth-form" onSubmit={handleLogin}>
        <div className="form-group" style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex', alignItems: 'center', pointerEvents: 'none', zIndex: 10 }}>
            <Lock size={20} strokeWidth={2} />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            className="form-input"
            style={{ paddingLeft: '52px', paddingRight: '52px' }}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={16}
          />
          <button
            type="button"
            style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex', alignItems: 'center', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', zIndex: 10 }}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} strokeWidth={2} /> : <Eye size={20} strokeWidth={2} />}
          </button>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
          <button type="button" className="text-btn" onClick={() => navigate('/auth/forgot-password', { state: { identifier } })}>Forgot password?</button>
        </div>
        
        <button type="submit" className="btn-primary" disabled={!password}>
          Login
        </button>
        
        <div className="divider">or continue with</div>
        
        <div className="social-btns">
          <button type="button" className="btn-outline-gray">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>
          
          <button type="button" className="btn-outline-gray">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.05 16.57a10.94 10.94 0 0 1-2.43 3.65c-.88.94-1.76 1.87-2.8 1.9-1.01.03-1.36-.6-2.5-.6-1.15 0-1.53.6-2.48.63-1.02.03-1.98-.98-2.77-1.93a11.1 11.1 0 0 1-2.4-3.65c-1.02-3.08-.22-5.71 1.35-7.1 1.25-1.1 2.8-1.35 3.92-1.35 1.13 0 1.93.42 2.62.8.69.37.93.53 1.34.53.4 0 .69-.2 1.34-.56.64-.35 1.54-.83 2.85-.8 1.48.04 2.68.56 3.46 1.45-2.9 1.5-2.4 5.38.5 6.43zM15.1 4.75c.67-.84 1.1-1.97.93-3.13-1.1.06-2.28.78-3.04 1.67-.6.7-1.14 1.87-.93 2.97 1.18.11 2.37-.67 3.04-1.51z" fill="#000000"/>
            </svg>
            Continue with Apple
          </button>
        </div>
      </form>
    </div>
  );
};

export default EnterPassword;
