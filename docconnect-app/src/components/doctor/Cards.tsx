import { MapPin, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Tag, Verified } from './Primitives';
import { hospitalSlug, type Application, type Doctor, type Job } from '../../data/doctorData';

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

export const JobCard = ({ job }: { job: Job }) => {
  const navigate = useNavigate();
  const tone = job.type === 'Full-time' ? 'success' : job.type === 'Locum' ? 'warning' : 'info';
  return (
    <article className="job-card">
      {/* The row is not one big button: the title opens the job and the
          hospital name opens the hospital, so both are reachable. */}
      <div className="job-card-main">
        <button
          type="button"
          className="job-card-logo"
          onClick={() => navigate(`/app/hospital/${hospitalSlug(job.hospital)}`)}
          aria-label={`View ${job.hospital}`}
        >
          <Avatar name={job.hospital} size={48} hospital />
        </button>
        <div className="job-card-body">
          <button type="button" className="job-card-title" onClick={() => navigate(`/app/jobs/${job.id}`)}>
            {job.title}
          </button>
          <button
            type="button"
            className="job-card-hospital"
            onClick={() => navigate(`/app/hospital/${hospitalSlug(job.hospital)}`)}
          >
            {job.hospital}
          </button>
          <span className="job-card-meta">
            <MapPin size={13} aria-hidden="true" /> {job.location}
          </span>
        </div>
        <Tag tone={tone}>{job.type}</Tag>
      </div>
      <footer className="job-card-foot">
        <span className="job-card-posted">
          Posted {job.posted} &middot; {job.applicants} Applicants
        </span>
        <button
          type="button"
          className="btn-accent-sm"
          onClick={() => navigate(`/app/jobs/${job.id}/apply`)}
        >
          Apply Now
        </button>
      </footer>
    </article>
  );
};

const STAGE_TONE: Record<Application['stage'], string> = {
  Applied: 'info',
  Shortlisted: 'warning',
  Interview: 'accent',
  Offered: 'info',
  Hired: 'success',
  Rejected: 'danger',
};

export const ApplicationCard = ({ application }: { application: Application }) => {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="application-card"
      onClick={() => navigate(`/app/applications/${application.id}`)}
    >
      <Avatar name={application.hospital} size={44} hospital />
      <span className="application-body">
        <span className="application-title">{application.title}</span>
        <span className="application-hospital">{application.hospital}</span>
        <span className="application-date">Applied on {application.appliedOn}</span>
      </span>
      <Tag tone={STAGE_TONE[application.stage]}>{application.stage}</Tag>
    </button>
  );
};
