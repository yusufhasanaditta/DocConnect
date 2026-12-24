import { testOf } from '../../lib/labRules';
import { useState, type FormEvent } from 'react';
import { flagOf, isUrgent } from '../../data/labTests';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { LabJob } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';
import UploadField from '../health/UploadField';

/** Typed values, a scan or both. Nothing reaches the patient until signed. */
const ResultSheet = ({ job, onClose }: { job: LabJob; onClose: () => void }) => {
  const { t, p } = useLang();
  const { act } = useOps();
  const test = testOf(job);
  const [values, setValues] = useState(test.fields.map((_, i) => job.values[i] ?? ''));
  const [fileId, setFileId] = useState(job.fileId);
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const note = String(new FormData(e.currentTarget).get('note') ?? '');
    const seeFile = t('See the attached file', 'সংযুক্ত ফাইল দেখুন');
    if (await act({ type: 'lab.step', id: job.id, status: 'entered', values: values.map((v) => v.trim() || seeFile), note, fileId: fileId || undefined })) onClose();
  };
  return (
    <Sheet title={p(test.name)} onClose={onClose} footer={<button type="submit" form="result" className="c-btn c-btn--primary c-btn--block">{t('Send for signature', 'অনুমোদনের জন্য পাঠান')}</button>}>
      <form id="result" className="c-form" onSubmit={save}>
        <p className="c-sub">{job.patientName}, {job.code}</p>
        {test.fields.map((f, i) => {
          const flag = flagOf(f, values[i]);
          return (
            <label key={f.name} className="c-field"><span>{f.name}{f.high === undefined ? '' : ` (${f.low ?? 0} - ${f.high} ${f.unit})`}{isUrgent(f, values[i]) ? <span className="c-danger">{t('Urgent value', 'জরুরি মান')}</span> : flag === 'low' || flag === 'high' ? <span className="c-danger">{flag === 'low' ? t('Low', 'কম') : t('High', 'বেশি')}</span> : null}</span>
              <input className="form-input" required={!fileId} inputMode={f.high === undefined ? 'text' : 'decimal'} pattern={f.high === undefined ? undefined : '[0-9]+([.][0-9]+)?'} maxLength={200} value={values[i]} onChange={(e) => setValues(values.map((v, k) => (k === i ? e.target.value : v)))} /></label>
          );
        })}
        <UploadField value={fileId} onChange={setFileId} label={t('Attach the machine print, film or PDF', 'মেশিনের প্রিন্ট, ফিল্ম বা পিডিএফ দিন')} />
        <label className="c-field"><span>{t('Note', 'মন্তব্য')}</span><textarea className="form-input" name="note" rows={2} maxLength={400} defaultValue={job.note} /></label>
      </form>
    </Sheet>
  );
};

export default ResultSheet;
