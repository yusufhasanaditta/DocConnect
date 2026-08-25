import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PasswordField from '../../components/PasswordField';
import PasswordRules from '../../components/PasswordRules';
import { meetsPasswordRules } from '../../utils/password';

const CreatePassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const canSubmit = meetsPasswordRules(password) && password === confirmPassword;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    const accountType = location.state?.accountType;
    navigate(accountType === 'hospital' ? '/auth/hospital-setup/step1' : '/auth/doctor-setup/step1');
  };

  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Create a password</h2>
      <p className="auth-subtitle">Set a strong password for<br />your new account</p>

      <form className="auth-form" onSubmit={handleNext}>
        <PasswordField
          id="new-password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
        />
        <PasswordField
          id="confirm-password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
        />

        <PasswordRules value={password} />

        <div className="auth-actions">
          <button type="submit" className="btn-primary" disabled={!canSubmit}>
            Next
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePassword;
