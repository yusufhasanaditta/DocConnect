import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { dhakaDate } from '../../lib/careSlots';
import { LAB_LOG } from '../../lib/clinicText';
import type { LabJob } from '../../lib/clinicTypes';
import { testOf } from '../../lib/labRules';
import { personKey } from '../../lib/person';
import { LineChart } from '../charts/Charts';
import FileView from './FileView';
import type { Mark } from './Viewer';

/** What goes with a report: its picture, the same test before, how the numbers
 *  moved, and anything that was corrected after signing. */
const ReportMore = ({ job, marks, onMark, withSteps = false }: { job: LabJob; marks?: Mark[]; onMark?: (at: { x: number; y: number }) => void; withSteps?: boolean }) => {
  const { t, p, n, day } = useLang();
  const { view } = useCare();
  const stamp = useStamp();
  const test = testOf(job);
  const same = view.labs.filter((l) => l.id !== job.id && l.testId === job.testId && l.status === 'ready' && l.at < job.at && personKey(l) === personKey(job)).sort((a, b) => a.at - b.at);
  const before = same.at(-1);
  const line = [...same, job];
  const number = (l: LabJob, i: number) => { const v = Number(l.values[i]); return l.values[i]?.trim() && !Number.isNaN(v) ? v : null; };
  const moving = test.fields.map((f, i) => ({ f, i, values: line.map((l) => number(l, i)) })).filter((x) => x.values.filter((v) => v !== null).length > 1);
  const change = (i: number) => { const [a, b] = [before ? number(before, i) : null, number(job, i)]; return a === null || b === null ? '' : b === a ? t('Same', 'একই') : `${b > a ? '+' : '-'}${n(Math.round(Math.abs(b - a) * 100) / 100)}`; };
  return (
    <>
      {job.fileId ? <section><h2 className="c-h2">{t('Picture or file', 'ছবি বা ফাইল')}</h2><FileView id={job.fileId} label={`${p(test.name)}, ${job.code}`} marks={marks ?? job.marks} onMark={onMark} /></section> : null}
      {before ? (
        <section className="c-card">
          <h2 className="c-h2">{t('Next to last time', 'আগের বারের পাশে')}</h2>
          <table className="paper-table"><thead><tr><th scope="col">{t('Value', 'মান')}</th><th scope="col">{day(dhakaDate(before.readyAt))}</th><th scope="col">{t('Now', 'এখন')}</th><th scope="col">{t('Change', 'বদল')}</th></tr></thead>
            <tbody>{test.fields.map((f, i) => <tr key={f.name}><th scope="row">{f.name}</th><td>{n(before.values[i] ?? '')}</td><td><b>{n(job.values[i] ?? '')}</b> {f.unit}</td><td>{change(i)}</td></tr>)}</tbody></table>
          {before.fileId ? <FileView id={before.fileId} label={`${p(test.name)}, ${day(dhakaDate(before.readyAt))}`} marks={before.marks} /> : null}
        </section>
      ) : null}
      {moving.length ? <div className="trend-grid">{moving.map(({ f, values }) => <LineChart key={f.name} title={`${f.name}${f.unit ? ` (${f.unit})` : ''}`} note={f.high === undefined ? undefined : `${t('Usual', 'স্বাভাবিক')} ${n(f.low ?? 0)} - ${n(f.high)}`} labels={line.map((l) => day(dhakaDate(l.readyAt || l.at)))} series={[{ name: f.name, values }]} />)}</div> : null}
      {job.was?.length ? (
        <section className="c-card">
          <h2 className="c-h2">{t('This report was corrected', 'রিপোর্টটি সংশোধন হয়েছে')}</h2>
          <ul className="ops-list">{[...job.was].reverse().map((w) => <li key={w.at}><div className="grow"><strong>{w.why}</strong><small>{t('It first said', 'আগে ছিল')}: {test.fields.map((f, i) => `${f.name} ${n(w.values[i] ?? '')}`).join(', ')}{w.note ? `. ${w.note}` : ''}</small><small>{w.by}, {stamp(w.at)}</small></div></li>)}</ul>
        </section>
      ) : null}
      {withSteps && job.log?.length ? <section className="c-card"><h2 className="c-h2">{t('Steps', 'ধাপ')}</h2><ol className="step-log">{job.log.map((x, i) => <li key={i}><strong>{p(LAB_LOG[x.what] ?? [x.what, x.what])}</strong><span>{x.by}, {stamp(x.at)}</span></li>)}</ol></section> : null}
    </>
  );
};

export default ReportMore;
