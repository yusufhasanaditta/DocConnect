import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PasswordField from '../../components/PasswordField';
import PasswordRules from '../../components/PasswordRules';
import { meetsPasswordRules } from '../../utils/password';

const ForgotPasswordNew = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const identifier = location.state?.identifier || '1712345678';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const canSubmit = meetsPasswordRules(password) && password === confirmPassword;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    navigate('/auth/success', { state: { type: 'password-reset' } });
  };

  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Set new password</h2>
      <p className="auth-subtitle">Create a new password for<br />your account</p>

      <div className="identity-chip">+880 {identifier}</div>

      <form className="auth-form" onSubmit={handleNext}>
        <PasswordField
          id="reset-password"
          label="New Password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
        />
        <PasswordField
          id="reset-confirm-password"
          label="Confirm New Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
        />

        <PasswordRules value={password} />

        <div className="auth-actions">
          <button type="submit" className="btn-primary" disabled={!canSubmit}>
            Reset Password
          </button>
        </div>
      </form>
    </div>
  );
};

export default ForgotPasswordNew;
