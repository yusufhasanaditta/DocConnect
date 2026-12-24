import { Bookmark, Building2, MapPin, Share2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, TopBar } from '../../components/doctor/Primitives';
import { DaysLeft, StageTag } from '../../components/jobs/JobBits';
import JobFacts from '../../components/jobs/JobFacts';
import { useAppState } from '../../context/AppStateContext';
import { toggleId } from '../../context/appState';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useOpenJobs } from '../../hooks/useJobs';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { shareLink } from '../../lib/share';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { t, n, ago } = useLang();
  const now = useNow();
  const { view } = useCare();
  const { state, update } = useAppState();
  const open = useOpenJobs();
  const job = view.jobs.find((j) => j.id === id);
  if (!job) return <div className="screen"><TopBar title={t('Job', 'চাকরি')} /><EmptyState icon={<Building2 size={26} />} title={t('Job not found', 'চাকরিটি পাওয়া যায়নি')} note={t('The hospital may have closed it.', 'হাসপাতাল হয়তো এটি বন্ধ করেছে।')} /></div>;
  const saved = state.savedJobs.includes(job.id);
  const asked = view.applies.find((x) => x.jobId === job.id && x.stage !== 'Withdrawn');
  const toggle = () => { update((s) => ({ savedJobs: toggleId(s.savedJobs, job.id) })); toast(saved ? t('Removed from saved', 'রাখা তালিকা থেকে সরানো হয়েছে') : t('Job saved', 'চাকরিটি রাখা হয়েছে')); };
  const share = async () => { const message = await shareLink(job.title, `/app/jobs/${job.id}`); if (message) toast(message); };
  return (
    <>
      <div className="screen">
        <TopBar title={t('Job', 'চাকরি')} right={<>
          <button type="button" className="icon-btn" aria-label={t('Save job', 'চাকরি রাখুন')} aria-pressed={saved} onClick={toggle}><Bookmark size={19} fill={saved ? 'currentColor' : 'none'} /></button>
          <button type="button" className="icon-btn" aria-label={t('Share job', 'শেয়ার করুন')} onClick={share}><Share2 size={19} /></button>
        </>} />
        <div className="detail-hero">
          <Avatar name={job.place} size={56} hospital />
          <div className="grow">
            <h2 className="detail-title">{job.title}</h2>
            <p className="detail-sub"><Link to={`/app/hospital/${job.orgId}`}>{job.place}</Link></p>
            <p className="detail-meta"><MapPin size={13} aria-hidden="true" /> {job.location}, {ago(job.at, Math.max(now, job.at))}, {t(`${job.tally?.Applied ?? 0} applied`, `${n(job.tally?.Applied ?? 0)} জন আবেদন করেছেন`)}</p>
            <p><DaysLeft job={job} /></p>
          </div>
        </div>
        <div className="screen-pad work-page"><JobFacts job={job} /></div>
      </div>
      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" aria-pressed={saved} onClick={toggle}>{saved ? t('Saved', 'রাখা আছে') : t('Save', 'রাখুন')}</button>
        {asked ? <button type="button" className="btn-primary" onClick={() => navigate(`/app/applications/${asked.id}`)}>{t('My application', 'আমার আবেদন')} <StageTag stage={asked.stage} /></button>
          : <button type="button" className="btn-primary" disabled={!open.some((j) => j.id === job.id)} onClick={() => navigate(`/app/jobs/${job.id}/apply`)}>{open.some((j) => j.id === job.id) ? t('Apply', 'আবেদন করুন') : t('Closed', 'বন্ধ')}</button>}
      </div>
    </>
  );
};

export default JobDetail;
