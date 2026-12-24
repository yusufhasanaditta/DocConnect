import { testOf } from '../../lib/labRules';
import { CalendarCheck, Camera, ChevronRight, FlaskConical, HelpCircle, Pill, QrCode, Receipt, ScrollText, Share2, Syringe, type LucideIcon } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import PaperForm from '../../components/health/PaperForm';
import { PaperThumb, RxThumb } from '../../components/health/RxThumb';
import SwipePanel from '../../components/shared/SwipePanel';
import VitalsPanel from '../../components/health/VitalsPanel';
import TodayDoses from '../../components/health/TodayDoses';
import { SPECIALTIES, careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import { LAB_CATEGORY, LAB_STATUS } from '../../lib/clinicText';
import type { LabCategory } from '../../lib/clinicTypes';
import { CATEGORIES, categoryOf } from '../../lib/labRules';
import { SAMPLE_FILES } from '../../lib/samples';
import { errorText } from '../../lib/careErrors';

const TABS = ['today', 'rx', 'reports', 'vitals', 'timeline'] as const;
type Tab = (typeof TABS)[number];
interface Moment { type: 'visit' | 'rx' | 'report' | 'paper'; id: string; at: string; to: string; Icon: LucideIcon; kind: string; title: string; note: string }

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

const KINDS = ['visit', 'rx', 'report', 'paper'] as const;

/** Everything that happened, by month and then by day, newest first. */
const Timeline = ({ moments }: { moments: Moment[] }) => {
  const { t, n, dateOf } = useLang();
  const [only, setOnly] = useState<Moment['type']>();
  const labels: Record<Moment['type'], string> = { visit: t('Visits', 'ভিজিট'), rx: t('Prescriptions', 'প্রেসক্রিপশন'), report: t('Reports', 'রিপোর্ট'), paper: t('From paper', 'কাগজ থেকে') };
  if (!moments.length) return <p className="c-sub">{t('Your visits, prescriptions and reports line up here by date.', 'ভিজিট, প্রেসক্রিপশন ও রিপোর্ট তারিখ ধরে এখানে সাজানো থাকবে।')}</p>;
  const shown = only ? moments.filter((m) => m.type === only) : moments;
  const months = [...new Set(shown.map((m) => m.at.slice(0, 7)))];
  return (
    <div className="history">
      <div className="c-pills" role="group" aria-label={t('Show', 'দেখান')}>
        <button type="button" className={`c-pill${only ? '' : ' is-on'}`} aria-pressed={!only} onClick={() => setOnly(undefined)}>{t('All', 'সব')} {n(moments.length)}</button>
        {KINDS.filter((k) => moments.some((m) => m.type === k)).map((k) => <button key={k} type="button" className={`c-pill${only === k ? ' is-on' : ''}`} aria-pressed={only === k} onClick={() => setOnly(k)}>{labels[k]} {n(moments.filter((m) => m.type === k).length)}</button>)}
      </div>
      {months.map((month) => {
        const days = [...new Set(shown.filter((m) => m.at.startsWith(month)).map((m) => m.at))];
        return (
          <section key={month} className="history-month">
            <h2>{dateOf(`${month}-01`, { month: 'long', year: 'numeric' })}</h2>
            <ol>{days.map((d) => (
              <li key={d} className="history-day">
                <time dateTime={d}><b>{dateOf(d, { day: 'numeric' })}</b><span>{dateOf(d, { weekday: 'short' })}</span></time>
                <div className="history-items">{shown.filter((m) => m.at === d).map(({ id, to, Icon, kind, title, note }) => (
                  <Link key={id} to={to} className="history-item">
                    <Icon size={20} aria-hidden="true" />
                    <span className="history-words"><small>{kind}</small><strong>{title}</strong>{note ? <span>{note}</span> : null}</span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </Link>
                ))}</div>
              </li>
            ))}</ol>
          </section>
        );
      })}
    </div>
  );
};

const CareHealth = () => {
  const { t, p, n, day } = useLang();
  const { view, auth, signedIn } = useCare();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [group, setGroup] = useState<LabCategory | ''>('');
  const [adding, setAdding] = useState<'rx' | 'report'>();
  const tab = TABS.find((x) => x === params.get('tab')) ?? 'today';
  const names: Record<Tab, string> = { today: t('Today', 'আজ'), rx: t('Prescriptions', 'প্রেসক্রিপশন'), reports: t('Reports', 'রিপোর্ট'), vitals: t('Vitals', 'শরীরের মাপ'), timeline: t('Timeline', 'সময়রেখা') };
  const rxs = [...view.rxs].sort((a, b) => b.at - a.at);
  const labs = [...view.labs].sort((a, b) => b.at - a.at);
  const kindOf = (id: string) => categoryOf(id, view.labMenu);
  const groups = CATEGORIES.filter((c) => labs.some((l) => kindOf(l.testId) === c));
  const papers = [...view.papers].sort((a, b) => b.date.localeCompare(a.date));
  const [rxPapers, reportPapers] = [papers.filter((x) => x.kind === 'rx'), papers.filter((x) => x.kind === 'report')];
  const isNew = !rxs.length && !labs.length && !papers.length;
  const sample = () => auth('demo', { sample: true }).catch((e) => toast(p(errorText(e))));

  const moments: Moment[] = [
    ...view.visits.filter((v) => v.status === 'done').map((v) => { const d = careDoctor(v.doctorId); return { type: 'visit' as const, id: v.id, at: v.date, to: `/care/visits/${v.id}`, Icon: CalendarCheck, kind: t('Saw a doctor', 'ডাক্তার দেখানো'), title: p(d?.name ?? ['', '']), note: d ? p(SPECIALTIES[d.specialty]) : '' }; }),
    ...rxs.map((r) => ({ type: 'rx' as const, id: r.id, at: r.date, to: `/care/rx/${r.id}`, Icon: ScrollText, kind: t('Prescription', 'প্রেসক্রিপশন'), title: r.diagnosis || p(careDoctor(r.doctorId)?.name ?? ['', '']), note: t(`${r.items.length} medicines`, `${n(r.items.length)}টি ওষুধ`) })),
    ...labs.filter((l) => l.status === 'ready').map((l) => ({ type: 'report' as const, id: l.id, at: dhakaDate(l.readyAt), to: `/care/report/${l.id}`, Icon: FlaskConical, kind: t('Report', 'রিপোর্ট'), title: p(testOf(l).name), note: l.patientName })),
    ...papers.map((x) => ({ type: 'paper' as const, id: x.id, at: x.date, to: `/care/paper/${x.id}`, Icon: Camera, kind: x.kind === 'rx' ? t('Paper prescription', 'কাগজের প্রেসক্রিপশন') : t('Paper report', 'কাগজের রিপোর্ট'), title: x.title, note: x.doctor || x.place })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const more = [{ to: '/care/costs', Icon: Receipt, label: t('Costs', 'খরচ') }, { to: '/care/vaccines', Icon: Syringe, label: t('Vaccines', 'টিকা') }, { to: '/care/questions', Icon: HelpCircle, label: t('Questions', 'প্রশ্ন') }, { to: '/care/share', Icon: Share2, label: t('Share', 'শেয়ার') }];
  const scan = (kind: 'rx' | 'report') => <button type="button" className="scan-card" disabled={!signedIn} onClick={() => setAdding(kind)}><Camera size={24} aria-hidden="true" /><span><strong>{kind === 'rx' ? t('Add a paper prescription', 'কাগজের প্রেসক্রিপশন যোগ করুন') : t('Add a paper report', 'কাগজের রিপোর্ট যোগ করুন')}</strong><small>{t('Take a photo and we turn it into text you can edit', 'ছবি তুলুন, লেখা হয়ে যাবে, পরে বদলাতেও পারবেন')}</small></span></button>;

  return (
    <div className="screen care-screen">
      <div className="care-pad care-narrow health-page">
        <h1 className="c-h1">{t('My health', 'আমার স্বাস্থ্য')}</h1>
        <nav className="tabs-row" aria-label={t('My health', 'আমার স্বাস্থ্য')}>
          {TABS.map((x) => <button key={x} type="button" aria-pressed={tab === x} onClick={() => setParams({ tab: x }, { replace: true })}>{names[x]}</button>)}
        </nav>
        <SwipePanel index={TABS.indexOf(tab)} count={TABS.length} onMove={(i) => setParams({ tab: TABS[i] }, { replace: true })}>
        {isNew && tab !== 'timeline' && tab !== 'vitals' ? (
          <div className="c-empty">
            <Pill size={28} aria-hidden="true" />
            <h2>{t('Your prescriptions live here', 'আপনার প্রেসক্রিপশন এখানে থাকবে')}</h2>
            <p>{t('When a doctor on DocConnect writes one, your medicine times, reports and visit history fill in by themselves.', 'ডককানেক্টের ডাক্তার প্রেসক্রিপশন দিলে ওষুধের সময়, রিপোর্ট ও ভিজিটের ইতিহাস নিজে থেকেই আসবে।')}</p>
            <button type="button" className="c-btn c-btn--primary" onClick={sample}>{t('Try with a sample prescription', 'নমুনা প্রেসক্রিপশন দিয়ে দেখুন')}</button>
            <Link to="/care/search" className="c-btn c-btn--soft">{t('Find a doctor', 'ডাক্তার খুঁজুন')}</Link>
          </div>
        ) : null}
        {tab === 'today' && !isNew ? <TodayDoses /> : null}
        {tab === 'rx' ? <>{scan('rx')}<div className="rx-grid">{rxs.map((r) => <RxThumb key={r.id} rx={r} />)}{rxPapers.map((x) => <PaperThumb key={x.id} paper={x} />)}</div></> : null}
        {tab === 'reports' ? (
          <>
            {scan('report')}
            {groups.length > 1 ? <div className="c-pills" role="group" aria-label={t('Kind of report', 'রিপোর্টের ধরন')}><button type="button" className={`c-pill${group ? '' : ' is-on'}`} aria-pressed={!group} onClick={() => setGroup('')}>{t('All', 'সব')} {n(labs.length)}</button>{groups.map((c) => <button key={c} type="button" className={`c-pill${group === c ? ' is-on' : ''}`} aria-pressed={group === c} onClick={() => setGroup(c)}>{p(LAB_CATEGORY[c])} {n(labs.filter((l) => kindOf(l.testId) === c).length)}</button>)}</div> : null}
            <div className="c-list">
              {labs.filter((l) => !group || kindOf(l.testId) === group).map((l) => {
                const row = (
                  <>
                    {SAMPLE_FILES[l.fileId] ? <img className="line-shot" src={SAMPLE_FILES[l.fileId].url} alt="" loading="lazy" /> : <span className="line-icon"><FlaskConical size={22} aria-hidden="true" /></span>}
                    <div className="c-row-main"><h3>{p(testOf(l).name)}</h3><p>{l.patientName}, {day(dhakaDate(l.at))}</p><div className="c-chips"><Chip tone={LAB_STATUS[l.status].tone} label={p(LAB_STATUS[l.status].label)} /></div></div>
                  </>
                );
                return l.status === 'ready' ? <Link key={l.id} to={`/care/report/${l.id}`} className="c-card c-row line-item">{row}</Link> : <div key={l.id} className="c-card c-row line-item">{row}</div>;
              })}
              {(group ? [] : reportPapers).map((x) => <Link key={x.id} to={`/care/paper/${x.id}`} className="c-card c-row line-item"><span className="line-icon"><Camera size={22} aria-hidden="true" /></span><div className="c-row-main"><h3>{x.title}</h3><p>{x.place || t('From paper', 'কাগজ থেকে')}, {day(x.date)}</p></div></Link>)}
            </div>
          </>
        ) : null}
        {tab === 'vitals' ? <VitalsPanel logs={view.vitalLogs} onSave={signedIn} /> : null}
        {tab === 'timeline' ? <Timeline moments={moments} /> : null}
        </SwipePanel>
        <nav className="hub-row hub-row--four" aria-label={t('More about my health', 'স্বাস্থ্যের আরও')}>{more.map(({ to, Icon, label }) => <Link key={to} to={to}><span><Icon size={23} aria-hidden="true" /></span>{label}</Link>)}</nav>
        <section>
          <h2 className="c-h2 c-inline"><QrCode size={18} aria-hidden="true" /> {t('Been to a clinic desk?', 'ক্লিনিকের ডেস্কে গিয়েছিলেন?')}</h2>
          <LinkCard />
        </section>
      </div>
      {adding ? <PaperForm kind={adding} onClose={() => setAdding(undefined)} /> : null}
    </div>
  );
};

export default CareHealth;
