import { FileText, FlaskConical, Pill, QrCode, ScrollText } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import TodayDoses from '../../components/health/TodayDoses';
import { careDoctor } from '../../data/careData';
import { labTest } from '../../data/labTests';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import { LAB_STATUS } from '../../lib/clinicText';
import { errorText } from '../../lib/careErrors';

const TABS = ['today', 'rx', 'reports', 'timeline'] as const;
type Tab = (typeof TABS)[number];

/** Links a clinic's paper card to this account. */
const LinkCard = () => {
  const { t } = useLang();
  const { act } = useCare();
  const toast = useToast();
  const [code, setCode] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (await act({ type: 'file.link', code: code.trim() })) { setCode(''); toast(t('Record added to your account', 'রেকর্ড আপনার অ্যাকাউন্টে এসেছে')); }
  };
  return (
    <form className="c-card claim" onSubmit={submit}>
      <label className="c-field"><span>{t('Code on your clinic card', 'ক্লিনিক কার্ডের কোড')}</span><input className="form-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="PT-XXXXXXXX" maxLength={20} required autoComplete="off" /></label>
      <button type="submit" className="c-btn c-btn--soft" disabled={!code.trim()}>{t('Add', 'যুক্ত করুন')}</button>
    </form>
  );
};

const CareHealth = () => {
  const { t, p, n, day } = useLang();
  const { view, auth } = useCare();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((x) => x === params.get('tab')) ?? 'today';
  const names: Record<Tab, string> = { today: t('Today', 'আজ'), rx: t('Prescriptions', 'প্রেসক্রিপশন'), reports: t('Reports', 'রিপোর্ট'), timeline: t('Timeline', 'সময়রেখা') };
  const rxs = [...view.rxs].sort((a, b) => b.at - a.at);
  const labs = [...view.labs].sort((a, b) => b.at - a.at);
  const isNew = !rxs.length && !labs.length;
  const sample = () => auth('demo', { sample: true }).catch((e) => toast(p(errorText(e))));

  const story = [
    ...view.visits.filter((v) => v.status === 'done').map((v) => ({ id: v.id, at: v.date, to: `/care/visits/${v.id}`, title: p(careDoctor(v.doctorId)?.name ?? ['', '']), note: view.rxs.find((r) => r.visitId === v.id)?.diagnosis || t('Visit', 'ভিজিট') })),
    ...labs.filter((l) => l.status === 'ready').map((l) => ({ id: l.id, at: dhakaDate(l.readyAt), to: `/care/report/${l.id}`, title: p(labTest(l.testId)!.name), note: t('Report ready', 'রিপোর্ট তৈরি') })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const list = {
    rx: rxs.map((r) => (
      <Link key={r.id} to={`/care/rx/${r.id}`} className="c-card c-row line-item">
        <span className="line-icon"><ScrollText size={22} aria-hidden="true" /></span>
        <div className="c-row-main"><h3>{r.diagnosis || t('Prescription', 'প্রেসক্রিপশন')}</h3><p>{p(careDoctor(r.doctorId)?.name ?? ['', ''])}, {day(r.date)}</p></div>
        <div className="c-row-side"><strong>{n(r.items.length)}</strong><span>{t(r.items.length === 1 ? 'medicine' : 'medicines', 'ওষুধ')}</span></div>
      </Link>
    )),
    reports: labs.map((l) => {
      const row = (
        <>
          <span className="line-icon"><FlaskConical size={22} aria-hidden="true" /></span>
          <div className="c-row-main"><h3>{p(labTest(l.testId)!.name)}</h3><p>{l.patientName}, {day(dhakaDate(l.at))}</p><div className="c-chips"><Chip tone={LAB_STATUS[l.status].tone} label={p(LAB_STATUS[l.status].label)} /></div></div>
        </>
      );
      return l.status === 'ready' ? <Link key={l.id} to={`/care/report/${l.id}`} className="c-card c-row line-item">{row}</Link> : <div key={l.id} className="c-card c-row line-item">{row}</div>;
    }),
  };

  return (
    <div className="screen care-screen">
      <div className="care-pad care-narrow health-page">
        <h1 className="c-h1">{t('My health', 'আমার স্বাস্থ্য')}</h1>
        <nav className="tabs-row" aria-label={t('My health', 'আমার স্বাস্থ্য')}>
          {TABS.map((x) => <button key={x} type="button" aria-pressed={tab === x} onClick={() => setParams({ tab: x }, { replace: true })}>{names[x]}</button>)}
        </nav>
        {isNew ? (
          <div className="c-empty">
            <Pill size={28} aria-hidden="true" />
            <h2>{t('Your prescriptions live here', 'আপনার প্রেসক্রিপশন এখানে থাকবে')}</h2>
            <p>{t('When a doctor on DocConnect writes one, your medicine times, reports and visit history fill in by themselves.', 'ডককানেক্টের ডাক্তার প্রেসক্রিপশন দিলে ওষুধের সময়, রিপোর্ট ও ভিজিটের ইতিহাস নিজে থেকেই আসবে।')}</p>
            <Link to="/care/search" className="c-btn c-btn--primary">{t('Find a doctor', 'ডাক্তার খুঁজুন')}</Link>
            <button type="button" className="c-btn c-btn--soft" onClick={sample}>{t('Try with a sample prescription', 'নমুনা প্রেসক্রিপশন দিয়ে দেখুন')}</button>
          </div>
        ) : null}
        {tab === 'today' && !isNew ? <TodayDoses /> : null}
        {tab === 'rx' || tab === 'reports' ? (
          <div className="c-list">{list[tab]}{!isNew && !list[tab].length ? <p className="c-sub">{t('Nothing here yet.', 'এখনো কিছু নেই।')}</p> : null}</div>
        ) : null}
        {tab === 'timeline' ? <ol className="visit-story">{story.map((s) => <li key={s.id}><time dateTime={s.at}>{day(s.at)}</time><Link to={s.to} className="c-link-row"><FileText size={18} aria-hidden="true" /><span><strong>{s.title}</strong><small>{s.note}</small></span></Link></li>)}</ol> : null}
        <section>
          <h2 className="c-h2 c-inline"><QrCode size={18} aria-hidden="true" /> {t('Been to a clinic desk?', 'ক্লিনিকের ডেস্কে গিয়েছিলেন?')}</h2>
          <LinkCard />
        </section>
      </div>
    </div>
  );
};

export default CareHealth;
