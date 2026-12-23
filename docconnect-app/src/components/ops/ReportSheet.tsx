import { useState, type FormEvent } from 'react';
import { Printer, TriangleAlert } from 'lucide-react';
import { isUrgent, labTest } from '../../data/labTests';
import { careDoctor, type Pair } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { dhakaDate } from '../../lib/careSlots';
import type { LabJob } from '../../lib/clinicTypes';
import { personKey } from '../../lib/person';
import Sheet from '../doctor/Sheet';
import FileView from '../health/FileView';
import Printable from '../health/Printable';
import ReportPaper from '../health/ReportPaper';

/** Lines a pathologist writes many times a day. */
const LINES: Pair[] = [
  ['Within usual limits.', 'স্বাভাবিক সীমার মধ্যে।'], ['Repeat after one week.', 'এক সপ্তাহ পর আবার করুন।'], ['Please match with the clinical findings.', 'রোগীর উপসর্গের সাথে মিলিয়ে দেখুন।'],
  ['Sample slightly haemolysed, read with care.', 'নমুনা কিছুটা হিমোলাইজড, সতর্কভাবে দেখুন।'], ['Checked twice on the same sample.', 'একই নমুনায় দুবার পরীক্ষিত।'],
];

/** Read, compare with last time, then sign, send back or print. */
const ReportSheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const { t, p, n, day } = useLang();
  const { view, act, can } = useOps();
  const job = view.labs.find((l) => l.id === id) as LabJob;
  const [note, setNote] = useState(job.note);
  const test = labTest(job.testId)!;
  const isDraft = job.status === 'entered';
  const maySign = isDraft && can('sign');
  const urgent = test.fields.filter((f, i) => isUrgent(f, job.values[i] ?? ''));
  const before = view.labs.filter((l) => l.id !== id && l.testId === job.testId && l.status === 'ready' && l.at < job.at && personKey(l) === personKey(job)).sort((a, b) => b.at - a.at)[0];
  const step = async (status: 'collected' | 'ready') => { if (await act({ type: 'lab.step', id, status, note: status === 'ready' ? note : undefined })) onClose(); };
  const told = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); await act({ type: 'lab.told', id, who: String(new FormData(e.currentTarget).get('who')) }); };
  return (
    <Sheet title={t('Lab report', 'ল্যাব রিপোর্ট')} onClose={onClose} footer={job.status === 'ready' ? <button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button> : maySign ? (
      <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => step('collected')}>{t('Send back', 'ফেরত দিন')}</button><button type="button" className="c-btn c-btn--primary" disabled={urgent.length > 0 && !job.told} onClick={() => step('ready')}>{t('Sign and send', 'অনুমোদন করে পাঠান')}</button></div>
    ) : undefined}>
      <div className="c-form">
        {urgent.length ? (
          <section className="urgent" role="alert">
            <p className="c-inline"><TriangleAlert size={18} aria-hidden="true" /> <strong>{t('Urgent value', 'জরুরি মান')}: {urgent.map((f) => f.name).join(', ')}</strong></p>
            {job.told ? <p>{t('Passed on to', 'জানানো হয়েছে')} {job.told}</p> : can('sign') ? (
              <form className="claim" onSubmit={told}><label className="c-field"><span>{t('Who did you phone?', 'কাকে ফোন করেছেন?')}</span><input className="form-input" name="who" required maxLength={80} defaultValue={p(careDoctor(job.doctorId)?.name ?? ['', ''])} /></label><button type="submit" className="c-btn c-btn--danger">{t('Record', 'লিখুন')}</button></form>
            ) : null}
          </section>
        ) : null}
        <Printable><ReportPaper job={{ ...job, note }} /></Printable>
        {job.fileId ? <FileView id={job.fileId} /> : null}
        {before ? <section><h3 className="c-h2">{t('Last time', 'আগের বার')}, {day(dhakaDate(before.readyAt))}</h3><ul className="queue-list">{test.fields.map((f, i) => <li key={f.name}><span>{f.name}</span><strong>{n(before.values[i] ?? '')} {f.unit}</strong></li>)}</ul></section> : null}
        {maySign ? (
          <>
            <label className="c-field"><span>{t('Comment on the report', 'রিপোর্টে মন্তব্য')}</span><textarea className="form-input" rows={3} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <div className="pick-grid">{LINES.map((x) => <button key={x[0]} type="button" className="pick" onClick={() => setNote(`${note} ${p(x)}`.trim().slice(0, 400))}>{p(x)}</button>)}</div>
          </>
        ) : null}
      </div>
    </Sheet>
  );
};

export default ReportSheet;
