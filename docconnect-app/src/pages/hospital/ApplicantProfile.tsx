import { useState } from 'react';
import {
  BadgeCheck, CalendarPlus, ChevronLeft, FileText, MapPin, MessageCircle,
  Flag, MoreHorizontal, Undo2, UserX,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import OptionSheet from '../../components/shared/OptionSheet';
import ReportFlow from '../../components/doctor/ReportFlow';
import { EducationRow, ExperienceRow } from '../../components/doctor/Timeline';
import { useApplicants, useHospitalJobs } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';
import { EmptyState, SectionHeader, Tag, TopBar, Verified } from '../../components/doctor/Primitives';
import { EDUCATION, EXPERIENCE } from '../../data/doctorData';
import { stageTone } from '../../data/hospitalData';

const ApplicantProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { applicants, setStage } = useApplicants();
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const applicant = applicants.find((a) => a.id === id);
  const job = useHospitalJobs().find((j) => j.id === applicant?.jobId);

  if (!applicant) {
    return (
      <div className="screen">
        <TopBar title="Applicant" />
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
          <button type="button" className="icon-btn" aria-label="More options" onClick={() => setMenuOpen(true)}>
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
                  <span className="applied-meta">{job.department} Department, {job.type}</span>
                  <span className="applied-meta">Applied on {applicant.appliedOn}</span>
                </span>
                <Tag tone={stageTone[applicant.stage]}>{applicant.stage}</Tag>
              </button>
            </>
          ) : null}

          <SectionHeader title="About" />
          <p className="prose">{applicant.about}</p>

          <SectionHeader title="Resume" />
          <div className="file-row">
            <span className="file-icon"><FileText size={19} aria-hidden="true" /></span>
            <span className="file-body">
              <span className="file-name">{applicant.resume}</span>
              <span className="file-meta">The file opens here once document storage is connected.</span>
            </span>
          </div>

          <SectionHeader title="Experience" />
          <div className="timeline">
            {EXPERIENCE.map((e) => <ExperienceRow key={e.role + e.org} item={e} />)}
          </div>

          <SectionHeader title="Education" />
          <div className="timeline">
            {EDUCATION.map((e) => <EducationRow key={e.degree} item={e} />)}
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
          onClick={() => navigate(`/hospital/chat/${applicant.id}`)}
        >
          <MessageCircle size={17} aria-hidden="true" /> Message
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate(`/hospital/applicants/${applicant.id}/status`)}
        >
          Update Status
        </button>
      </div>
      {menuOpen && (
        <OptionSheet
          title={applicant.name}
          onClose={() => setMenuOpen(false)}
          options={[
            { label: 'Schedule an interview', Icon: CalendarPlus, run: () => navigate(`/hospital/interviews/new?applicant=${applicant.id}`) },
            applicant.stage === 'Rejected'
              ? { label: 'Move back to Applied', Icon: Undo2, run: () => { setStage(applicant.id, 'Applied'); toast('Moved to Applied'); } }
              : { label: 'Mark as not selected', Icon: UserX, danger: true, run: () => { setStage(applicant.id, 'Rejected'); toast('Marked as not selected'); } },
            { label: 'Report', Icon: Flag, danger: true, run: () => setReporting(true) },
          ]}
        />
      )}
      {reporting && <ReportFlow doctorName={applicant.name} onClose={() => setReporting(false)} />}
    </>
  );
};

export default ApplicantProfile;
