import { useState, type FormEvent, type ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import CareProvider from '../../context/CareProvider';
import { useCare } from '../../context/careContext';
import ForgotSheet from '../account/ForgotSheet';
import { usePrefs } from '../../hooks/usePrefs';
import { errorText } from '../../lib/careErrors';

const SignIn = () => {
  const { auth } = useCare();
  const { lang } = usePrefs();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try { await auth('login', form); } catch (err) { setError(errorText(err)[lang === 'bn' ? 1 : 0]); }
    setBusy(false);
  };
  return (
    <main className="ad-gate">
      <form onSubmit={submit}>
        <span className="ad-gate-mark"><ShieldCheck size={26} aria-hidden="true" /></span>
        <h1>Platform admin</h1>
        <p>Approve hospitals, clinics and pharmacies. Hospital staff sign in on the <Link to="/desk/start">clinic desk</Link> instead.</p>
        <label className="ad-field">Mobile number<input className="ad-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" autoComplete="username" /></label>
        <label className="ad-field">Password<input className="ad-input" name="password" type="password" required minLength={8} autoComplete="current-password" /></label>
        {error ? <p className="ad-gate-error" role="alert">{error}</p> : null}
        <button type="submit" className="ad-btn ad-btn--primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setForgot(true)}>Forgot password?</button>
      </form>
      {forgot ? <ForgotSheet onClose={() => setForgot(false)} /> : null}
    </main>
  );
};

const Door = ({ children }: { children: ReactNode }) => (useCare().signedIn ? children : <SignIn />);

/** Nothing of the panel is drawn for somebody who is not signed in. The sample
 *  site signs visitors in by itself, because its data is invented. */
const AdminGate = ({ children }: { children: ReactNode }) => <CareProvider side="super"><Door>{children}</Door></CareProvider>;

export default AdminGate;
