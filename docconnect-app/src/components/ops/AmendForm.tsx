import { useState, type FormEvent } from 'react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { LabJob } from '../../lib/clinicTypes';
import { testOf } from '../../lib/labRules';

/** Corrects a signed report. What it said before stays readable under it. */
const AmendForm = ({ job, onDone }: { job: LabJob; onDone: () => void }) => {
  const { t } = useLang();
  const { act } = useOps();
  const [values, setValues] = useState(job.values);
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'lab.amend', id: job.id, values, note: String(f.get('note')), why: String(f.get('why')) })) onDone();
  };
  return (
    <form className="c-card c-form" onSubmit={save}>
      <h2 className="c-h2">{t('Correct this report', 'রিপোর্ট সংশোধন')}</h2>
      {testOf(job).fields.map((f, i) => <label key={f.name} className="c-field"><span>{f.name} {f.unit}</span><input className="form-input" required maxLength={400} value={values[i] ?? ''} onChange={(e) => setValues(values.map((v, k) => (k === i ? e.target.value : v)))} /></label>)}
      <label className="c-field"><span>{t('Comment', 'মন্তব্য')}</span><textarea className="form-input" name="note" rows={2} maxLength={1000} defaultValue={job.note} /></label>
      <label className="c-field"><span>{t('Why it changes', 'কেন বদলাচ্ছে')}</span><input className="form-input" name="why" required maxLength={200} /></label>
      <p className="c-hint">{t('The patient and the doctor see that it was corrected, when and why.', 'রোগী ও ডাক্তার দেখবেন কখন ও কেন সংশোধন হয়েছে।')}</p>
      <div className="two-col"><button type="button" className="c-btn c-btn--quiet" onClick={onDone}>{t('Cancel', 'বাতিল')}</button><button type="submit" className="c-btn c-btn--primary">{t('Sign the correction', 'সংশোধনে স্বাক্ষর')}</button></div>
    </form>
  );
};

export default AmendForm;
