import { Link } from 'react-router-dom';
import { LangToggle, ThemeToggle } from '../components/care/PrefToggles';
import Story from '../components/landing/Story';
import WelcomeSections from '../components/WelcomeSections';
import { useLang } from '../hooks/usePrefs';
import './Welcome.css';

const Welcome = () => {
  const { t } = useLang();
  const jump = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const links: [string, string][] = [['near', t('Near me', 'কাছে')], ['for-doctors', t('Doctors', 'ডাক্তার')], ['for-clinics', t('Hospitals', 'হাসপাতাল')], ['pricing', t('Pricing', 'মূল্য')]];
  return (
    <div className="welcome-page scroll-y">
      <header className="land-nav">
        <div className="land-in">
          <strong className="brand-logo">Doc<span>Connect</span></strong>
          <nav aria-label={t('On this page', 'এই পাতায়')}>{links.map(([id, label]) => <button key={id} type="button" onClick={jump(id)}>{label}</button>)}</nav>
          <div className="land-prefs"><LangToggle /><ThemeToggle /><Link to="/auth/identify" className="land-login">{t('Log in', 'লগ ইন')}</Link></div>
        </div>
      </header>
      <main>
        <Story />
        <WelcomeSections />
      </main>
    </div>
  );
};

export default Welcome;
