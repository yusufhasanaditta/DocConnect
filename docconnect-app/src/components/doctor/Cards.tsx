import { Bookmark, Heart, MapPin, MessageCircle, MessageSquare, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, StatusPill, Tag, Verified } from './Primitives';
import type { Application, Doctor, Job, Post } from '../../data/doctorData';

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
          <StatusPill status={doctor.availability} />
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
      <button type="button" className="job-card-main" onClick={() => navigate(`/app/jobs/${job.id}`)}>
        <Avatar name={job.hospital} size={48} hospital />
        <span className="job-card-body">
          <span className="job-card-title">{job.title}</span>
          <span className="job-card-hospital">{job.hospital}</span>
          <span className="job-card-meta">
            <MapPin size={13} aria-hidden="true" /> {job.location}
          </span>
        </span>
        <Tag tone={tone}>{job.type}</Tag>
      </button>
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

const MEDIA_LABEL: Record<string, string> = {
  ecg: 'ECG trace',
  child: 'Child receiving care',
  camp: 'Health camp',
};

export const PostCard = ({ post }: { post: Post }) => (
  <article className="post-card">
    <header className="post-head">
      <Avatar src={post.avatar} name={post.author} size={40} />
      <div className="post-head-body">
        <span className="post-author">
          {post.author}
          <Verified size={14} />
        </span>
        <span className="post-meta">
          {post.specialty} &middot; {post.time}
        </span>
      </div>
    </header>

    <Tag tone={post.kind === 'Case Discussion' ? 'accent' : 'info'}>{post.kind}</Tag>

    <div className="post-body">
      <div className="post-text">
        <h3 className="post-title">{post.title}</h3>
        <p className="post-excerpt">{post.body}</p>
      </div>
      {post.media ? (
        <span className={`post-media post-media--${post.media}`} role="img" aria-label={MEDIA_LABEL[post.media]} />
      ) : null}
    </div>

    <footer className="post-actions">
      <button type="button" className="post-action">
        <Heart size={16} aria-hidden="true" /> {post.likes}
      </button>
      <button type="button" className="post-action">
        <MessageSquare size={16} aria-hidden="true" /> {post.comments} Comments
      </button>
      <button type="button" className="post-action">
        <Share2 size={16} aria-hidden="true" /> Share
      </button>
      <button type="button" className="post-action post-action--end" aria-label="Save post">
        <Bookmark size={16} />
      </button>
    </footer>
  </article>
);

const STAGE_TONE: Record<Application['stage'], string> = {
  Applied: 'info',
  Shortlisted: 'warning',
  Interview: 'accent',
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
