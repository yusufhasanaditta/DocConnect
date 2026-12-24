import { MapPin, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Tag, Verified } from './Primitives';
import type { Doctor } from '../../data/doctorData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useNow } from '../../hooks/useNow';
import { dhakaDate } from '../../lib/careSlots';
import { JOB_TYPE } from '../../lib/careStatus';
import type { JobApply, JobPost } from '../../lib/clinicTypes';
import { DaysLeft, StageTag } from '../jobs/JobBits';

/** Doctor as peers see them. Career availability is for verified hospitals
 *  only, so it does not appear here. */
export const DoctorCard = ({ doctor }: { doctor: Doctor }) => {
  const navigate = useNavigate();
  return (
    <article className="doctor-card">
      <button
        type="button"
        className="doctor-card-main"
        onClick={() => navigate(`/app/doctor/${doctor.id}`)}
      >
        <Avatar src={doctor.avatar} name={doctor.name} size={54} />
        <span className="doctor-card-body">
          <span className="doctor-card-name">
            {doctor.name}
            <Verified />
          </span>
          <span className="doctor-card-meta">{doctor.specialty}</span>
          <span className="doctor-card-meta">
            {doctor.years} yrs exp &middot; {doctor.location}
          </span>
        </span>
      </button>
      <button
        type="button"
        className="icon-btn icon-btn--accent"
        aria-label={`Message ${doctor.name}`}
        onClick={() => navigate(`/app/chat/${doctor.id}`)}
      >
        <MessageCircle size={20} />
      </button>
    </article>
  );
};

export const JobCard = ({ job }: { job: JobPost }) => {
  const navigate = useNavigate();
  const { view } = useCare();
  const { t, p, n, ago } = useLang();
  const now = useNow();
  const asked = view.applies.find((x) => x.jobId === job.id && x.stage !== 'Withdrawn');
  const place = () => navigate(`/app/hospital/${job.orgId}`);
  const count = job.tally?.Applied ?? 0;
  return (
    <article className="job-card">
      {/* The row is not one big button: the title opens the job and the
          hospital name opens the hospital, so both are reachable. */}
      <div className="job-card-main">
        <button type="button" className="job-card-logo" onClick={place} aria-label={t(`Open ${job.place}`, `${job.place} খুলুন`)}><Avatar name={job.place} size={48} hospital /></button>
        <div className="job-card-body">
          <button type="button" className="job-card-title" onClick={() => navigate(`/app/jobs/${job.id}`)}>{job.title}</button>
          <button type="button" className="job-card-hospital" onClick={place}>{job.place}</button>
          <span className="job-card-meta"><MapPin size={13} aria-hidden="true" /> {job.location}{job.salary ? `, ${job.salary}` : ''}</span>
        </div>
        <Tag tone={job.type === 'Full-time' ? 'success' : job.type === 'Locum' ? 'warning' : 'info'}>{p(JOB_TYPE[job.type])}</Tag>
      </div>
      <footer className="job-card-foot">
        <span className="job-card-posted">{ago(job.at, Math.max(now, job.at))}, {t(`${count} applied`, `${n(count)} জন আবেদন করেছেন`)} <DaysLeft job={job} /></span>
        {asked
          ? <button type="button" className="c-btn c-btn--soft" onClick={() => navigate(`/app/applications/${asked.id}`)}>{t('See my application', 'আমার আবেদন')}</button>
          : <button type="button" className="btn-accent-sm" onClick={() => navigate(`/app/jobs/${job.id}/apply`)}>{t('Apply', 'আবেদন')}</button>}
      </footer>
    </article>
  );
};

export const ApplicationCard = ({ apply }: { apply: JobApply }) => {
  const navigate = useNavigate();
  const { t, day } = useLang();
  return (
    <button type="button" className="application-card" onClick={() => navigate(`/app/applications/${apply.id}`)}>
      <Avatar name={apply.place} size={44} hospital />
      <span className="application-body">
        <span className="application-title">{apply.jobTitle}</span>
        <span className="application-hospital">{apply.place}</span>
        <span className="application-date">{t('Applied', 'আবেদন')} {day(dhakaDate(apply.at))}</span>
      </span>
      <StageTag stage={apply.stage} />
    </button>
  );
};
