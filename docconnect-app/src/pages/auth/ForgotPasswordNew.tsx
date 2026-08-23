import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, Check } from 'lucide-react';

const ForgotPasswordNew: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const identifier = location.state?.identifier || '1712345678';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (password && password === confirmPassword) {
      navigate('/auth/success', { state: { type: 'password-reset' } });
    }
  };

  return (
    <div className="page-transition">
      <h2 className="auth-title">Set new password</h2>
      <p className="auth-subtitle" style={{ marginBottom: '24px' }}>Create a new password for<br/>your account</p>
      
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', backgroundColor: '#f1f3f5', borderRadius: '24px', color: 'var(--text-primary)', fontWeight: 600 }}>
          <span style={{ fontSize: '14px' }}>+880 {identifier}</span>
        </div>
      </div>
      
      <form className="auth-form" onSubmit={handleNext}>
        <div className="form-group">
          <label className="form-label">New Password</label>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex', alignItems: 'center', pointerEvents: 'none', zIndex: 10 }}>
              <Lock size={20} strokeWidth={2} />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              className="form-input"
              style={{ paddingLeft: '52px', paddingRight: '52px' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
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
        </div>

        <div className="form-group">
          <label className="form-label">Confirm New Password</label>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex', alignItems: 'center', pointerEvents: 'none', zIndex: 10 }}>
              <Lock size={20} strokeWidth={2} />
            </div>
            <input
              type={showConfirmPassword ? "text" : "password"}
              className="form-input"
              style={{ paddingLeft: '52px', paddingRight: '52px' }}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••••••"
              maxLength={16}
            />
            <button
              type="button"
              style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex', alignItems: 'center', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', zIndex: 10 }}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff size={20} strokeWidth={2} /> : <Eye size={20} strokeWidth={2} />}
            </button>
          </div>
        </div>
        
        <div style={{ marginBottom: '32px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success-color)', fontSize: '13px' }}>
            <Check size={16} /> At least 8 characters
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success-color)', fontSize: '13px' }}>
            <Check size={16} /> One uppercase letter
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success-color)', fontSize: '13px' }}>
            <Check size={16} /> One number or symbol
          </div>
        </div>
        
        <button type="submit" className="btn-primary" disabled={!password || password !== confirmPassword}>
          Reset Password
        </button>
      </form>
    </div>
  );
};

export default ForgotPasswordNew;
