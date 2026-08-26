import {
  BadgeCheck, CalendarPlus, ChevronLeft, FileText, MapPin, MessageCircle,
  MoreHorizontal, UserX,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, Verified } from '../../components/doctor/Primitives';
import { EDUCATION, EXPERIENCE } from '../../data/doctorData';
import { APPLICANTS, HOSPITAL_JOBS, stageTone } from '../../data/hospitalData';

const ApplicantProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const applicant = APPLICANTS.find((a) => a.id === id);
  const job = HOSPITAL_JOBS.find((j) => j.id === applicant?.jobId);

  if (!applicant) {
    return (
      <div className="screen">
        <EmptyState icon={<UserX size={26} />} title="Applicant not found" note="This application may have been withdrawn." />
      </div>
    );
  }

  return (
    <>
      <div className="screen">
        <header className="profile-cover">
          <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back">
            <ChevronLeft size={22} />
          </button>
          <button type="button" className="icon-btn" aria-label="More options">
            <MoreHorizontal size={22} />
          </button>
        </header>

        <div className="profile-identity">
          <span className="profile-photo-wrap">
            <img className="profile-photo" src={applicant.avatar} alt={applicant.name} width={104} height={104} />
            <span className="profile-photo-tick"><Verified size={21} /></span>
          </span>
          <h1 className="profile-name">{applicant.name}</h1>
          <p className="profile-line">{applicant.specialty}</p>
          <p className="profile-line profile-line--dim">
            <MapPin size={13} aria-hidden="true" /> {applicant.location}
          </p>
          <div className="profile-badges">
            <span className="tag tone-success">
              <BadgeCheck size={12} aria-hidden="true" /> BMDC {applicant.bmdc}
            </span>
            <Tag tone={stageTone[applicant.stage]}>{applicant.stage}</Tag>
          </div>

          <div className="stat-rail stat-rail--four">
            {[
              { v: String(applicant.years), l: 'Years Exp.' },
              { v: '2', l: 'Affiliations' },
              { v: '1.2k', l: 'Followers' },
              { v: '54', l: 'Endorsements' },
            ].map((s) => (
              <div key={s.l} className="stat-tile">
                <span className="stat-tile-value">{s.v}</span>
                <span className="stat-tile-label">{s.l}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="screen-pad">
          {job ? (
            <>
              <SectionHeader title="Applied for" />
              <button type="button" className="applied-card" onClick={() => navigate(`/hospital/jobs/${job.id}`)}>
                <span className="applied-body">
                  <span className="applied-title">{job.title}</span>
                  <span className="applied-meta">{job.department} Department &middot; {job.type}</span>
                  <span className="applied-meta">Applied on {applicant.appliedOn}</span>
                </span>
                <Tag tone={stageTone[applicant.stage]}>{applicant.stage}</Tag>
              </button>
            </>
          ) : null}

          <SectionHeader title="About" />
          <p className="prose">{applicant.about}</p>

          <SectionHeader title="Resume" />
          <button type="button" className="file-row" style={{ width: '100%' }}>
            <span className="file-icon"><FileText size={19} aria-hidden="true" /></span>
            <span className="file-body">
              <span className="file-name">{applicant.resume}</span>
              <span className="file-meta">PDF &middot; 1.2 MB</span>
            </span>
            <span className="btn-accent-sm">View</span>
          </button>

          <SectionHeader title="Experience" />
          <div className="timeline">
            {EXPERIENCE.map((e) => (
              <div key={e.role + e.org} className="timeline-item">
                <Avatar name={e.org} size={38} hospital />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="timeline-head">
                    <p className="timeline-role">{e.role}</p>
                    {e.current ? <span className="tag tone-success">Current</span> : null}
                  </div>
                  <p className="timeline-org">{e.org}</p>
                  <p className="timeline-period">{e.period} &middot; {e.span}</p>
                </div>
              </div>
            ))}
          </div>

          <SectionHeader title="Education" />
          <div className="timeline">
            {EDUCATION.map((e) => (
              <div key={e.degree} className="timeline-item">
                <span className="cert-thumb" style={{ borderRadius: '50%' }}>
                  <BadgeCheck size={19} aria-hidden="true" />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="timeline-role">{e.degree}</p>
                  <p className="timeline-org">{e.org}</p>
                  <p className="timeline-period">{e.period}</p>
                </div>
              </div>
            ))}
          </div>

          <SectionHeader title="Actions" />
          <button type="button" className="settings-row" onClick={() => navigate(`/hospital/interviews/new?applicant=${applicant.id}`)}>
            <CalendarPlus size={18} aria-hidden="true" />
            <span>Schedule an interview</span>
          </button>
          <button type="button" className="settings-row" onClick={() => navigate(`/hospital/chat/${applicant.id}`)}>
            <MessageCircle size={18} aria-hidden="true" />
            <span>Message applicant</span>
          </button>
        </div>
      </div>

      <div className="sticky-actions">
        <button
          type="button"
          className="btn-outline-gray"
          style={{ flex: 1 }}
          onClick={() => navigate(`/hospital/chat/${applicant.id}`)}
        >
          <MessageCircle size={17} aria-hidden="true" /> Message
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ flex: 2 }}
          onClick={() => navigate(`/hospital/applicants/${applicant.id}/status`)}
        >
          Update Status
        </button>
      </div>
    </>
  );
};

export default ApplicantProfile;
