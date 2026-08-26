import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';

type SuccessKind = 'registration' | 'verification' | 'login' | 'password-reset';

const Success = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const type = (location.state?.type || 'login') as SuccessKind;
  const accountType = location.state?.accountType;
  // Registration and login both land in the panel for the account type.
  const home = accountType === 'hospital' ? '/hospital' : '/app';
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Stagger the copy in just after the icon lands.
    const timer = setTimeout(() => setShowContent(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const content = {
    registration: {
      title: 'Welcome to\nDocConnect!',
      subtitle:
        'Your account has been created successfully.\n\nYou can now explore, connect and grow with the community.',
      btn: 'Go to Home',
      action: () => navigate(home),
    },
    verification: {
      title: 'Phone number\nverified!',
      subtitle: 'Your number has been verified successfully',
      btn: 'Continue',
      action: () => navigate('/auth/create-password', { state: { accountType } }),
    },
    login: {
      title: 'Login\nSuccessful!',
      subtitle: 'Welcome back to DocConnect.',
      btn: 'Go to Home',
      action: () => navigate(home),
    },
    'password-reset': {
      title: 'Password Reset\nSuccessful!',
      subtitle: 'You can now login with your\nnew password',
      btn: 'Back to Login',
      action: () => navigate('/auth/identify'),
    },
  }[type];

  return (
    <div className="auth-screen page-transition auth-screen--centered">
      <div className="success-icon-container">
        <span className="ripple ripple-1" />
        <span className="ripple ripple-2" />
        <span className="success-circle">
          <Check size={48} strokeWidth={3} color="white" aria-hidden="true" />
        </span>
      </div>

      <div className={`success-body${showContent ? ' is-visible' : ''}`}>
        <h2 className="auth-title success-title">{content.title}</h2>
        <p className="auth-subtitle success-subtitle">{content.subtitle}</p>

        <div className="success-action">
          <button type="button" className="btn-primary" onClick={content.action}>
            {content.btn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Success;
