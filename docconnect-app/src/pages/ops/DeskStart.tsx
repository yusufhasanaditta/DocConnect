import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LangToggle, ThemeToggle } from '../../components/care/PrefToggles';
import { AREAS, AREA_IDS } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { errorText } from '../../lib/careErrors';

/** Staff sign-in, and the form that opens a new clinic or hospital. Whoever
 *  fills it in becomes its main admin. */
const DeskStart = () => {
  const { t, p } = useLang();
  const { auth, mode, signedIn } = useCare();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const isNew = params.has('new');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const show = (next: boolean) => { setError(''); setParams(next ? { new: '1' } : {}, { replace: true }); };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await auth(isNew ? 'org' : 'login', Object.fromEntries(new FormData(e.currentTarget)));
      navigate('/desk', { replace: true });
    } catch (x) {
      setError(p(errorText(x)));
      setBusy(false);
    }
  };

  return (
    <div className="screen ops desk-start">
      <div className="ops-body ops-start">
        <header className="ops-top"><Link to="/" className="brand-logo">Doc<span>Connect</span></Link><div className="c-inline"><LangToggle /><ThemeToggle /></div></header>
        <form className="c-card c-form" onSubmit={submit}>
          <h1 className="c-h1">{isNew ? t('Open a clinic or hospital', 'ক্লিনিক বা হাসপাতাল খুলুন') : t('Staff sign in', 'স্টাফ সাইন ইন')}</h1>
          <div className="seg" role="group" aria-label={t('Account', 'অ্যাকাউন্ট')}>
            <button type="button" aria-pressed={!isNew} onClick={() => show(false)}>{t('Sign in', 'সাইন ইন')}</button>
            <button type="button" aria-pressed={isNew} onClick={() => show(true)}>{t('New clinic', 'নতুন ক্লিনিক')}</button>
          </div>
          {mode === 'local' ? <p className="ops-note">{t('No server is running, so accounts are off. The sample clinic still works.', 'সার্ভার চালু নেই, তাই অ্যাকাউন্ট বন্ধ। নমুনা ক্লিনিক চলবে।')}</p> : null}
          {isNew ? (
            <>
              <label className="c-field"><span>{t('Clinic or hospital name', 'ক্লিনিক বা হাসপাতালের নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={80} autoComplete="organization" /></label>
              <div className="two-col">
                <label className="c-field"><span>{t('Kind', 'ধরন')}</span><select className="form-input" name="kind"><option value="clinic">{t('Clinic', 'ক্লিনিক')}</option><option value="hospital">{t('Hospital', 'হাসপাতাল')}</option></select></label>
                <label className="c-field"><span>{t('Area', 'এলাকা')}</span><select className="form-input" name="area">{AREA_IDS.map((a) => <option key={a} value={a}>{p(AREAS[a].name)}</option>)}</select></label>
              </div>
              <label className="c-field"><span>{t('Your name', 'আপনার নাম')}</span><input className="form-input" name="owner" required minLength={2} maxLength={60} autoComplete="name" /></label>
            </>
          ) : null}
          <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" title={t('11 digits, starting with 01', '০১ দিয়ে শুরু ১১ সংখ্যা')} autoComplete="tel-national" /></label>
          <label className="c-field"><span>{t('Password, 8 characters or more', 'পাসওয়ার্ড, অন্তত ৮ অক্ষর')}</span><input className="form-input" name="password" type="password" required minLength={8} maxLength={200} autoComplete={isNew ? 'new-password' : 'current-password'} /></label>
          {error ? <p className="field-error" role="alert">{error}</p> : null}
          <button type="submit" className="c-btn c-btn--primary c-btn--block" disabled={busy}>{busy ? t('One moment', 'একটু অপেক্ষা করুন') : isNew ? t('Open it, I am the main admin', 'খুলুন, আমি প্রধান অ্যাডমিন') : t('Sign in', 'সাইন ইন')}</button>
          <p className="c-hint">{isNew ? t('DocConnect checks a new clinic before patients can book. Your team can start setting up at once.', 'রোগীরা বুক করার আগে ডককানেক্ট ক্লিনিক যাচাই করে। আপনার দল এখনই সাজাতে পারে।') : t('Your admin gives you the first password.', 'প্রথম পাসওয়ার্ড আপনার অ্যাডমিন দেবেন।')}</p>
        </form>
        {signedIn ? <Link to="/desk" className="c-btn c-btn--quiet">{t('Look around the sample clinic instead', 'আগে নমুনা ক্লিনিক ঘুরে দেখুন')}</Link> : null}
      </div>
    </div>
  );
};

export default DeskStart;
