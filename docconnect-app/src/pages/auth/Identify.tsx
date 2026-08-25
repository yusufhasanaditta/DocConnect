import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import PhoneField, { PHONE_LENGTH } from '../../components/PhoneField';
import SocialAuthButtons from '../../components/SocialAuthButtons';
import './Auth.css';

const Identify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (identifier.length !== PHONE_LENGTH) return;
    navigate('/auth/check', { state: { identifier, accountType: location.state?.accountType } });
  };

  return (
    <div className="auth-screen page-transition">
      <div className="brand-header">
        <h1 className="brand-logo">Doc<span>Connect</span></h1>
      </div>

      <h2 className="auth-title">Get Started</h2>
      <p className="auth-subtitle">Enter your phone number<br />to continue</p>

      <form className="auth-form" onSubmit={handleNext}>
        <PhoneField value={identifier} onChange={setIdentifier} />

        <button type="submit" className="btn-primary" disabled={identifier.length !== PHONE_LENGTH}>
          Next
        </button>

        <div className="divider">or continue with</div>

        <SocialAuthButtons />

        <p className="terms-text">
          By continuing, you agree to our<br />
          <a href="#terms">Terms &amp; Conditions</a> and <a href="#privacy">Privacy Policy</a>
        </p>
      </form>
    </div>
  );
};

export default Identify;
