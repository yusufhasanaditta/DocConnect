import { useState, type FormEvent } from 'react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import ForgotSheet from '../account/ForgotSheet';
import { errorText } from '../../lib/careErrors';

const PHONE = '01[3-9][0-9]{8}';

/** Opens or signs in to a patient account. A guest keeps what they booked. */
const AccountForm = () => {
  const { t, p } = useLang();
  const { auth } = useCare();
  const toast = useToast();
  const [isNew, setIsNew] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError('');
    try {
      await auth(isNew ? 'signup' : 'login', body);
      toast(isNew ? t('Account ready', 'অ্যাকাউন্ট তৈরি') : t('Signed in', 'সাইন ইন হয়েছে'));
    } catch (x) {
      setError(p(errorText(x)));
      setBusy(false);
    }
  };

  return (
    <>
    <form className="c-form" onSubmit={submit}>
      <div className="seg" role="group" aria-label={t('Account', 'অ্যাকাউন্ট')}>
        <button type="button" aria-pressed={isNew} onClick={() => setIsNew(true)}>{t('New account', 'নতুন অ্যাকাউন্ট')}</button>
        <button type="button" aria-pressed={!isNew} onClick={() => setIsNew(false)}>{t('Sign in', 'সাইন ইন')}</button>
      </div>
      {isNew ? <label className="c-field"><span>{t('Your name', 'আপনার নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={60} autoComplete="name" /></label> : null}
      <label className="c-field"><span>{isNew ? t('Mobile number', 'মোবাইল নম্বর') : t('Mobile number or sign-in name', 'মোবাইল নম্বর বা সাইন ইন নাম')}</span>{isNew ? <input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern={PHONE} placeholder="01XXXXXXXXX" title={t('11 digits, starting with 01', '০১ দিয়ে শুরু ১১ সংখ্যা')} autoComplete="tel-national" /> : <input className="form-input" name="phone" required minLength={3} maxLength={30} autoCapitalize="none" spellCheck={false} autoComplete="username" />}</label>
      <label className="c-field"><span>{t('Password, 8 characters or more', 'পাসওয়ার্ড, অন্তত ৮ অক্ষর')}</span><input className="form-input" name="password" type="password" required minLength={8} maxLength={200} autoComplete={isNew ? 'new-password' : 'current-password'} /></label>
      {isNew ? null : <button type="button" className="c-btn c-btn--quiet" onClick={() => setForgot(true)}>{t('Forgot password?', 'পাসওয়ার্ড ভুলে গেছেন?')}</button>}
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      <button type="submit" className="c-btn c-btn--primary c-btn--block" disabled={busy}>{busy ? t('One moment', 'একটু অপেক্ষা করুন') : isNew ? t('Create account', 'অ্যাকাউন্ট খুলুন') : t('Sign in', 'সাইন ইন')}</button>
    </form>
    {forgot ? <ForgotSheet onClose={() => setForgot(false)} /> : null}
    </>
  );
};

export default AccountForm;
