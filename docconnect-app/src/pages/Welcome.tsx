import { ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import WelcomeHero3D from '../components/three/WelcomeHero3D';
import WelcomeSections from '../components/WelcomeSections';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();
  const start = () => navigate('/auth/account-type');
  const showMore = () => document.getElementById('for-doctors')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <main className="welcome-page scroll-y page-transition">
      <section className="welcome-hero">
        <div className="welcome-header">
          <h1 className="brand-logo">Doc<span>Connect</span></h1>
          <p className="brand-tagline">A professional network{' '}<br />for doctors and hospitals</p>
        </div>

        <div className="welcome-illustration">
          <WelcomeHero3D />
        </div>

        <div className="welcome-content">
          <h2>Your whole practice, in one place</h2>
          <p className="welcome-lead">
            Shifts, pay, renewals and peers. Every doctor is checked against the BMDC register before they can join.
          </p>

          <div className="welcome-actions">
            <button type="button" className="btn-primary" onClick={start}>Get Started</button>
            <p className="login-prompt">
              Already have an account?{' '}
              <button type="button" className="text-btn" onClick={() => navigate('/auth/identify')}>
                Login
              </button>
            </p>
          </div>
        </div>
        <button type="button" className="welcome-more" onClick={showMore}>
          See what you can do <ChevronDown size={16} aria-hidden="true" />
        </button>
      </section>
      <WelcomeSections onStart={start} />
    </main>
  );
};

export default Welcome;
