import { useState, type FormEvent } from 'react';
import { Ambulance, Building2, Hospital, Pill } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import ForgotSheet from '../../components/account/ForgotSheet';
import { LangToggle, ThemeToggle } from '../../components/care/PrefToggles';
import { homeOf } from '../../components/ops/opsNav';
import { AREAS, AREA_IDS } from '../../data/careData';
import { JOBS, MODULES, MODULE_IDS, MODULE_PRICE, ORG_KINDS, PLANS, priceOf } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { DEMO_STAFF } from '../../lib/clinicSeed';
import { errorText } from '../../lib/careErrors';
import type { Module, OrgKind } from '../../lib/clinicTypes';

const KIND_ICON = { clinic: Building2, hospital: Hospital, pharmacy: Pill, ambulance: Ambulance } as const;
const KINDS = Object.keys(KIND_ICON) as OrgKind[];

/** Staff sign-in, and the form that opens a new organisation. Whoever fills it
 *  in becomes its main admin and makes everybody else's sign-in. */
const DeskStart = () => {
  const { t, p, money } = useLang();
  const { auth, mode } = useCare();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const asked = params.get('kind') as OrgKind;
  const isNew = params.has('new') || KINDS.includes(asked);
  const kind = KINDS.includes(asked) ? asked : 'hospital';
  const [modules, setModules] = useState<Module[]>(MODULE_IDS);
  const [user, setUser] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);
  const hasParts = kind === 'clinic' || kind === 'hospital';
  const show = (next: boolean, k: OrgKind = kind) => { setError(''); setParams(next ? { new: '1', kind: k } : {}, { replace: true }); };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const view = await auth(isNew ? 'org' : 'login', { ...Object.fromEntries(form), ...(isNew ? { kind, ...(hasParts ? { modules } : {}) } : {}) });
      navigate(isNew ? '/desk' : homeOf(view?.post?.job), { replace: true });
    } catch (x) {
      setError(p(errorText(x)));
      setBusy(false);
    }
  };

  return (
    <div className="screen ops desk-start">
      <div className="ops-body ops-start">
        <header className="ops-top"><Link to="/" className="brand-logo">Doc<span>Connect</span></Link><div className="c-inline"><LangToggle /><ThemeToggle /></div></header>
        <h1 className="c-h1">{isNew ? t('Open your workspace', 'আপনার ওয়ার্কস্পেস খুলুন') : t('Staff sign in', 'স্টাফ সাইন ইন')}</h1>
        <div className="seg" role="group" aria-label={t('Account', 'অ্যাকাউন্ট')}>
          <button type="button" aria-pressed={!isNew} onClick={() => show(false)}>{t('Sign in', 'সাইন ইন')}</button>
          <button type="button" aria-pressed={isNew} onClick={() => show(true)}>{t('Register', 'নিবন্ধন')}</button>
        </div>
        <form key={isNew ? 'new' : 'in'} className="c-card c-form" onSubmit={submit}>
          {isNew ? (
            <>
              <div className="kind-grid" role="group" aria-label={t('What are you opening?', 'কী খুলছেন?')}>
                {KINDS.map((k) => { const Icon = KIND_ICON[k]; return <button key={k} type="button" aria-pressed={k === kind} onClick={() => show(true, k)}><Icon size={22} aria-hidden="true" /><strong>{p(ORG_KINDS[k])}</strong></button>; })}
              </div>
              <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={80} autoComplete="organization" /></label>
              <label className="c-field"><span>{kind === 'clinic' ? t('Licence number, or your BMDC number', 'লাইসেন্স নম্বর বা আপনার বিএমডিসি নম্বর') : kind === 'hospital' ? t('Hospital licence number (DGHS)', 'হাসপাতাল লাইসেন্স নম্বর (ডিজিএইচএস)') : kind === 'pharmacy' ? t('Drug licence number', 'ড্রাগ লাইসেন্স নম্বর') : t('Trade licence number', 'ট্রেড লাইসেন্স নম্বর')}</span><input className="form-input" name="regNo" required minLength={4} maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9 .\/\-]*" autoComplete="off" /><small>{t('A person checks this before patients can find you.', 'রোগীরা খুঁজে পাওয়ার আগে একজন এটি যাচাই করবেন।')}</small></label>
              <label className="c-field"><span>{t('Area', 'এলাকা')}</span><select className="form-input" name="area">{AREA_IDS.map((a) => <option key={a} value={a}>{p(AREAS[a].name)}</option>)}</select></label>
              {hasParts ? (
                <fieldset><legend>{t('Take only the parts you need', 'যতটুকু দরকার ততটুকু নিন')}</legend>
                  {MODULE_IDS.map((m) => <label key={m} className="c-switch"><span>{p(MODULES[m])}<small className="c-sub"> +{money(MODULE_PRICE[m])}</small></span><input type="checkbox" checked={modules.includes(m)} onChange={() => setModules(modules.includes(m) ? modules.filter((x) => x !== m) : [...modules, m])} /></label>)}
                </fieldset>
              ) : null}
              <p className="total"><span>{t('A month, sample price', 'মাসে, নমুনা দাম')}</span><b>{money(priceOf(kind, hasParts ? modules : []))}</b></p>
              <p className="c-hint">{p(PLANS[kind].note)}. {t('Nothing is charged: no payment gateway is connected.', 'কোনো টাকা কাটা হয় না: পেমেন্ট গেটওয়ে যুক্ত নেই।')}</p>
              <label className="c-field"><span>{t('Your name', 'আপনার নাম')}</span><input className="form-input" name="owner" required minLength={2} maxLength={60} autoComplete="name" /></label>
              <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" title={t('11 digits, starting with 01', '০১ দিয়ে শুরু ১১ সংখ্যা')} autoComplete="tel-national" /></label>
            </>
          ) : <label className="c-field"><span>{t('Sign-in name', 'সাইন ইন নাম')}</span><input className="form-input" name="user" required maxLength={80} value={user} onChange={(e) => setUser(e.target.value)} placeholder="name@hospital.com" autoCapitalize="none" spellCheck={false} autoComplete="username" /></label>}
          <label className="c-field"><span>{t('Password, 8 characters or more', 'পাসওয়ার্ড, অন্তত ৮ অক্ষর')}</span><input className="form-input" name="password" type="password" required minLength={8} maxLength={72} autoComplete={isNew ? 'new-password' : 'current-password'} /></label>
          {error ? <p className="field-error" role="alert">{error}</p> : null}
          <button type="submit" className="c-btn c-btn--primary c-btn--block" disabled={busy}>{busy ? t('One moment', 'একটু অপেক্ষা করুন') : isNew ? t('Open it, I am the main owner', 'খুলুন, আমি প্রধান মালিক') : t('Sign in', 'সাইন ইন')}</button>
          {isNew ? mode === 'local' ? <p className="ops-note">{t('This site runs without a server, so what you open here lives in this browser until you close it.', 'এই সাইট সার্ভার ছাড়া চলছে, তাই এখানে যা খুলবেন তা ব্রাউজার বন্ধ করা পর্যন্ত থাকবে।')}</p> : null
            : <><button type="button" className="c-btn c-btn--quiet" disabled={mode === 'local'} onClick={() => setForgot(true)}>{t('Forgot password?', 'পাসওয়ার্ড ভুলে গেছেন?')}</button><p className="c-hint">{t('Your admin gives you the name and first password.', 'নাম ও প্রথম পাসওয়ার্ড আপনার অ্যাডমিন দেবেন।')}</p></>}
        </form>
        {isNew ? null : (
          <details className="c-card">
            <summary><strong>{t('Try a sample job', 'নমুনা পদ দেখুন')}</strong></summary>
            <p className="c-sub">{t('Pick one, then type any password of 8 characters or more. Works only while sample accounts are on.', 'একটি বেছে ৮ বা বেশি অক্ষরের যেকোনো পাসওয়ার্ড দিন। শুধু নমুনা অ্যাকাউন্ট চালু থাকলে চলে।')}</p>
            <ul className="queue-list">{DEMO_STAFF.map((x) => <li key={x.id}><button type="button" className="queue-talk" onClick={() => setUser(x.username)}><span><strong>{p(JOBS[x.job].name)}</strong><small>{x.username}</small></span></button></li>)}</ul>
          </details>
        )}
        {forgot ? <ForgotSheet isStaff onClose={() => setForgot(false)} /> : null}
      </div>
    </div>
  );
};

export default DeskStart;
