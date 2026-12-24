import { testOf } from '../../lib/labRules';
import { useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Flag, ScanLine, Search, Tag } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import CodeForm from '../../components/ops/CodeForm';
import LabMenu from '../../components/ops/LabMenu';
import LabSupplies from '../../components/ops/LabSupplies';
import OpsPage from '../../components/ops/OpsPage';
import ReportSheet from '../../components/ops/ReportSheet';
import ResultSheet from '../../components/ops/ResultSheet';
import SampleLabel from '../../components/ops/SampleLabel';
import ScanButton from '../../components/ops/ScanButton';
import TokenDesk from '../../components/ops/TokenDesk';
import { careDoctor } from '../../data/careData';
import { isUrgent } from '../../data/labTests';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaDate } from '../../lib/careSlots';
import { LAB_STATUS } from '../../lib/clinicText';
import type { LabJob, LabStatus } from '../../lib/clinicTypes';

const STAGES: LabStatus[] = ['ordered', 'collected', 'entered', 'ready'];
const HOUR = 3_600_000;
const hasUrgent = (l: LabJob) => testOf(l).fields.some((f, i) => isUrgent(f, l.values[i] ?? ''));

/** Asked for urgently, or with a value nobody should wait for. */
const isFirst = (l: LabJob) => l.urgent === true || hasUrgent(l);

