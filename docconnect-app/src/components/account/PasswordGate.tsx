import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { errorText } from '../../lib/careErrors';
import { LangToggle, ThemeToggle } from '../care/PrefToggles';

/** New password twice, and the old one unless it was only a temporary one. */
export const PasswordForm = ({ isFirst, onDone }: { isFirst?: boolean; onDone?: () => void }) => {
  const { t, p } = useLang();
  const { auth } = useCare();
  const toast = useToast();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (f.password !== f.again) { setError(t('The two passwords are not the same.', 'দুটি পাসওয়ার্ড এক নয়।')); return; }
    setBusy(true);
    setError('');
    try { await auth('password', { old: f.old, password: f.password }); toast(t('Password changed', 'পাসওয়ার্ড বদলেছে')); onDone?.(); } catch (x) { setError(p(errorText(x))); }
    setBusy(false);
  };
  return (
    <form className="c-form" onSubmit={submit}>
      {isFirst ? null : <label className="c-field"><span>{t('Password now', 'এখনকার পাসওয়ার্ড')}</span><input className="form-input" name="old" type="password" required autoComplete="current-password" /></label>}
      <label className="c-field"><span>{t('New password, 8 characters or more', 'নতুন পাসওয়ার্ড, অন্তত ৮ অক্ষর')}</span><input className="form-input" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
      <label className="c-field"><span>{t('Type it again', 'আবার লিখুন')}</span><input className="form-input" name="again" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <button type="submit" className="c-btn c-btn--primary c-btn--block" disabled={busy}>{busy ? t('One moment', 'একটু অপেক্ষা করুন') : t('Save my password', 'পাসওয়ার্ড রাখুন')}</button>
    </form>
  );
};

/** Stands in front of every app until a temporary password is replaced. The
 *  server refuses everything else in the meantime. */
const PasswordGate = () => {
  const { t } = useLang();
  const { view, auth } = useCare();
  return (
    <main className="pass-gate care-app">
      <div className="c-card c-form">
        <div className="c-inline"><KeyRound size={26} aria-hidden="true" /><span className="c-inline"><LangToggle /><ThemeToggle /></span></div>
        <h1 className="c-h1">{t('Choose your own password', 'নিজের পাসওয়ার্ড দিন')}</h1>
        <p className="c-body">{t(`Hello ${view.me.name}. The one you were given works only once, because somebody else has seen it.`, `${view.me.name}, আপনাকে দেওয়া পাসওয়ার্ডটি শুধু একবারের জন্য, কারণ সেটি অন্য কেউ দেখেছেন।`)}</p>
        <PasswordForm isFirst />
        <button type="button" className="c-btn c-btn--quiet" onClick={() => auth('logout')}>{t('Sign out', 'সাইন আউট')}</button>
      </div>
    </main>
  );
};

export default PasswordGate;
