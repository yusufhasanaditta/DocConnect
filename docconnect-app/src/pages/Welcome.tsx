import type { FormEvent } from 'react';
import { Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import WelcomeHero3D from '../components/three/WelcomeHero3D';
import { LangToggle, ThemeToggle } from '../components/care/PrefToggles';
import { QueueCard } from '../components/landing/LiveCards';
import { useLang } from '../hooks/usePrefs';
import WelcomeSections from '../components/WelcomeSections';
import './Welcome.css';

const Welcome = () => {
  const navigate = useNavigate();
  const { t } = useLang();
  const find = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get('q')).trim();
    navigate(q ? `/care/search?q=${encodeURIComponent(q)}` : '/care');
  };
  const jump = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const links: [string, string][] = [['for-patients', t('Patients', 'রোগী')], ['for-doctors', t('Doctors', 'ডাক্তার')], ['for-clinics', t('Clinics', 'ক্লিনিক')], ['pricing', t('Pricing', 'মূল্য')]];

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
        <section className="hero">
          <div className="land-in">
            <div className="hero-text">
              <h1>{t('Know your doctor is in before you leave home', 'ডাক্তার আছেন জেনে তবেই বের হোন')}</h1>
              <p>{t('Find who is sitting near you, take a serial and follow it live.', 'কাছে কে বসছেন দেখুন, সিরিয়াল নিন, লাইভ দেখুন।')}</p>
              <form className="hero-search" role="search" onSubmit={find}>
                <Search size={22} aria-hidden="true" />
                <input name="q" type="search" aria-label={t('Doctor, symptom or area', 'ডাক্তার, সমস্যা বা এলাকা')} placeholder={t('Doctor, symptom or area', 'ডাক্তার, সমস্যা বা এলাকা')} autoComplete="off" />
                <button type="submit" className="c-btn c-btn--primary">{t('Find', 'খুঁজুন')}</button>
              </form>
              <div className="hero-links"><Link to="/care">{t('See the map', 'ম্যাপ দেখুন')}</Link><Link to="/auth/account-type">{t('I work in health care', 'আমি স্বাস্থ্যসেবায় কাজ করি')}</Link></div>
            </div>
            <div className="hero-art"><WelcomeHero3D /><QueueCard /></div>
          </div>
        </section>
        <WelcomeSections />
      </main>
    </div>
  );
};

export default Welcome;
