import { useState, type FormEvent } from 'react';
import { Ambulance } from 'lucide-react';
import { Link } from 'react-router-dom';
import ForgotSheet from '../../components/account/ForgotSheet';
import { LangToggle, ThemeToggle } from '../../components/care/PrefToggles';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { errorText } from '../../lib/careErrors';

const SAMPLES = [['seed-s-liton', 'Liton', 'Jatra Ambulance'], ['seed-s-kabir', 'Kabir', 'Nodi General Hospital']] as const;

const DriveSignIn = () => {
  const { t, p } = useLang();
  const { auth, mode } = useCare();
  const [forgot, setForgot] = useState(false);
  const [error, setError] = useState('');
  const run = (path: 'login' | 'demo', body: object) => { setError(''); auth(path, body).catch((x) => setError(p(errorText(x)))); };
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); run('login', Object.fromEntries(new FormData(e.currentTarget))); };
  return (
    <main className="drive-sign">
      <header className="ops-top"><Link to="/" className="brand-logo">Doc<span>Connect</span></Link><div className="c-inline"><LangToggle /><ThemeToggle /></div></header>
      <span className="drive-mark"><Ambulance size={34} aria-hidden="true" /></span>
      <h1>{t('Drive an ambulance', 'অ্যাম্বুলেন্স চালান')}</h1>
      <form className="c-form" onSubmit={submit}>
        <label className="c-field"><span>{t('Sign-in name', 'সাইন ইন নাম')}</span><input className="form-input" name="user" required autoCapitalize="none" autoComplete="username" spellCheck={false} placeholder="liton@jatraambulance.com" /></label>
        <label className="c-field"><span>{t('Password', 'পাসওয়ার্ড')}</span><input className="form-input" name="password" type="password" required minLength={8} autoComplete="current-password" /></label>
        {error ? <p className="field-error" role="alert">{error}</p> : null}
        <button type="submit" className="c-btn c-btn--primary c-btn--block">{t('Sign in', 'সাইন ইন')}</button>
        <button type="button" className="c-btn c-btn--quiet" disabled={mode === 'local'} onClick={() => setForgot(true)}>{t('Forgot password?', 'পাসওয়ার্ড ভুলে গেছেন?')}</button>
      </form>
      {forgot ? <ForgotSheet isStaff onClose={() => setForgot(false)} /> : null}
      <div className="drive-samples"><p className="c-sub">{t('Or look around as a sample driver', 'অথবা নমুনা চালক হিসেবে দেখুন')}</p>{SAMPLES.map(([id, name, org]) => <button key={id} type="button" className="c-btn c-btn--soft" onClick={() => run('demo', { as: id })}>{name}, {org}</button>)}</div>
      <p className="c-hint">{t('Your service gives you the name and password. New service? ', 'নাম ও পাসওয়ার্ড আপনার সার্ভিস দেবে। নতুন সার্ভিস? ')}<Link to="/desk/start?new=1&kind=ambulance">{t('Register it', 'নিবন্ধন করুন')}</Link></p>
    </main>
  );
};

export default DriveSignIn;
