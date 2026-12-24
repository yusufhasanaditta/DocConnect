import { useEffect, useState } from 'react';
import { FlaskConical, Link2Off, ShieldCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import RxPaper from '../components/health/RxPaper';
import { LangToggle } from '../components/care/PrefToggles';
import CareProvider from '../context/CareProvider';
import { careDoctor } from '../data/careData';
import { ALLERGIES } from '../data/drugs';
import { useLang } from '../hooks/usePrefs';
import { useStamp } from '../hooks/useStamp';
import { dhakaDate } from '../lib/careSlots';
import { flagOf } from '../data/labTests';
import { testOf } from '../lib/labRules';
import type { SharedView } from '../lib/selfRules';
import '../styles/app.css';

/** What somebody with a shared link reads: only the ticked parts, no buttons,
 *  no names of other people, and nothing once it has run out. */
const Page = () => {
  const { t, p, n, day } = useLang();
  const stamp = useStamp();
  const token = useLocation().hash.slice(1);
  const [found, setFound] = useState<SharedView | null>();
  useEffect(() => {
    let live = true;
    fetch(`/api/shared?token=${encodeURIComponent(token)}`, { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() as Promise<SharedView> : null)).catch(() => null)
      .then((x) => { if (live) setFound(x); });
    return () => { live = false; };
  }, [token]);
  if (found === undefined) return <div className="care-pad care-narrow" role="status"><span className="skeleton skeleton--card" /><span className="skeleton skeleton--card" /></div>;
  if (!found) return <div className="c-empty shared-gone"><Link2Off size={30} aria-hidden="true" /><h1 className="c-h2">{t('This link has stopped', 'এই লিংক আর চলছে না')}</h1><p>{t('It ran out or its owner stopped it. Ask them for a new one.', 'মেয়াদ শেষ, বা মালিক বন্ধ করেছেন। নতুন লিংক চেয়ে নিন।')}</p></div>;
  const { card } = found;
  return (
    <div className="care-pad care-narrow health-page">
      <header className="shared-head"><div><h1 className="c-h1">{found.name}</h1><p className="c-sub">{t(`Shared by its owner. Stops ${stamp(found.until)}.`, `মালিক নিজে শেয়ার করেছেন। ${stamp(found.until)}-এ বন্ধ হবে।`)}</p></div><LangToggle /></header>
      <p className="ops-note"><ShieldCheck size={18} aria-hidden="true" /> {t('Private health information. Do not pass it on.', 'ব্যক্তিগত স্বাস্থ্য তথ্য। অন্য কাউকে দেবেন না।')}</p>
      {found.items.includes('card') ? card ? (
        <section className="c-card"><h2 className="c-h2">{t('In an emergency', 'জরুরি তথ্য')}</h2><dl className="visit-info"><div><dt>{t('Blood group', 'রক্তের গ্রুপ')}</dt><dd>{card.blood || '-'}</dd></div><div><dt>{t('Born', 'জন্ম')}</dt><dd>{n(card.birthYear)}</dd></div><div><dt>{t('Allergies', 'অ্যালার্জি')}</dt><dd>{card.allergies.map((a) => p(ALLERGIES[a]?.name ?? [a, a])).join(', ') || t('None noted', 'কিছু নেই')}</dd></div><div><dt>{t('Long-term illness', 'দীর্ঘমেয়াদি রোগ')}</dt><dd>{card.conditions || t('None noted', 'কিছু নেই')}</dd></div></dl></section>
      ) : <p className="c-sub">{t('The emergency card is not filled in.', 'জরুরি কার্ড পূরণ করা হয়নি।')}</p> : null}
      {found.rxs.map((r) => <RxPaper key={r.id} rx={r} />)}
      {found.labs.length ? <section className="c-card"><h2 className="c-h2 c-inline"><FlaskConical size={19} aria-hidden="true" /> {t('Lab reports', 'ল্যাব রিপোর্ট')}</h2>{found.labs.map((l) => { const test = testOf(l); return <div key={l.id} className="shared-lab"><h3>{p(test.name)}</h3><p className="c-sub">{day(dhakaDate(l.readyAt))}, {l.signedBy}</p><dl className="visit-info">{test.fields.map((f, i) => { const flag = flagOf(f, l.values[i] ?? ''); return l.values[i] ? <div key={f.name}><dt>{f.name}</dt><dd>{n(l.values[i])} {f.unit}{flag ? <b>, {flag === 'high' ? t('high', 'বেশি') : t('low', 'কম')}</b> : null}</dd></div> : null; })}</dl></div>; })}</section> : null}
      {found.visits.length ? <section className="c-card"><h2 className="c-h2">{t('Visits', 'ভিজিট')}</h2><ul className="queue-list">{found.visits.map((v, i) => <li key={i}><span><strong>{p(careDoctor(v.doctorId)?.name ?? ['', ''])}</strong></span><span>{day(v.date)}</span></li>)}</ul></section> : null}
    </div>
  );
};

const Shared = () => <CareProvider side="patient"><main className="doctor-app care-app shared-page"><Page /></main></CareProvider>;
export default Shared;
