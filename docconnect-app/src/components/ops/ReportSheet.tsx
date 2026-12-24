import { useState, type FormEvent } from 'react';
import { PencilLine, Printer, Trash2, TriangleAlert } from 'lucide-react';
import { careDoctor, type Pair } from '../../data/careData';
import { isUrgent } from '../../data/labTests';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { LabJob } from '../../lib/clinicTypes';
import { testOf } from '../../lib/labRules';
import Sheet from '../doctor/Sheet';
import Printable from '../health/Printable';
import ReportMore from '../health/ReportMore';
import ReportPaper from '../health/ReportPaper';
import AmendForm from './AmendForm';

/** Lines a pathologist writes many times a day. */
const LINES: Pair[] = [
  ['Within usual limits.', 'স্বাভাবিক সীমার মধ্যে।'], ['Repeat after one week.', 'এক সপ্তাহ পর আবার করুন।'], ['Please match with the clinical findings.', 'রোগীর উপসর্গের সাথে মিলিয়ে দেখুন।'],
  ['Sample slightly haemolysed, read with care.', 'নমুনা কিছুটা হিমোলাইজড, সতর্কভাবে দেখুন।'], ['Checked twice on the same sample.', 'একই নমুনায় দুবার পরীক্ষিত।'],
];

/** Read, compare with last time, then sign, send back, correct or print. */
const ReportSheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const { t, p } = useLang();
  const { view, act, can } = useOps();
  const job = view.labs.find((l) => l.id === id) as LabJob;
  const [note, setNote] = useState(job.note);
  const [asking, setAsking] = useState<'recheck' | 'amend'>();
  const [spot, setSpot] = useState<{ x: number; y: number }>();
  const marks = job.marks ?? [];
  const isDraft = job.status === 'entered';
  const maySign = isDraft && can('sign');
  const urgent = testOf(job).fields.filter((f, i) => isUrgent(f, job.values[i] ?? ''));
  const sign = async () => { if (await act({ type: 'lab.step', id, status: 'ready', note })) onClose(); };
  const back = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); if (await act({ type: 'lab.step', id, status: 'collected', note: String(new FormData(e.currentTarget).get('why')) })) onClose(); };
  const told = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); await act({ type: 'lab.told', id, who: String(new FormData(e.currentTarget).get('who')) }); };
  const mark = async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); if (spot && await act({ type: 'lab.mark', id, marks: [...marks, { ...spot, text: String(new FormData(e.currentTarget).get('text')) }] })) setSpot(undefined); };
  return (
    <Sheet title={t('Lab report', 'ল্যাব রিপোর্ট')} onClose={onClose} footer={job.status === 'ready' ? (
      <div className="two-col">{can('sign') ? <button type="button" className="c-btn c-btn--soft" onClick={() => setAsking('amend')}><PencilLine size={18} aria-hidden="true" /> {t('Correct', 'সংশোধন')}</button> : null}<button type="button" className="c-btn c-btn--primary" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button></div>
    ) : maySign ? (
      <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setAsking('recheck')}>{t('Send back', 'ফেরত দিন')}</button><button type="button" className="c-btn c-btn--primary" disabled={urgent.length > 0 && !job.told} onClick={sign}>{t('Sign and send', 'অনুমোদন করে পাঠান')}</button></div>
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
        {asking === 'recheck' ? <form className="c-card claim" onSubmit={back}><label className="c-field"><span>{t('What should be checked again?', 'কী আবার দেখতে হবে?')}</span><input className="form-input" name="why" required autoFocus maxLength={400} /></label><button type="submit" className="c-btn c-btn--primary">{t('Send back', 'ফেরত দিন')}</button></form> : null}
        {asking === 'amend' ? <AmendForm job={job} onDone={() => setAsking(undefined)} /> : null}
        <Printable><ReportPaper job={{ ...job, note }} /></Printable>
        <ReportMore job={job} withSteps onMark={maySign ? setSpot : undefined} />
        {maySign && marks.length ? <div className="c-chips">{marks.map((m, i) => <button key={i} type="button" className="c-pill" onClick={() => act({ type: 'lab.mark', id, marks: marks.filter((_, k) => k !== i) })}><Trash2 size={15} aria-hidden="true" /> {m.text}</button>)}</div> : null}
        {maySign ? (
          <>
            <label className="c-field"><span>{t('Comment on the report', 'রিপোর্টে মন্তব্য')}</span><textarea className="form-input" rows={3} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <div className="pick-grid">{LINES.map((x) => <button key={x[0]} type="button" className="pick" onClick={() => setNote(`${note} ${p(x)}`.trim().slice(0, 400))}>{p(x)}</button>)}</div>
          </>
        ) : null}
      </div>
      {spot ? <Sheet title={t('What is here?', 'এখানে কী আছে?')} onClose={() => setSpot(undefined)} footer={<button type="submit" form="mark" className="c-btn c-btn--primary c-btn--block">{t('Add the mark', 'চিহ্ন যোগ')}</button>}><form id="mark" onSubmit={mark}><label className="c-field"><span>{t('Note', 'মন্তব্য')}</span><input className="form-input" name="text" required autoFocus maxLength={120} /></label></form></Sheet> : null}
    </Sheet>
  );
};

export default ReportSheet;
