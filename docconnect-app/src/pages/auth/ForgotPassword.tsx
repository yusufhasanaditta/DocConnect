import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PhoneField, { PHONE_LENGTH } from '../../components/PhoneField';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState(location.state?.identifier || '');

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (identifier.length !== PHONE_LENGTH) return;
    navigate('/auth/forgot-password/verify', { state: { identifier } });
  };

  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Forgot Password?</h2>
      <p className="auth-subtitle">Enter your phone number<br />to reset password</p>

      <form className="auth-form" onSubmit={handleNext}>
        <PhoneField value={identifier} onChange={setIdentifier} />

        <button type="submit" className="btn-primary" disabled={identifier.length !== PHONE_LENGTH}>
          Send OTP
        </button>

        <div className="form-row-center">
          <button type="button" className="text-btn" onClick={() => navigate('/auth/identify')}>
            Back to Login
          </button>
        </div>
      </form>
    </div>
  );
};

export default ForgotPassword;
