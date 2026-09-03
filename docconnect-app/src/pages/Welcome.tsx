import { useNavigate } from 'react-router-dom';
import { Building2, Stethoscope, Users } from 'lucide-react';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="welcome-page page-transition">
      <div className="welcome-header">
        <h1 className="brand-logo">Doc<span>Connect</span></h1>
        <p className="brand-tagline">A professional network<br />for doctors and hospitals</p>
      </div>

      <div className="welcome-illustration">
        <div className="illustration-circle">
          <span className="floating-icon icon-1"><Stethoscope aria-hidden="true" /></span>
          <span className="floating-icon icon-2"><Building2 aria-hidden="true" /></span>
          <span className="floating-icon icon-3"><Users aria-hidden="true" /></span>
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=480&h=480&auto=format&fit=crop"
            alt="A doctor in a white coat"
            className="doctor-img"
            width={480}
            height={480}
            decoding="async"
          />
        </div>
      </div>

      <div className="welcome-content">
        <h2>Connect. Collaborate. Grow.</h2>
        <p className="welcome-lead">
          Join thousands of verified doctors and hospitals across the country.
        </p>

        <div className="welcome-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate('/auth/account-type')}
          >
            Get Started
          </button>

          <p className="login-prompt">
            Already have an account?{' '}
            <button type="button" className="text-btn" onClick={() => navigate('/auth/identify')}>
              Login
            </button>
          </p>

          <p className="login-prompt" style={{ marginTop: 4 }}>
            <button type="button" className="text-btn" onClick={() => navigate('/admin')}>
              Super Admin console
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
