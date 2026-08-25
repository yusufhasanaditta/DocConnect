import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';

/** The only number treated as an existing account in this demo build. */
const EXISTING_ACCOUNT = '1712345678';

const CheckAccount = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const identifier = location.state?.identifier || '';
  const accountType = location.state?.accountType;

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = identifier === EXISTING_ACCOUNT ? '/auth/password' : '/auth/verify';
      navigate(next, { replace: true, state: { identifier, accountType } });
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigate, identifier, accountType]);

  return (
    <div className="auth-screen page-transition auth-screen--centered">
      <div className="check-spinner" role="status" aria-live="polite">
        <span className="check-spinner-ring" />
        <Search size={32} color="var(--primary-color)" aria-hidden="true" />
      </div>

      <h2 className="auth-title">Checking your account...</h2>
      <p className="auth-subtitle">Please wait a moment</p>
    </div>
  );
};

export default CheckAccount;
