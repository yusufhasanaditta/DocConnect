import { Check, FileText } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { APPLICATIONS, APPLICATION_STAGES, JOBS } from '../../data/doctorData';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const application = APPLICATIONS.find((a) => a.id === id);
  const job = JOBS.find((j) => j.id === application?.jobId);

  if (!application) {
    return (
      <div className="screen">
        <TopBar title="Application" />
        <EmptyState icon={<FileText size={26} />} title="Application not found" note="It may have been withdrawn." />
      </div>
    );
  }

  const rejected = application.stage === 'Rejected';
  const reached = rejected ? 0 : APPLICATION_STAGES.indexOf(application.stage);

  return (
    <>
      <div className="screen">
        <TopBar title="Application Details" />

        <div className="detail-hero">
          <Avatar name={application.hospital} size={50} hospital />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="detail-title" style={{ fontSize: 16 }}>{application.title}</h2>
            <p className="detail-sub" style={{ fontSize: 13 }}>{application.hospital}</p>
            <p className="detail-meta">Applied on {application.appliedOn}</p>
          </div>
          <Tag tone={rejected ? 'danger' : 'info'}>{application.stage}</Tag>
        </div>

        <div className="screen-pad">
          <SectionHeader title="Application Status" />
          {rejected ? (
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', textAlign: 'left', lineHeight: 1.6 }}>
              This position has been filled. Your profile stays visible to other hospitals
              searching for your specialization.
            </p>
          ) : (
            <div className="progress-track">
              {APPLICATION_STAGES.map((s, i) => (
                <div key={s} style={{ display: 'contents' }}>
                  {i > 0 && <span className={`progress-line${i <= reached ? ' is-done' : ''}`} aria-hidden="true" />}
                  <div className={`progress-node${i < reached ? ' is-done' : i === reached ? ' is-current' : ''}`}>
                    <span className="progress-dot">{i <= reached ? <Check size={12} strokeWidth={3} /> : null}</span>
                    <span className="progress-label">{s}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {job ? (
            <>
              <SectionHeader title="Job Details" />
              <dl className="card" style={{ padding: '2px 14px' }}>
                <div className="review-row"><dt>Employment Type</dt><dd>{job.type}</dd></div>
                <div className="review-row"><dt>Department</dt><dd>{job.department}</dd></div>
                <div className="review-row"><dt>Experience</dt><dd>{job.experience}</dd></div>
                <div className="review-row"><dt>Vacancies</dt><dd>{job.vacancies}</dd></div>
                <div className="review-row"><dt>Location</dt><dd>{job.location}</dd></div>
              </dl>
            </>
          ) : null}
        </div>
      </div>

      <div className="sticky-actions">
        {job ? (
          <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate(`/app/jobs/${job.id}`)}>
            View Job
          </button>
        ) : null}
        <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={() => navigate('/app/messages')}>
          Message HR
        </button>
      </div>
    </>
  );
};

export default ApplicationDetail;
