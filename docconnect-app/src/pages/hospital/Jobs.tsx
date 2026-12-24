import { useState } from 'react';
import { Briefcase, Copy, MoreVertical, Pencil, Plus, Power, Share2, Trash2, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, SearchField, Tag, TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { DepartmentMark } from '../../components/hospital/HospitalBits';
import { DaysLeft, PickRow } from '../../components/jobs/JobBits';
import { useCare } from '../../context/careContext';
import { useHiring } from '../../hooks/useJobs';
import { useLang } from '../../hooks/usePrefs';
import { useNow } from '../../hooks/useNow';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import { JOB_STAGE, JOB_STATE, JOB_TYPE } from '../../lib/careStatus';
import type { JobPost } from '../../lib/clinicTypes';
import { shareLink } from '../../lib/share';

const STATES = Object.keys(JOB_STATE) as JobPost['state'][];
const COUNTED = ['Applied', 'Shortlisted', 'Interview', 'Hired'] as const;

const Jobs = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { t, p, n, day } = useLang();
  const { act } = useCare();
  const today = dhakaDate(useNow());
  const { jobs } = useHiring();
  const [query, setQuery] = useState('');
  const [state, setState] = useState<JobPost['state'] | null>(null);
  const [menuId, setMenuId] = useState('');
  const menu = jobs.find((j) => j.id === menuId);
  const shown = jobs.filter((j) => `${j.title} ${j.department}`.toLowerCase().includes(query.trim().toLowerCase()) && (!state || j.state === state)).sort((a, b) => b.at - a.at);
  const asked = (j: JobPost) => Object.values(j.tally ?? {}).reduce((a, b) => a + b, 0);
  const run = async (action: Parameters<typeof act>[0], done: string) => { setMenuId(''); if (await act(action)) toast(done); };
  // A closed job reopened after its last day would be open to nobody.
  const turn = (j: JobPost, to: JobPost['state']) => run({ type: 'job.save', job: { ...j, state: to, deadline: to === 'Active' && j.deadline && j.deadline < today ? '' : j.deadline } }, p(JOB_STATE[to].label));
  const share = async (j: JobPost) => { setMenuId(''); const message = await shareLink(j.title, `/app/jobs/${j.id}`); if (message) toast(message); };
  return (
    <>
      <div className="screen screen--wide">
        <TopBar title={t('Our jobs', 'আমাদের চাকরি')} subtitle={t(`${jobs.length} in all`, `মোট ${n(jobs.length)}টি`)} />
        <div className="screen-pad screen-top">
          <SearchField placeholder={t('Title or department', 'পদ বা বিভাগ')} value={query} onChange={setQuery} />
          <div className="job-filters"><PickRow name={t('State', 'অবস্থা')} all={t('All', 'সব')} value={state} onChange={setState} options={STATES.map((s) => [s, JOB_STATE[s].label, jobs.filter((j) => j.state === s).length])} /></div>
          {shown.length ? <div className="card-list">{shown.map((j) => (
            <article key={j.id} className="hjob-card">
              <button type="button" className="hjob-main" onClick={() => navigate(`/hospital/jobs/${j.id}`)}>
                <DepartmentMark department={j.department} />
                <span className="hjob-body"><span className="hjob-title">{j.title}</span><span className="hjob-meta">{j.department}, {p(JOB_TYPE[j.type])}</span><span className="hjob-meta">{j.location}, {t(`${j.vacancies} ${j.vacancies === 1 ? 'post' : 'posts'}`, `${n(j.vacancies)}টি পদ`)}</span></span>
                <span className="hjob-flags"><Tag tone={JOB_STATE[j.state].tone}>{p(JOB_STATE[j.state].label)}</Tag><DaysLeft job={j} /></span>
              </button>
              <button type="button" className="hjob-stats" onClick={() => navigate(`/hospital/jobs/${j.id}/pipeline`)}>{COUNTED.map((s) => <span key={s} className="hjob-stat"><span className="hjob-stat-value">{n(j.tally?.[s] ?? 0)}</span><span className="hjob-stat-label">{p(JOB_STAGE[s].label)}</span></span>)}</button>
              <footer className="hjob-foot"><span className="hjob-posted">{t('Made', 'তৈরি')} {day(dhakaDate(j.at))}</span><button type="button" className="icon-btn" aria-label={t(`Options for ${j.title}`, `${j.title}, আরও`)} onClick={() => setMenuId(j.id)}><MoreVertical size={17} /></button></footer>
            </article>
          ))}</div> : <EmptyState icon={<Briefcase size={26} />} title={t('No jobs here', 'কোনো চাকরি নেই')} note={t('Post one and doctors can apply at once.', 'একটি দিন, ডাক্তাররা তখনই আবেদন করতে পারবেন।')} />}
        </div>
      </div>
      <div className="sticky-actions"><button type="button" className="btn-primary" onClick={() => navigate('/hospital/jobs/new')}><Plus size={18} aria-hidden="true" /> {t('Post a job', 'চাকরি দিন')}</button></div>
      {menu ? (
        <Sheet title={menu.title} onClose={() => setMenuId('')}>
          <button type="button" className="settings-row" onClick={() => navigate(`/hospital/jobs/${menu.id}/edit`)}><Pencil size={18} aria-hidden="true" /><span>{t('Edit', 'বদলান')}</span></button>
          <button type="button" className="settings-row" onClick={() => navigate(`/hospital/jobs/${menu.id}/pipeline`)}><Users size={18} aria-hidden="true" /><span>{t('Applicants', 'আবেদনকারী')}</span></button>
          {menu.state === 'Active' ? <button type="button" className="settings-row" onClick={() => share(menu)}><Share2 size={18} aria-hidden="true" /><span>{t('Share', 'শেয়ার')}</span></button> : null}
          <button type="button" className="settings-row" onClick={() => run({ type: 'job.save', job: { ...menu, id: undefined, title: `${menu.title} (copy)`, state: 'Draft' } }, t('Copied as a draft', 'খসড়া হিসেবে কপি হয়েছে'))}><Copy size={18} aria-hidden="true" /><span>{t('Copy as a draft', 'খসড়া কপি')}</span></button>
          <button type="button" className="settings-row" onClick={() => turn(menu, menu.state === 'Active' ? 'Closed' : 'Active')}><Power size={18} aria-hidden="true" /><span>{menu.state === 'Active' ? t('Close this job', 'চাকরিটি বন্ধ করুন') : t('Open this job', 'চাকরিটি খুলুন')}</span></button>
          {asked(menu) ? <p className="c-hint">{t('Doctors have applied, so this can be closed but not deleted.', 'ডাক্তাররা আবেদন করেছেন, তাই বন্ধ করা যাবে, মোছা যাবে না।')}</p>
            : <button type="button" className="settings-row settings-row--danger" onClick={() => run({ type: 'job.drop', id: menu.id }, t('Job deleted', 'চাকরি মোছা হয়েছে'))}><Trash2 size={18} aria-hidden="true" /><span>{t('Delete', 'মুছুন')}</span></button>}
        </Sheet>
      ) : null}
    </>
  );
};

export default Jobs;
