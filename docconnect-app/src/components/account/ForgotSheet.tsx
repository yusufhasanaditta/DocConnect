import { useState, type FormEvent } from 'react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { errorText } from '../../lib/careErrors';
import Sheet from '../doctor/Sheet';

/** A code by text message, then a new password. The code is never on this screen. */
const ForgotSheet = ({ isStaff, onClose }: { isStaff?: boolean; onClose: () => void }) => {
  const { t, p } = useLang();
  const { ask, auth } = useCare();
  const toast = useToast();
  const [name, setName] = useState('');
  const [via, setVia] = useState<'sms' | 'simulated'>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<unknown>) => { setBusy(true); setError(''); try { await work(); } catch (x) { setError(p(errorText(x))); } setBusy(false); };
  const send = () => run(async () => setVia((await ask<{ via: 'sms' | 'simulated' }>('forgot', { phone: name })).via));
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!via) send();
    else run(async () => { await auth('forgot/new', { phone: name, code: f.code, password: f.password }); toast(t('Password changed. You are signed in', 'পাসওয়ার্ড বদলেছে। আপনি সাইন ইন আছেন')); onClose(); });
  };
  return (
    <Sheet title={t('Forgot your password?', 'পাসওয়ার্ড ভুলে গেছেন?')} onClose={onClose} footer={<button type="submit" form="forgot" className="c-btn c-btn--primary c-btn--block" disabled={busy}>{via ? t('Save the new password', 'নতুন পাসওয়ার্ড রাখুন') : t('Send me a code', 'কোড পাঠান')}</button>}>
      <form id="forgot" className="c-form" onSubmit={submit}>
        <label className="c-field"><span>{isStaff ? t('Sign-in name', 'সাইন ইন নাম') : t('Mobile number or sign-in name', 'মোবাইল নম্বর বা সাইন ইন নাম')}</span><input className="form-input" required minLength={3} maxLength={80} value={name} readOnly={Boolean(via)} onChange={(e) => setName(e.target.value.trim())} autoCapitalize="none" spellCheck={false} autoComplete="username" /></label>
        {via ? (
          <>
            <p className="ops-note" role="status">{t('If this account exists, a 6 digit code is on its way to its mobile number. It lasts 5 minutes.', 'অ্যাকাউন্টটি থাকলে তার মোবাইল নম্বরে ৬ সংখ্যার কোড যাচ্ছে। ৫ মিনিট চলবে।')}{via === 'simulated' ? ` ${t('Demo: no SMS service is connected, so the message is only in the platform admin’s message list.', 'ডেমো: এসএমএস সেবা যুক্ত নেই, তাই বার্তাটি শুধু প্ল্যাটফর্ম অ্যাডমিনের বার্তার তালিকায় আছে।')}` : ''}</p>
            <label className="c-field"><span>{t('Code from the message', 'বার্তার কোড')}</span><input className="form-input" name="code" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" /></label>
            <label className="c-field"><span>{t('New password, 8 characters or more', 'নতুন পাসওয়ার্ড, অন্তত ৮ অক্ষর')}</span><input className="form-input" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
            <button type="button" className="c-btn c-btn--quiet" disabled={busy} onClick={send}>{t('Send again, after a minute', 'এক মিনিট পর আবার পাঠান')}</button>
          </>
        ) : null}
        {error ? <p className="field-error" role="alert">{error}</p> : null}
        <p className="c-hint">{isStaff ? t('No mobile number on your account? Your admin can make a new password.', 'অ্যাকাউন্টে মোবাইল নম্বর নেই? আপনার অ্যাডমিন নতুন পাসওয়ার্ড দিতে পারবেন।') : t('No phone with you? Reception can check who you are and give a new password.', 'ফোন সঙ্গে নেই? রিসেপশন আপনাকে যাচাই করে নতুন পাসওয়ার্ড দিতে পারবে।')}</p>
      </form>
    </Sheet>
  );
};

export default ForgotSheet;
