import { testOf } from '../../lib/labRules';
import { careDoctor } from '../../data/careData';
import { flagOf } from '../../data/labTests';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate } from '../../lib/careSlots';
import type { LabJob } from '../../lib/clinicTypes';
import PaperHead from './PaperHead';

const ReportPaper = ({ job }: { job: LabJob }) => {
  const { t, p, n, day } = useLang();
  const test = testOf(job);
  const doctor = careDoctor(job.doctorId);
  if (!test) return null;
  const flag = { low: t('Low', 'কম'), high: t('High', 'বেশি'), ok: t('Normal', 'স্বাভাবিক'), none: '' };
  /** A scan is read in words: a table of ranges would only squeeze them. */
  const inWords = test.fields.every((f) => f.high === undefined);
  return (
    <article className="paper">
      <PaperHead orgId={job.orgId} fallback={t('Lab report', 'ল্যাব রিপোর্ট')}><div className="paper-doc"><strong>{p(test.name)}</strong><small>{job.code}</small></div></PaperHead>
      <div className="paper-who"><b>{job.patientName}</b><span>{day(dhakaDate(job.readyAt || job.at))}</span></div>
      {inWords ? test.fields.map((f, i) => <div key={f.name} className="paper-block"><h3>{f.name}</h3><p>{job.values[i] ?? ''} {f.unit}</p></div>) : <table className="paper-table">
        <thead><tr><th scope="col">{t('Test', 'পরীক্ষা')}</th><th scope="col">{t('Result', 'ফল')}</th><th scope="col">{t('Usual range', 'স্বাভাবিক সীমা')}</th></tr></thead>
        <tbody>
          {test.fields.map((f, i) => {
            const mark = flagOf(f, job.values[i] ?? '');
            return (
              <tr key={f.name} className={`is-${mark}`}>
                <th scope="row">{f.name}</th>
                <td><b>{n(job.values[i] ?? '')}</b> {f.unit}{flag[mark] ? <small>{flag[mark]}</small> : null}</td>
                <td>{f.high === undefined ? '' : `${n(f.low ?? 0)} - ${n(f.high)}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>}
      {job.note ? <div className="paper-block"><h3>{t('Note', 'মন্তব্য')}</h3><p>{job.note}</p></div> : null}
      <footer className="paper-foot"><div>{job.signedBy ? <><b>{job.signedBy}</b><small>{t('Signed by', 'অনুমোদন করেছেন')}</small></> : <b>{t('Not signed yet', 'এখনো অনুমোদন হয়নি')}</b>}{doctor ? <small>{t('Asked for by', 'পরীক্ষা দিয়েছেন')} {p(doctor.name)}</small> : null}<small>{t('Sample report from a demo.', 'ডেমোর নমুনা রিপোর্ট।')}</small></div></footer>
    </article>
  );
};

export default ReportPaper;
