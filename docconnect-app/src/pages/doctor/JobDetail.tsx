import {
  Bookmark, Building2, CircleDollarSign, Gift, GraduationCap, HeartPulse,
  MapPin, Share2, TrendingUp, Users,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar, Verified } from '../../components/doctor/Primitives';
import { JOBS } from '../../data/doctorData';
import { useAppState } from '../../context/AppStateContext';
import { toggleId } from '../../context/appState';
import { useToast } from '../../hooks/useToast';
import { shareLink } from '../../lib/share';

const BENEFITS = [
  { label: 'Attractive Salary', Icon: CircleDollarSign },
  { label: 'Professional Growth', Icon: TrendingUp },
  { label: 'Health Benefits', Icon: HeartPulse },
  { label: 'Yearly Bonus', Icon: Gift },
];

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { state, update } = useAppState();
  const job = JOBS.find((j) => j.id === id);

  if (!job) {
    return (
      <div className="screen">
        <TopBar title="Job" />
        <EmptyState icon={<Building2 size={26} />} title="Job not found" note="This posting may have been closed." />
      </div>
    );
  }

  const saved = state.savedJobs.includes(job.id);
  const toggleSaved = () => {
    update((s) => ({ savedJobs: toggleId(s.savedJobs, job.id) }));
    toast(saved ? 'Removed from Saved' : 'Job saved');
  };
  const share = async () => {
    const message = await shareLink(job.title, `/app/jobs/${job.id}`);
    if (message) toast(message);
  };

  const specs = [
    { Icon: Building2, label: 'Employment Type', value: job.type },
    { Icon: TrendingUp, label: 'Experience', value: job.experience },
    { Icon: GraduationCap, label: 'Qualification', value: job.qualification },
    { Icon: Users, label: 'Vacancies', value: String(job.vacancies) },
    { Icon: CircleDollarSign, label: 'Salary', value: job.salary },
    { Icon: MapPin, label: 'Job Location', value: job.location },
  ];

  return (
    <>
      <div className="screen">
        <TopBar
          title="Job Details"
          right={
            <>
              <button type="button" className="icon-btn" aria-label="Save job" aria-pressed={saved} onClick={toggleSaved}>
                <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
              </button>
              <button type="button" className="icon-btn" aria-label="Share job" onClick={share}><Share2 size={19} /></button>
            </>
          }
        />

        <div className="detail-hero">
          <Avatar name={job.hospital} size={56} hospital />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 className="detail-title">{job.title}</h2>
            <p className="detail-sub">
              {job.hospital}
              <Verified size={14} />
            </p>
            <p className="detail-meta">
              <MapPin size={13} aria-hidden="true" /> {job.location}
            </p>
            <div style={{ marginTop: 8 }}>
              <Tag tone={job.type === 'Locum' ? 'warning' : 'success'}>{job.type}</Tag>
            </div>
            <p className="detail-meta" style={{ marginTop: 8 }}>
              Posted {job.posted} &middot; {job.applicants} Applicants
            </p>
          </div>
        </div>

        <div className="screen-pad">
          <SectionHeader title="Job Overview" />
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6, textAlign: 'left' }}>
            {job.overview}
          </p>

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
            {job.requirements.map((r) => (
              <p key={r} className="bullet-item">{r}</p>
            ))}
          </div>

          <SectionHeader title="Responsibilities" />
          <div className="bullet-list">
            {job.responsibilities.map((r) => (
              <p key={r} className="bullet-item">{r}</p>
            ))}
          </div>

          <SectionHeader title="Benefits" />
          <div className="benefit-grid" style={{ marginBottom: 8 }}>
            {BENEFITS.map(({ label, Icon }) => (
              <div key={label} className="benefit-cell">
                <span className="benefit-icon"><Icon size={20} aria-hidden="true" /></span>
                <p className="benefit-label">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} aria-pressed={saved} onClick={toggleSaved}>
          {saved ? 'Saved' : 'Save Job'}
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ flex: 2 }}
          onClick={() => navigate(`/app/jobs/${job.id}/apply`)}
        >
          Apply Now
        </button>
      </div>
    </>
  );
};

export default JobDetail;
