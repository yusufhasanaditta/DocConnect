import { useState, type FormEvent } from 'react';
import { Printer, ScanLine } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import Printable from '../../components/health/Printable';
import ReportPaper from '../../components/health/ReportPaper';
import CodeForm from '../../components/ops/CodeForm';
import OpsPage from '../../components/ops/OpsPage';
import { careDoctor } from '../../data/careData';
import { LAB_TESTS, flagOf, labTest } from '../../data/labTests';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { LAB_STATUS } from '../../lib/clinicText';
import type { LabJob, LabStatus } from '../../lib/clinicTypes';

const TABS: LabStatus[] = ['ordered', 'collected', 'entered', 'ready'];

const ResultSheet = ({ job, onClose }: { job: LabJob; onClose: () => void }) => {
  const { t, p } = useLang();
  const { act } = useOps();
  const test = labTest(job.testId)!;
  const [values, setValues] = useState(test.fields.map((_, i) => job.values[i] ?? ''));
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (await act({ type: 'lab.step', id: job.id, status: 'entered', values, note: String(new FormData(e.currentTarget).get('note') ?? '') })) onClose();
  };
  return (
    <Sheet title={p(test.name)} onClose={onClose} footer={<button type="submit" form="result" className="c-btn c-btn--primary c-btn--block">{t('Send for signature', 'অনুমোদনের জন্য পাঠান')}</button>}>
      <form id="result" className="c-form" onSubmit={save}>
        <p className="c-sub">{job.patientName}, {job.code}</p>
        {test.fields.map((f, i) => {
          const flag = flagOf(f, values[i]);
          return (
            <label key={f.name} className="c-field"><span>{f.name}{f.high === undefined ? '' : ` (${f.low ?? 0} - ${f.high} ${f.unit})`}{flag === 'low' || flag === 'high' ? <span className="c-danger">{flag === 'low' ? t('Low', 'কম') : t('High', 'বেশি')}</span> : null}</span>
              <input className="form-input" required inputMode={f.high === undefined ? 'text' : 'decimal'} pattern={f.high === undefined ? undefined : '[0-9]+([.][0-9]+)?'} maxLength={200} value={values[i]} onChange={(e) => setValues(values.map((v, k) => (k === i ? e.target.value : v)))} /></label>
          );
        })}
        <label className="c-field"><span>{t('Note', 'মন্তব্য')}</span><textarea className="form-input" name="note" rows={2} maxLength={400} defaultValue={job.note} /></label>
      </form>
    </Sheet>
  );
};

/** Sample, result, signature, sent: each step only by whoever may take it. */
const Lab = () => {
  const { t, p, n, money, ago } = useLang();
  const { view, act, org, can } = useOps();
  const now = useNow();
  const [tab, setTab] = useState<LabStatus | 'prices'>('ordered');
  const [entering, setEntering] = useState<LabJob>();
  const [reading, setReading] = useState<LabJob>();
  const jobs = view.labs.filter((l) => l.orgId === org.id);
  const list = jobs.filter((l) => l.status === tab).sort((a, b) => (tab === 'ready' ? b.readyAt - a.readyAt : a.at - b.at));
  return (
    <OpsPage title={t('Lab', 'ল্যাব')}>
      {can('lab') ? <CodeForm Icon={ScanLine} label={t('Prescription code from the patient', 'রোগীর প্রেসক্রিপশন কোড')} done={t('Tests added to the list', 'পরীক্ষা তালিকায় এসেছে')} /> : null}
      <div className="tabs-row" role="group" aria-label={t('Stage', 'ধাপ')} style={{ '--tabs-bleed': '0px' } as React.CSSProperties}>
        {TABS.map((x) => <button key={x} type="button" aria-pressed={tab === x} onClick={() => setTab(x)}>{p(LAB_STATUS[x].label)}{x === 'ready' ? '' : ` ${n(jobs.filter((l) => l.status === x).length)}`}</button>)}
        <button type="button" aria-pressed={tab === 'prices'} onClick={() => setTab('prices')}>{t('Tests and prices', 'পরীক্ষা ও দাম')}</button>
      </div>
      {tab === 'prices' ? (
        <ul className="ops-list">{LAB_TESTS.map((x) => <li key={x.id}><div className="grow"><strong>{p(x.name)}</strong><small>{p(x.sample)}, {t(`about ${x.hours} hours`, `প্রায় ${n(x.hours)} ঘণ্টা`)}</small></div><span className="sum">{money(x.price)}</span></li>)}</ul>
      ) : list.length ? (
        <ul className="ops-list">
          {list.map((l) => (
            <li key={l.id}>
              <div className="grow"><strong>{l.patientName}</strong><small>{p(labTest(l.testId)!.name)}, {l.code}, {ago(l.readyAt || l.at, Math.max(now, l.readyAt || l.at))}</small><small>{p(careDoctor(l.doctorId)?.name ?? [t('No doctor', 'ডাক্তার নেই'), t('No doctor', 'ডাক্তার নেই')])}</small></div>
              {l.status === 'ordered' && can('lab') ? <button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'lab.step', id: l.id, status: 'collected' })}>{t('Sample taken', 'নমুনা নেওয়া হয়েছে')}</button> : null}
              {l.status === 'collected' && can('lab') ? <button type="button" className="c-btn c-btn--primary" onClick={() => setEntering(l)}>{t('Enter result', 'ফল লিখুন')}</button> : null}
              {l.status === 'entered' || l.status === 'ready' ? <button type="button" className="c-btn c-btn--soft" onClick={() => setReading(l)}>{l.status === 'entered' && can('sign') ? t('Check and sign', 'দেখে অনুমোদন') : t('Open', 'খুলুন')}</button> : null}
              {l.status === 'entered' && !can('sign') ? <Chip tone="busy" label={t('Waiting for the pathologist', 'প্যাথলজিস্টের অপেক্ষায়')} /> : null}
            </li>
          ))}
        </ul>
      ) : <p className="c-sub">{t('Nothing at this stage.', 'এই ধাপে কিছু নেই।')}</p>}
      {entering ? <ResultSheet job={entering} onClose={() => setEntering(undefined)} /> : null}
      {reading ? (
        <Sheet title={t('Lab report', 'ল্যাব রিপোর্ট')} onClose={() => setReading(undefined)} footer={reading.status === 'ready' ? <button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button> : can('sign') ? (
          <div className="two-col">
            <button type="button" className="c-btn c-btn--soft" onClick={async () => { if (await act({ type: 'lab.step', id: reading.id, status: 'collected' })) setReading(undefined); }}>{t('Send back', 'ফেরত দিন')}</button>
            <button type="button" className="c-btn c-btn--primary" onClick={async () => { if (await act({ type: 'lab.step', id: reading.id, status: 'ready' })) setReading(undefined); }}>{t('Sign and send', 'অনুমোদন করে পাঠান')}</button>
          </div>
        ) : undefined}>
          <Printable><ReportPaper job={reading} /></Printable>
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default Lab;
