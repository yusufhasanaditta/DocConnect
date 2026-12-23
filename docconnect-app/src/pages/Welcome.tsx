import { ArrowRight, ChevronDown, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import WelcomeHero3D from '../components/three/WelcomeHero3D';
import { LangToggle, ThemeToggle } from '../components/care/PrefToggles';
import { useLang } from '../hooks/usePrefs';
import WelcomeSections from '../components/WelcomeSections';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();
  const { t } = useLang();
  const start = () => navigate('/auth/account-type');
  const showMore = () => document.getElementById('for-patients')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <main className="welcome-page scroll-y page-transition">
      <section className="welcome-hero">
        <div className="welcome-prefs"><LangToggle /><ThemeToggle /></div>
        <div className="welcome-header">
          <h1 className="brand-logo">Doc<span>Connect</span></h1>
          <p className="brand-tagline">{t('Patients, doctors and hospitals, connected', 'রোগী, ডাক্তার ও হাসপাতাল এক জায়গায়')}</p>
        </div>

        <div className="welcome-illustration">
          <WelcomeHero3D />
        </div>

        <div className="welcome-content">
          <h2>{t('See which doctor is free near you, right now', 'কাছে কোন ডাক্তার এখন ফাঁকা আছেন দেখুন')}</h2>
          <p className="welcome-lead">
            {t('Book, follow your serial live and leave home on time. Doctors get referrals, shifts and peers in the same network.', 'বুক করুন, লাইভ সিরিয়াল দেখুন, ঠিক সময়ে বের হোন। একই নেটওয়ার্কে ডাক্তাররা পান রেফারেল, শিফট ও সহকর্মী।')}
          </p>

          <div className="welcome-actions">
            <button type="button" className="btn-primary welcome-care" onClick={() => navigate('/care')}><MapPin size={18} aria-hidden="true" /> {t('Find care near me', 'কাছে চিকিৎসা খুঁজুন')}</button>
            <button type="button" className="btn-outline-gray" onClick={start}>{t('I am a doctor or hospital', 'আমি ডাক্তার বা হাসপাতাল')} <ArrowRight size={16} aria-hidden="true" /></button>
            <p className="login-prompt">
              {t('Already on DocConnect?', 'আগে থেকেই আছেন?')}{' '}
              <button type="button" className="text-btn" onClick={() => navigate('/auth/identify')}>
                {t('Log in', 'লগ ইন')}
              </button>
            </p>
          </div>
        </div>
        <button type="button" className="welcome-more" onClick={showMore}>
          {t('See what you can do', 'কী কী করা যায় দেখুন')} <ChevronDown size={16} aria-hidden="true" />
        </button>
      </section>
      <WelcomeSections onStart={start} />
    </main>
  );
};

export default Welcome;
