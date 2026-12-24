import { Building2, MapPin, Pencil, Share2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, Tag, TopBar } from '../../components/doctor/Primitives';
import { DepartmentMark } from '../../components/hospital/HospitalBits';
import ApplicantCard from '../../components/jobs/ApplicantCard';
import { DaysLeft } from '../../components/jobs/JobBits';
import JobFacts from '../../components/jobs/JobFacts';
import { useHiring } from '../../hooks/useJobs';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { JOB_STAGE, JOB_STATE } from '../../lib/careStatus';
import { STAGE_ORDER } from '../../lib/selfRules';
import { shareLink } from '../../lib/share';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { t, p, n } = useLang();
  const { jobs, applies } = useHiring(id);
  const job = jobs.find((j) => j.id === id);
  if (!job) return <div className="screen"><TopBar title={t('Job', 'চাকরি')} /><EmptyState icon={<Building2 size={26} />} title={t('Job not found', 'চাকরিটি পাওয়া যায়নি')} note={t('It may have been deleted.', 'এটি হয়তো মুছে ফেলা হয়েছে।')} /></div>;
  // Doctors open their own address for a job, so that is the one to share.
  const share = async () => { const message = await shareLink(job.title, `/app/jobs/${job.id}`); if (message) toast(message); };
  return (
    <>
      <div className="screen">
        <TopBar title={t('Job', 'চাকরি')} right={<>
          <button type="button" className="icon-btn" aria-label={t('Edit job', 'চাকরি বদলান')} onClick={() => navigate(`/hospital/jobs/${job.id}/edit`)}><Pencil size={18} /></button>
          {job.state === 'Active' ? <button type="button" className="icon-btn" aria-label={t('Share job', 'শেয়ার করুন')} onClick={share}><Share2 size={18} /></button> : null}
        </>} />
        <div className="detail-hero">
          <DepartmentMark department={job.department} size={52} />
          <div className="grow"><h2 className="detail-title">{job.title}</h2><p className="detail-meta"><MapPin size={13} aria-hidden="true" /> {job.location}</p><p><Tag tone={JOB_STATE[job.state].tone}>{p(JOB_STATE[job.state].label)}</Tag> <DaysLeft job={job} /></p></div>
        </div>
        <div className="screen-pad work-page">
          <button type="button" className="stat-rail stat-rail--five" onClick={() => navigate(`/hospital/jobs/${job.id}/pipeline`)}>{STAGE_ORDER.map((s) => <span key={s} className="stat-tile"><span className="stat-tile-value">{n(applies.filter((a) => a.stage === s).length)}</span><span className="stat-tile-label">{p(JOB_STAGE[s].label)}</span></span>)}</button>
          {applies.length ? <section><h2 className="c-h2">{t('Latest applicants', 'সাম্প্রতিক আবেদনকারী')}</h2><div className="card-list">{[...applies].sort((a, b) => b.at - a.at).slice(0, 3).map((a) => <ApplicantCard key={a.id} apply={a} stage />)}</div></section> : null}
          <JobFacts job={job} />
        </div>
      </div>
      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" onClick={() => navigate('/hospital/doctors')}>{t('Find doctors', 'ডাক্তার খুঁজুন')}</button>
        <button type="button" className="btn-primary" onClick={() => navigate(`/hospital/jobs/${job.id}/pipeline`)}>{t('Applicants', 'আবেদনকারী')} {n(applies.length)}</button>
      </div>
    </>
  );
};

export default JobDetail;
