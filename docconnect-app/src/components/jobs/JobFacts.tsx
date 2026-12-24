import { useLang } from '../../hooks/usePrefs';
import { JOB_TYPE } from '../../lib/careStatus';
import type { JobPost } from '../../lib/clinicTypes';

/** The body of a job, the same words on both sides. */
const JobFacts = ({ job }: { job: JobPost }) => {
  const { t, p, n, day } = useLang();
  const facts = [
    [t('Kind', 'ধরন'), p(JOB_TYPE[job.type])], [t('Department', 'বিভাগ'), job.department], [t('Experience', 'অভিজ্ঞতা'), job.experience], [t('Degree', 'ডিগ্রি'), job.qualification],
    [t('Posts', 'পদ সংখ্যা'), n(job.vacancies)], [t('Pay', 'বেতন'), job.salary], [t('Place', 'জায়গা'), job.location], [t('Apply by', 'শেষ তারিখ'), job.deadline ? day(job.deadline) : t('No last day', 'নির্দিষ্ট নেই')],
  ].filter(([, v]) => v);
  const lists: [string, string[]][] = [[t('What they ask for', 'যা চাওয়া হয়েছে'), job.requirements], [t('The work', 'কাজ'), job.responsibilities]];
  return (
    <>
      {job.overview ? <section className="c-card"><h2 className="c-h2">{t('About the job', 'চাকরির কথা')}</h2><p>{job.overview}</p></section> : null}
      <section className="c-card"><h2 className="c-h2">{t('At a glance', 'এক নজরে')}</h2><dl className="fact-list">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
      {lists.map(([title, items]) => (items.length ? <section key={title} className="c-card"><h2 className="c-h2">{title}</h2><ul className="plain-dots">{items.map((x) => <li key={x}>{x}</li>)}</ul></section> : null))}
    </>
  );
};

export default JobFacts;
