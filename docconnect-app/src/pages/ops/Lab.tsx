import { useState, type FormEvent } from 'react';
import { ScanLine, Search } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import CodeForm from '../../components/ops/CodeForm';
import OpsPage from '../../components/ops/OpsPage';
import ReportSheet from '../../components/ops/ReportSheet';
import ResultSheet from '../../components/ops/ResultSheet';
import { careDoctor } from '../../data/careData';
import { LAB_TESTS, isUrgent, labTest } from '../../data/labTests';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaDate } from '../../lib/careSlots';
import { LAB_STATUS } from '../../lib/clinicText';
import type { LabJob, LabStatus } from '../../lib/clinicTypes';

const TABS: LabStatus[] = ['ordered', 'collected', 'entered', 'ready'];
const HOUR = 3_600_000;
const hasUrgent = (l: LabJob) => labTest(l.testId)!.fields.some((f, i) => isUrgent(f, l.values[i] ?? ''));

/** Sample, result, signature, sent: each step only by whoever may take it. */
const Lab = () => {
  const { t, p, n, money, ago } = useLang();
  const { view, act, org, can, post, today } = useOps();
  const now = useNow();
  const [tab, setTab] = useState<LabStatus | 'prices'>(post.job === 'pathologist' ? 'entered' : 'ordered');
  const [query, setQuery] = useState('');
  const [entering, setEntering] = useState<LabJob>();
  const [reading, setReading] = useState('');
  const [rejecting, setRejecting] = useState<LabJob>();
  const jobs = view.labs.filter((l) => l.orgId === org.id);
  const dueAt = (l: LabJob) => l.at + labTest(l.testId)!.hours * HOUR;
  const q = query.trim().toLowerCase();
  const list = (q ? jobs.filter((l) => `${l.patientName} ${l.code} ${p(labTest(l.testId)!.name)}`.toLowerCase().includes(q)) : jobs.filter((l) => l.status === tab))
    .sort((a, b) => (tab === 'ready' && !q ? b.readyAt - a.readyAt : Number(hasUrgent(b)) - Number(hasUrgent(a)) || dueAt(a) - dueAt(b)));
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
      <div className="care-searchbar"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Patient, test or sample code', 'রোগী, পরীক্ষা বা নমুনার কোড')} aria-label={t('Search the lab', 'ল্যাবে খুঁজুন')} /></div>
      {q ? null : (
        <div className="tabs-row" role="group" aria-label={t('Stage', 'ধাপ')} style={{ '--tabs-bleed': '0px' } as React.CSSProperties}>
          {TABS.map((x) => <button key={x} type="button" aria-pressed={tab === x} onClick={() => setTab(x)}>{p(LAB_STATUS[x].label)}{x === 'ready' ? '' : ` ${n(jobs.filter((l) => l.status === x).length)}`}</button>)}
          <button type="button" aria-pressed={tab === 'prices'} onClick={() => setTab('prices')}>{t('Tests and prices', 'পরীক্ষা ও দাম')}</button>
        </div>
      )}
      {tab === 'prices' && !q ? (
        <ul className="ops-list">{LAB_TESTS.map((x) => <li key={x.id}><div className="grow"><strong>{p(x.name)}</strong><small>{p(x.sample)}, {t(`about ${x.hours} hours`, `প্রায় ${n(x.hours)} ঘণ্টা`)}</small></div><span className="sum">{money(x.price)}</span></li>)}</ul>
      ) : list.length ? (
        <ul className="ops-list">
          {list.map((l) => (
            <li key={l.id}>
              <div className="grow"><strong>{l.patientName}</strong><small>{p(labTest(l.testId)!.name)}, {l.code}, {ago(l.readyAt || l.at, Math.max(now, l.readyAt || l.at))}</small><small>{p(careDoctor(l.doctorId)?.name ?? [t('Asked at the desk', 'ডেস্ক থেকে'), t('Asked at the desk', 'ডেস্ক থেকে')])}{l.status === 'ordered' && l.note ? `. ${t('New sample', 'নতুন নমুনা')}: ${l.note}` : ''}</small></div>
              {hasUrgent(l) && l.status !== 'ready' ? <Chip tone="full" label={t('Urgent', 'জরুরি')} /> : l.status !== 'ready' && dueAt(l) < now ? <Chip tone="busy" label={t('Late', 'দেরি')} /> : null}
              {l.fileId ? <Chip tone="video" label={t('File', 'ফাইল')} /> : null}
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
      {rejecting ? <Sheet title={t('Ask for a new sample', 'নতুন নমুনা চান')} onClose={() => setRejecting(undefined)} footer={<button type="submit" form="reject" className="c-btn c-btn--primary c-btn--block">{t('Send back to collection', 'সংগ্রহে ফেরত দিন')}</button>}><form id="reject" onSubmit={reject}><label className="c-field"><span>{t('What was wrong', 'কী সমস্যা ছিল')}</span><input className="form-input" name="why" required maxLength={400} list="why-bad" /></label><datalist id="why-bad"><option>{t('Clotted', 'জমাট বাঁধা')}</option><option>{t('Too little', 'পরিমাণ কম')}</option><option>{t('Haemolysed', 'হিমোলাইজড')}</option><option>{t('No name on the tube', 'টিউবে নাম নেই')}</option></datalist></form></Sheet> : null}
    </OpsPage>
  );
};

export default Lab;
