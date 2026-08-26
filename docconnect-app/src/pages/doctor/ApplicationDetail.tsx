import { Check, FileText, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { APPLICATIONS, APPLICATION_STAGES, JOBS } from '../../data/doctorData';

const WHEN: Record<string, string> = {
  Applied: 'Application received',
  Shortlisted: 'Profile shortlisted by HR',
  Interview: 'Interview scheduled',
  Hired: 'Offer extended',
};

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
  const reached = rejected ? -1 : APPLICATION_STAGES.indexOf(application.stage);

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

          <div className="status-card">
            <div className="status-head">
              <div>
                <p className="status-current">
                  {rejected ? 'Not selected' : `Currently at: ${application.stage}`}
                </p>
                <p className="status-sub">
                  {rejected
                    ? 'This position has been filled.'
                    : `Stage ${reached + 1} of ${APPLICATION_STAGES.length}`}
                </p>
              </div>
              <Tag tone={rejected ? 'danger' : 'success'}>
                {rejected ? 'Closed' : 'Active'}
              </Tag>
            </div>

            <div className="status-steps">
              {rejected ? (
                <>
                  <div className="status-step is-done">
                    <span className="status-dot"><Check size={13} strokeWidth={3} /></span>
                    <div>
                      <p className="status-label">Applied</p>
                      <p className="status-when">{application.appliedOn}</p>
                    </div>
                  </div>
                  <div className="status-step is-rejected">
                    <span className="status-dot"><X size={13} strokeWidth={3} /></span>
                    <div>
                      <p className="status-label">Not selected</p>
                      <p className="status-when">
                        Your profile stays visible to other hospitals hiring in your specialty.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                APPLICATION_STAGES.map((s, i) => (
                  <div
                    key={s}
                    className={`status-step${i < reached ? ' is-done' : i === reached ? ' is-current' : ''}`}
                  >
                    <span className="status-dot">
                      {i < reached ? <Check size={13} strokeWidth={3} /> : i === reached ? <span className="pulse-dot" /> : null}
                    </span>
                    <div>
                      <p className="status-label">{s}</p>
                      <p className="status-when">
                        {i < reached ? WHEN[s] : i === reached ? `${WHEN[s]} — in progress` : 'Pending'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {job ? (
            <>
              <SectionHeader title="Job Details" action="View job" onAction={() => navigate(`/app/jobs/${job.id}`)} />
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
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate('/app/applications')}>
          All applications
        </button>
        <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={() => navigate('/app/messages')}>
          Message HR
        </button>
      </div>
    </>
  );
};

export default ApplicationDetail;
