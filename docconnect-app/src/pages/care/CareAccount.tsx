import { useState, type FormEvent } from 'react';
import { Bell, Building2, ChevronRight, ClipboardList, HeartPulse, LogOut, Stethoscope, Ticket, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PasswordForm } from '../../components/account/PasswordGate';
import AccountForm from '../../components/care/AccountForm';
import { careDoctor, careHospital } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang, usePrefs } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { REFERRAL_STEP } from '../../lib/careStatus';
import { uidOf } from '../../lib/person';
import { setPrefs, type Prefs } from '../../lib/prefs';

const CareAccount = () => {
  const { t, p } = useLang();
  const prefs = usePrefs();
  const toast = useToast();
  const { view, mode, signedIn, act, auth } = useCare();
  const [code, setCode] = useState('');
  const isGuest = !signedIn || view.me.id.startsWith('guest-');

  const claim = async (e: FormEvent) => {
    e.preventDefault();
    if (await act({ type: 'referral.claim', code: code.trim() })) { setCode(''); toast(t('Referral added', 'রেফারেল যুক্ত হয়েছে')); }
  };
  const themes: [Prefs['theme'], string][] = [['system', t('Same as device', 'ডিভাইস অনুযায়ী')], ['light', t('Light', 'হালকা')], ['dark', t('Dark', 'গাঢ়')]];

  return (
    <div className="screen care-screen">
      <div className="care-pad account-grid">
        <h1 className="c-h1">{isGuest || mode === 'local' ? t('Account', 'অ্যাকাউন্ট') : view.me.name}</h1>
        <p className="uid-card"><small>{t('Your DocConnect ID', 'আপনার ডককানেক্ট আইডি')}</small><b>{uidOf(view.me.id)}</b><span>{t('Give this at a desk instead of spelling your name.', 'ডেস্কে নামের বদলে এটি বলুন।')}</span></p>
        <section className="c-card">
          {mode === 'local' ? (
            <>
              <h2 className="c-h2">{t('Trying it as a guest', 'অতিথি হিসেবে দেখছেন')}</h2>
              <p className="c-body">{t('This copy runs inside your browser with sample data, so there are no accounts. Bookings stay on this device.', 'এই সংস্করণ নমুনা তথ্য নিয়ে আপনার ব্রাউজারেই চলে, তাই অ্যাকাউন্ট নেই। বুকিং এই ডিভাইসেই থাকে।')}</p>
            </>
          ) : isGuest ? (
            <>
              <h2 className="c-h2">{signedIn ? t('Keep your visits on every device', 'সব ডিভাইসে ভিজিট রাখুন') : t('Sign in', 'সাইন ইন')}</h2>
              <AccountForm />
            </>
          ) : (
            <>
              <h2 className="c-h2">{t('Signed in', 'সাইন ইন করা আছে')}</h2>
              <p className="c-body">{t('Your visits and records follow you to any device you sign in on.', 'যে ডিভাইসে সাইন ইন করবেন, সেখানেই ভিজিট ও রেকর্ড পাবেন।')}</p>
              {view.accounts[0]?.username ? <p className="c-sub">{t('Sign-in name', 'সাইন ইন নাম')}: <b>{view.accounts[0].username}</b></p> : null}
              <details><summary>{t('Change my password', 'পাসওয়ার্ড বদলান')}</summary><PasswordForm /></details>
              <button type="button" className="c-btn c-btn--soft" onClick={() => auth('logout').catch(() => toast(t('Could not sign out. Try again', 'সাইন আউট হয়নি। আবার চেষ্টা করুন')))}><LogOut size={17} aria-hidden="true" /> {t('Sign out', 'সাইন আউট')}</button>
            </>
          )}
        </section>

        <section className="c-card">
          <h2 className="c-h2">{t('My things', 'আমার সব')}</h2>
          <Link to="/care/health" className="c-link-row"><HeartPulse size={18} aria-hidden="true" /><span><strong>{t('My health', 'আমার স্বাস্থ্য')}</strong><small>{t('Medicine times, prescriptions and reports', 'ওষুধের সময়, প্রেসক্রিপশন ও রিপোর্ট')}</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
          <Link to="/care/family" className="c-link-row"><UsersRound size={18} aria-hidden="true" /><span><strong>{t('Family and emergency card', 'পরিবার ও জরুরি কার্ড')}</strong></span><ChevronRight size={18} aria-hidden="true" /></Link>
          <Link to="/care/notifications" className="c-link-row"><Bell size={18} aria-hidden="true" /><span><strong>{t('Notifications', 'নোটিফিকেশন')}</strong></span><ChevronRight size={18} aria-hidden="true" /></Link>
        </section>

        <section className="c-card">
          <h2 className="c-h2">{t('Referral from a doctor', 'ডাক্তারের রেফারেল')}</h2>
          <form className="claim" onSubmit={claim}>
            <label className="c-field"><span>{t('Code on the slip', 'স্লিপের কোড')}</span><input className="form-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="DC-XXXXXX" maxLength={20} required autoComplete="off" /></label>
            <button type="submit" className="c-btn c-btn--soft" disabled={!code.trim() || !signedIn}>{t('Add', 'যুক্ত করুন')}</button>
          </form>
          {view.referrals.map((r) => {
            const to = careDoctor(r.toId);
            const step = r.steps.at(-1)!.step;
            return to ? <Link key={r.id} to={step === 'accepted' || step === 'sent' ? `/care/book/${to.id}` : `/care/doctor/${to.id}`} className="c-link-row"><Ticket size={18} aria-hidden="true" /><span><strong>{p(to.name)}</strong><small>{r.code}, {p(REFERRAL_STEP[step])}</small></span><ChevronRight size={18} aria-hidden="true" /></Link> : null;
          })}
        </section>

        <section className="c-card">
          <h2 className="c-h2">{t('Language', 'ভাষা')}</h2>
          <div className="seg" role="group" aria-label={t('Language', 'ভাষা')}>
            <button type="button" aria-pressed={prefs.lang === 'en'} onClick={() => setPrefs({ lang: 'en' })} lang="en">English</button>
            <button type="button" aria-pressed={prefs.lang === 'bn'} onClick={() => setPrefs({ lang: 'bn' })} lang="bn">বাংলা</button>
          </div>
          <h2 className="c-h2">{t('Colours', 'রং')}</h2>
          <div className="seg" role="group" aria-label={t('Colours', 'রং')}>
            {themes.map(([id, label]) => <button key={id} type="button" aria-pressed={prefs.theme === id} onClick={() => setPrefs({ theme: id })}>{label}</button>)}
          </div>
        </section>

        {view.following.length ? (
          <section className="c-card">
            <h2 className="c-h2">{t('Following', 'অনুসরণ করছেন')}</h2>
            {view.following.map((id) => {
              const d = careDoctor(id);
              const h = careHospital(id);
              return d || h ? <Link key={id} to={d ? `/care/doctor/${id}` : `/care/hospital/${id}`} className="c-link-row">{d ? <Stethoscope size={18} aria-hidden="true" /> : <Building2 size={18} aria-hidden="true" />}<span><strong>{p((d ?? h)!.name)}</strong></span><ChevronRight size={18} aria-hidden="true" /></Link> : null;
            })}
          </section>
        ) : null}

        <section className="c-card">
          <h2 className="c-h2">{t('Work in health care?', 'স্বাস্থ্যসেবায় কাজ করেন?')}</h2>
          <Link to="/app" className="c-link-row"><Stethoscope size={18} aria-hidden="true" /><span><strong>{t('Doctor app', 'ডাক্তার অ্যাপ')}</strong><small>{t('Queue, referrals, network and jobs', 'রোগীর লাইন, রেফারেল, নেটওয়ার্ক ও চাকরি')}</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
          <Link to="/desk" className="c-link-row"><ClipboardList size={18} aria-hidden="true" /><span><strong>{t('Clinic staff', 'ক্লিনিকের কর্মী')}</strong><small>{t('Front desk, lab, pharmacy and ambulance', 'ফ্রন্ট ডেস্ক, ল্যাব, ফার্মেসি ও অ্যাম্বুলেন্স')}</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
          <Link to="/hospital" className="c-link-row"><Building2 size={18} aria-hidden="true" /><span><strong>{t('Hospital app', 'হাসপাতাল অ্যাপ')}</strong><small>{t('Live beds, safety desk and hiring', 'লাইভ বেড, নিরাপত্তা ডেস্ক ও নিয়োগ')}</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
        </section>
        <p className="c-hint">{mode === 'server' ? t('Connected to the live server. Doctors and hospitals are invented.', 'লাইভ সার্ভারে যুক্ত। ডাক্তার ও হাসপাতাল কাল্পনিক।') : t('No server found. Showing sample data from this browser.', 'সার্ভার পাওয়া যায়নি। এই ব্রাউজারের নমুনা তথ্য দেখানো হচ্ছে।')}</p>
      </div>
    </div>
  );
};

export default CareAccount;