/** Sample, result, signature, sent: each step only by whoever may take it. */
const Lab = () => {
  const { t, p, n, ago } = useLang();
  const { view, act, org, can, post, today } = useOps();
  const now = useNow();
  // A notice links to one test, so open the stage it is in.
  const { hash } = useLocation();
  const linked = view.labs.find((l) => l.id === hash.slice(1));
  const [tab, setTab] = useState<LabStatus | 'tests' | 'supplies' | 'tokens'>(linked?.status ?? post.job === 'pathologist' ? 'entered' : 'ordered');
  const [query, setQuery] = useState('');
  const [entering, setEntering] = useState<LabJob>();
  const [reading, setReading] = useState('');
  const [labelled, setLabelled] = useState('');
  const [rejecting, setRejecting] = useState<LabJob>();
  const jobs = view.labs.filter((l) => l.orgId === org.id);
  const dueAt = (l: LabJob) => l.at + testOf(l).hours * HOUR;
  const q = query.trim().toLowerCase();
  const list = (q ? jobs.filter((l) => `${l.patientName} ${l.code} ${p(testOf(l).name)}`.toLowerCase().includes(q)) : jobs.filter((l) => l.status === tab))
    .sort((a, b) => (tab === 'ready' && !q ? b.readyAt - a.readyAt : Number(isFirst(b)) - Number(isFirst(a)) || dueAt(a) - dueAt(b)));
  const late = jobs.filter((l) => l.status !== 'ready' && dueAt(l) < now).length;
  const signed = jobs.filter((l) => l.status === 'ready' && dhakaDate(l.readyAt) === today);
  const hours = signed.length ? signed.reduce((s, l) => s + (l.readyAt - l.at) / HOUR, 0) / signed.length : 0;
  const reject = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (rejecting && await act({ type: 'lab.step', id: rejecting.id, status: 'ordered', note: String(new FormData(e.currentTarget).get('why')) })) setRejecting(undefined);
  };
  return (
    <OpsPage title={t('Lab', 'ল্যাব')}>
      <div className="kpis">
        <div className="kpi"><span>{t('To sign', 'অনুমোদন বাকি')}</span><b>{n(jobs.filter((l) => l.status === 'entered').length)}</b></div>
        <div className="kpi"><span>{t('Past their time', 'সময় পেরিয়েছে')}</span><b>{n(late)}</b></div>
        <div className="kpi"><span>{t('Sent today', 'আজ পাঠানো')}</span><b>{n(signed.length)}</b><small>{hours ? t(`${hours.toFixed(1)} hours on average`, `গড়ে ${n(hours.toFixed(1))} ঘণ্টা`) : ''}</small></div>
      </div>
      {can('lab') ? <CodeForm Icon={ScanLine} label={t('Prescription code from the patient', 'রোগীর প্রেসক্রিপশন কোড')} done={t('Tests added to the list', 'পরীক্ষা তালিকায় এসেছে')} /> : null}
      <div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Patient, test or sample code', 'রোগী, পরীক্ষা বা নমুনার কোড')} aria-label={t('Search the lab', 'ল্যাবে খুঁজুন')} /><ScanButton onRead={setQuery} /></div>
      {q ? null : (
        <div className="tabs-row" role="group" aria-label={t('Stage', 'ধাপ')} style={{ '--tabs-bleed': '0px' } as React.CSSProperties}>
          {STAGES.map((x) => <button key={x} type="button" aria-pressed={tab === x} onClick={() => setTab(x)}>{p(LAB_STATUS[x].label)}{x === 'ready' ? '' : ` ${n(jobs.filter((l) => l.status === x).length)}`}</button>)}
          <button type="button" aria-pressed={tab === 'tokens'} onClick={() => setTab('tokens')}>{t('Tokens', 'টোকেন')}</button>
          <button type="button" aria-pressed={tab === 'tests'} onClick={() => setTab('tests')}>{t('Tests and prices', 'পরীক্ষা ও দাম')}</button>
          <button type="button" aria-pressed={tab === 'supplies'} onClick={() => setTab('supplies')}>{t('Supplies', 'উপকরণ')}</button>
        </div>
      )}
      {q || STAGES.includes(tab as LabStatus) ? null : tab === 'tests' ? <LabMenu /> : tab === 'supplies' ? <LabSupplies /> : <TokenDesk desk="lab" />}
      {!q && !STAGES.includes(tab as LabStatus) ? null : list.length ? (
        <ul className="ops-list">
          {list.map((l) => (
            <li key={l.id} id={l.id}>
              <div className="grow"><strong>{l.patientName}</strong><small>{p(testOf(l).name)}, {l.code}, {ago(l.readyAt || l.at, Math.max(now, l.readyAt || l.at))}</small><small>{p(careDoctor(l.doctorId)?.name ?? [t('Asked at the desk', 'ডেস্ক থেকে'), t('Asked at the desk', 'ডেস্ক থেকে')])}{l.status === 'ordered' && l.note ? `. ${t('New sample', 'নতুন নমুনা')}: ${l.note}` : l.status === 'collected' && l.note ? `. ${t('Check again', 'আবার দেখুন')}: ${l.note}` : ''}</small></div>
              {isFirst(l) && l.status !== 'ready' ? <Chip tone="full" label={t('Urgent', 'জরুরি')} /> : l.status !== 'ready' && dueAt(l) < now ? <Chip tone="busy" label={t('Late', 'দেরি')} /> : null}
              {l.fileId ? <Chip tone="video" label={t('File', 'ফাইল')} /> : null}
              {l.status !== 'ready' && can('lab', 'sign') ? <button type="button" className={`icon-btn${l.urgent ? ' is-on' : ''}`} aria-pressed={l.urgent === true} aria-label={t('Urgent', 'জরুরি')} onClick={() => act({ type: 'lab.mark', id: l.id, urgent: !l.urgent })}><Flag size={18} /></button> : null}
              {(l.status === 'ordered' || l.status === 'collected') && can('lab') ? <button type="button" className="icon-btn" aria-label={t('Sample label', 'নমুনার লেবেল')} onClick={() => setLabelled(l.id)}><Tag size={18} /></button> : null}
              {l.status === 'ordered' && can('lab') ? <button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'lab.step', id: l.id, status: 'collected' })}>{t('Sample taken', 'নমুনা নেওয়া হয়েছে')}</button> : null}
              {l.status === 'collected' && can('lab') ? <><button type="button" className="c-btn c-btn--quiet" onClick={() => setRejecting(l)}>{t('Bad sample', 'নমুনা বাতিল')}</button><button type="button" className="c-btn c-btn--primary" onClick={() => setEntering(l)}>{t('Enter or upload', 'লিখুন বা আপলোড')}</button></> : null}
              {l.status === 'entered' && can('lab') && !can('sign') ? <button type="button" className="c-btn c-btn--quiet" onClick={() => setEntering(l)}>{t('Correct', 'সংশোধন')}</button> : null}
              {l.status === 'entered' || l.status === 'ready' ? <button type="button" className={`c-btn ${l.status === 'entered' && can('sign') ? 'c-btn--primary' : 'c-btn--soft'}`} onClick={() => setReading(l.id)}>{l.status === 'entered' && can('sign') ? t('Check and sign', 'দেখে অনুমোদন') : t('Open', 'খুলুন')}</button> : null}
            </li>
          ))}
        </ul>
      ) : <p className="c-sub">{q ? t('Nothing matches.', 'কিছু মেলেনি।') : t('Nothing at this stage.', 'এই ধাপে কিছু নেই।')}</p>}
      {entering ? <ResultSheet job={entering} onClose={() => setEntering(undefined)} /> : null}
      {reading ? <ReportSheet id={reading} onClose={() => setReading('')} /> : null}
      {jobs.find((l) => l.id === labelled) ? <SampleLabel job={jobs.find((l) => l.id === labelled)!} onClose={() => setLabelled('')} /> : null}
      {rejecting ? <Sheet title={t('Ask for a new sample', 'নতুন নমুনা চান')} onClose={() => setRejecting(undefined)} footer={<button type="submit" form="reject" className="c-btn c-btn--primary c-btn--block">{t('Send back to collection', 'সংগ্রহে ফেরত দিন')}</button>}><form id="reject" onSubmit={reject}><label className="c-field"><span>{t('What was wrong', 'কী সমস্যা ছিল')}</span><input className="form-input" name="why" required maxLength={400} list="why-bad" /></label><datalist id="why-bad"><option>{t('Clotted', 'জমাট বাঁধা')}</option><option>{t('Too little', 'পরিমাণ কম')}</option><option>{t('Haemolysed', 'হিমোলাইজড')}</option><option>{t('No name on the tube', 'টিউবে নাম নেই')}</option></datalist></form></Sheet> : null}
    </OpsPage>
  );
};

export default Lab;
