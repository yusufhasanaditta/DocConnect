import { useState } from 'react';
import { Bookmark, Briefcase, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, SearchField, TopBar } from '../../components/doctor/Primitives';
import { JobCard } from '../../components/doctor/Cards';
import { PickRow } from '../../components/jobs/JobBits';
import { useOpenJobs } from '../../hooks/useJobs';
import { useLang } from '../../hooks/usePrefs';
import { JOB_TYPE } from '../../lib/careStatus';
import type { JobPost } from '../../lib/clinicTypes';

const TYPES = Object.keys(JOB_TYPE) as JobPost['type'][];

const Jobs = () => {
  const navigate = useNavigate();
  const { t } = useLang();
  const jobs = useOpenJobs();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<JobPost['type'] | null>(null);
  const [department, setDepartment] = useState('');
  const [soon, setSoon] = useState(false);
  const q = query.trim().toLowerCase();
  const found = jobs.filter((j) => `${j.title} ${j.place} ${j.department} ${j.location}`.toLowerCase().includes(q) && (!type || j.type === type) && (!department || j.department === department));
  const shown = soon ? [...found].sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9')) : found;
  return (
    <div className="screen screen--wide">
      <TopBar title={t('Jobs', 'চাকরি')} right={<>
        <button type="button" className="icon-btn" onClick={() => navigate('/app/applications')} aria-label={t('My applications', 'আমার আবেদন')}><FileText size={20} /></button>
        <button type="button" className="icon-btn" onClick={() => navigate('/app/saved')} aria-label={t('Saved jobs', 'রাখা চাকরি')}><Bookmark size={20} /></button>
      </>} />
      <div className="screen-pad screen-top">
        <SearchField placeholder={t('Title, hospital or department', 'পদ, হাসপাতাল বা বিভাগ')} value={query} onChange={setQuery} />
        <div className="job-filters">
          <PickRow name={t('Kind of job', 'চাকরির ধরন')} all={t('All', 'সব')} value={type} onChange={setType} options={TYPES.map((x) => [x, JOB_TYPE[x], jobs.filter((j) => j.type === x).length])} />
          <div className="two-col">
            <select className="form-input" aria-label={t('Department', 'বিভাগ')} value={department} onChange={(e) => setDepartment(e.target.value)}><option value="">{t('Every department', 'সব বিভাগ')}</option>{[...new Set(jobs.map((j) => j.department))].sort().map((d) => <option key={d}>{d}</option>)}</select>
            <select className="form-input" aria-label={t('Order', 'ক্রম')} value={soon ? 'soon' : ''} onChange={(e) => setSoon(e.target.value === 'soon')}><option value="">{t('Newest first', 'নতুন আগে')}</option><option value="soon">{t('Closing soon', 'শেষ তারিখ আগে')}</option></select>
          </div>
        </div>
        {shown.length ? <div className="card-list">{shown.map((j) => <JobCard key={j.id} job={j} />)}</div>
          : <EmptyState icon={<Briefcase size={26} />} title={t('No jobs match', 'কোনো চাকরি মেলেনি')} note={t('Try another word or clear the filters.', 'অন্য শব্দ লিখুন বা ফিল্টার তুলে দিন।')} />}
      </div>
    </div>
  );
};

export default Jobs;
