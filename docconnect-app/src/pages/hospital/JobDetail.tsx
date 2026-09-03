import { useState } from 'react';
import {
  Building2, Check, CircleDollarSign, GraduationCap, MapPin, Pencil, Share2, TrendingUp, Users,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar, Verified } from '../../components/doctor/Primitives';
import { HOSPITAL, HOSPITAL_JOBS, applicantsFor } from '../../data/hospitalData';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = HOSPITAL_JOBS.find((j) => j.id === id);
  const [shared, setShared] = useState(false);

  const share = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/hospital/jobs/${id}`).catch(() => {});
    setShared(true);
    window.setTimeout(() => setShared(false), 1800);
  };

  if (!job) {
    return (
      <div className="screen">
        <TopBar title="Job" />
        <EmptyState icon={<Building2 size={26} />} title="Job not found" note="This posting may have been removed." />
      </div>
    );
  }

  const specs = [
    { Icon: Building2, label: 'Employment Type', value: job.type },
    { Icon: TrendingUp, label: 'Experience', value: job.experience },
    { Icon: GraduationCap, label: 'Qualification', value: job.qualification },
    { Icon: Users, label: 'Vacancies', value: String(job.vacancies) },
    { Icon: CircleDollarSign, label: 'Salary', value: job.salary },
    { Icon: MapPin, label: 'Location', value: job.location },
  ];

  const applicants = applicantsFor(job.id);

  return (
    <>
      <div className="screen">
        <TopBar
          title="Job Details"
          right={
            <>
              <button
                type="button"
                className="icon-btn"
                aria-label="Edit job"
                onClick={() => navigate(`/hospital/jobs/${job.id}/edit`)}
              >
                <Pencil size={18} />
              </button>
              <button type="button" className="icon-btn" aria-label="Share job" onClick={share}>
                {shared ? <Check size={18} /> : <Share2 size={18} />}
              </button>
            </>
          }
        />

        <div className="detail-hero">
          <Avatar src={HOSPITAL.logo} name={HOSPITAL.name} size={52} hospital />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="detail-title">{job.title}</h2>
            <p className="detail-sub">
              {job.department} Department
              <Verified size={14} />
            </p>
            <p className="detail-meta">
              <MapPin size={13} aria-hidden="true" /> {job.location}
            </p>
            <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
              <Tag tone={job.type === 'Locum' ? 'warning' : 'success'}>{job.type}</Tag>
              <Tag tone={job.state === 'Active' ? 'success' : 'muted'}>{job.state}</Tag>
            </div>
          </div>
        </div>

        <div className="screen-pad">
          <SectionHeader title="Pipeline" action="Open" onAction={() => navigate(`/hospital/jobs/${job.id}/pipeline`)} />
          <div className="stat-rail stat-rail--four">
            {[
              { v: job.applications, l: 'Applied' },
              { v: job.shortlisted, l: 'Shortlisted' },
              { v: job.interview, l: 'Interview' },
              { v: job.hired, l: 'Hired' },
            ].map((s) => (
              <button
                key={s.l}
                type="button"
                className="stat-tile"
                onClick={() => navigate(`/hospital/jobs/${job.id}/pipeline`)}
              >
                <span className="stat-tile-value">{s.v}</span>
                <span className="stat-tile-label">{s.l}</span>
              </button>
            ))}
          </div>

          <SectionHeader title="Job Overview" />
          <p className="prose">{job.overview}</p>

          <SectionHeader title="At a glance" />
          <div className="spec-grid card" style={{ padding: '2px 14px' }}>
            {specs.map(({ Icon, label, value }) => (
              <div key={label} className="spec-row">
                <Icon size={17} aria-hidden="true" />
                <span className="spec-label">{label}</span>
                <span className="spec-value">{value}</span>
              </div>
            ))}
          </div>

          <SectionHeader title="Requirements" />
          <div className="bullet-list">
            {job.requirements.map((r) => <p key={r} className="bullet-item">{r}</p>)}
          </div>

          <SectionHeader title="Responsibilities" />
          <div className="bullet-list">
            {job.responsibilities.map((r) => <p key={r} className="bullet-item">{r}</p>)}
          </div>

          {applicants.length > 0 && (
            <>
              <SectionHeader
                title={`Recent Applicants (${applicants.length})`}
                action="View all"
                onAction={() => navigate(`/hospital/jobs/${job.id}/pipeline`)}
              />
              <div className="stack-avatars stack-avatars--lg">
                {applicants.slice(0, 5).map((a) => (
                  <Avatar key={a.id} src={a.avatar} name={a.name} size={36} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate('/hospital/doctors')}>
          Invite Doctors
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ flex: 2 }}
          onClick={() => navigate(`/hospital/jobs/${job.id}/pipeline`)}
        >
          View Applicants
        </button>
      </div>
    </>
  );
};

export default JobDetail;
