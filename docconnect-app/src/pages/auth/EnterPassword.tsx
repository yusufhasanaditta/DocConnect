import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PasswordField from '../../components/PasswordField';
import SocialAuthButtons from '../../components/SocialAuthButtons';

const EnterPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState('');

  const identifier = location.state?.identifier || '1712345678';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    navigate('/auth/success', { state: { type: 'login', accountType: location.state?.accountType } });
  };

  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Welcome back!</h2>
      <p className="auth-subtitle">Enter your password to continue your account</p>

      <div className="identity-row">
        <span className="identity-value">+880 {identifier}</span>
        <button type="button" className="text-btn" onClick={() => navigate('/auth/identify')}>
          Change
        </button>
      </div>

      <form className="auth-form" onSubmit={handleLogin}>
        <PasswordField
          id="current-password"
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <div className="form-row-end">
          <button
            type="button"
            className="text-btn"
            onClick={() => navigate('/auth/forgot-password', { state: { identifier } })}
          >
            Forgot password?
          </button>
        </div>

        <button type="submit" className="btn-primary" disabled={!password}>
          Login
        </button>

        <div className="divider">or continue with</div>

        <SocialAuthButtons />
      </form>
    </div>
  );
};

export default EnterPassword;
