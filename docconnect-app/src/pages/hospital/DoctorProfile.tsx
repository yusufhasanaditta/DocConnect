import { useState } from 'react';
import {
  Bookmark, ChevronLeft, FileBadge, Flag, Link2, Lock, MapPin, MessageCircle,
  MoreHorizontal, Send, UserX,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, SectionHeader, StatusPill, TopBar, Verified } from '../../components/doctor/Primitives';
import ReportFlow from '../../components/doctor/ReportFlow';
import { EducationRow, ExperienceRow } from '../../components/doctor/Timeline';
import VerifiedIdBadge3D from '../../components/three/VerifiedIdBadge3D';
import OptionSheet from '../../components/shared/OptionSheet';
import { toggleId } from '../../context/appState';
import { useAppState } from '../../context/AppStateContext';
import { useHospital, useMe, useMeAsDoctor } from '../../context/selectors';
import { findDoctor } from '../../data/directoryData';
import { CERTIFICATES, EDUCATION, ENDORSEMENTS, EXPERIENCE, LANGUAGES } from '../../data/doctorData';
import { useProfileSource } from '../../hooks/useProfileSource';
import { useToast } from '../../hooks/useToast';
import { shareLink } from '../../lib/share';
import { toHospitalProfile } from '../../services/ecosystemAdapter';

/** Hospital's view of a doctor: no Connect, but Save to talent pool and
 *  Invite to Apply, which is what a recruiter actually needs. */import SitsAt from '../../components/practice/SitsAt';

const DoctorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { state, update } = useAppState();
  const me = useMe();
  const meAsDoctor = useMeAsDoctor();
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const isMe = id === me.id;
  const doctor = isMe ? meAsDoctor : findDoctor(id);
  // The signed-in doctor's own edits; everyone else shares the demo CV.
  const cv = isMe ? me : { experience: EXPERIENCE, education: EDUCATION, certificates: CERTIFICATES, endorsements: ENDORSEMENTS, languages: LANGUAGES };
  const saved = state.savedDoctors.includes(id ?? '');
  const { verified } = useHospital();
  const source = useProfileSource(id);
  // Decides whether this hospital may see career details at all.
  const career = source && toHospitalProfile(source, { isVerified: verified });

  if (!doctor || !career) {
    return (
      <div className="screen">
        <TopBar title="Doctor" />
        <EmptyState icon={<UserX size={26} />} title="Doctor not found" note="This profile is no longer available." />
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
          <div style={{ display: 'flex' }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => update((s) => ({ savedDoctors: toggleId(s.savedDoctors, doctor.id) }))}
              aria-pressed={saved}
              aria-label="Save to talent pool"
            >
              <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <button type="button" className="icon-btn" aria-label="More options" onClick={() => setMenuOpen(true)}>
              <MoreHorizontal size={22} />
            </button>
          </div>
        </header>

        <div className="profile-identity">
          <span className="profile-photo-wrap">
            <img className="profile-photo" src={doctor.avatar} alt={doctor.name} width={104} height={104} />
            <span className="profile-photo-tick"><Verified size={21} /></span>
          </span>
          <h1 className="profile-name">{doctor.name}</h1>
          <p className="profile-line">{doctor.specialty}</p>
          <p className="profile-line profile-line--dim">
            <MapPin size={13} aria-hidden="true" /> {doctor.location}
          </p>
          <div className="profile-badges">
            {career.ok ? <StatusPill status={doctor.availability} /> : <span className="tag tone-muted">Career status not shared</span>}
            {saved ? <span className="tag tone-accent">In talent pool</span> : null}
          </div>

          <div className="stat-rail stat-rail--four">
            {[
              { v: String(doctor.years), l: 'Years Exp.' },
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
          <VerifiedIdBadge3D name={doctor.name} specialty={doctor.specialty} bmdc={doctor.bmdc} />
        </div>

        <div className="screen-pad">
          <SitsAt doctorId={doctor.id} />
          <SectionHeader title="About" />
          <p className="prose">
            {isMe ? me.about : `Experienced ${doctor.specialty.toLowerCase()} with ${doctor.years} years of clinical practice in ${doctor.location}.`}
          </p>

          {career.ok ? (
            <>
              <SectionHeader title="Experience" />
              <div className="timeline">{cv.experience.map((e) => <ExperienceRow key={e.role + e.org} item={e} />)}</div>
              <SectionHeader title="Education" />
              <div className="timeline">{cv.education.map((e) => <EducationRow key={e.degree} item={e} />)}</div>
            </>
          ) : <p className="audience-note"><Lock size={15} aria-hidden="true" /> {career.message}</p>}

          <SectionHeader title="Certificates" />
          <div className="card-list">
            {cv.certificates.map((c) => (
              <div key={c.name} className="cert-row">
                <span className="cert-thumb"><FileBadge size={19} aria-hidden="true" /></span>
                <span className="cert-body">
                  <span className="cert-name">{c.name}</span>
                  <span className="cert-org">{c.org}, {c.year}</span>
                </span>
              </div>
            ))}
          </div>

          <SectionHeader title="Skills" />
          <div className="chip-row">
            {cv.endorsements.slice(0, 5).map((e) => (
              <span key={e.skill} className="info-chip">{e.skill} ({e.count})</span>
            ))}
          </div>

          <SectionHeader title="Languages" />
          <div className="highlight-grid">
            {cv.languages.map((l) => (
              <div key={l.name} className="highlight-cell">
                <p className="highlight-value highlight-value--text">{l.name}</p>
                <p className="highlight-label">{l.level}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sticky-actions">
        <button
          type="button"
          className="btn-outline-gray"
          onClick={() => navigate(`/hospital/chat/${doctor.id}`)}
        >
          <MessageCircle size={17} aria-hidden="true" /> Message
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate(`/hospital/invite?doctor=${doctor.id}`)}
        >
          <Send size={16} aria-hidden="true" /> Invite to Apply
        </button>
      </div>
      {menuOpen && (
        <OptionSheet
          title={doctor.name}
          onClose={() => setMenuOpen(false)}
          options={[
            {
              label: 'Share profile', Icon: Link2,
              run: async () => {
                const message = await shareLink(doctor.name, `/hospital/doctors/${doctor.id}`);
                if (message) toast(message);
              },
            },
            { label: 'Report profile', Icon: Flag, danger: true, run: () => setReporting(true) },
          ]}
        />
      )}
      {reporting && <ReportFlow doctorName={doctor.name} onClose={() => setReporting(false)} />}
    </>
  );
};

export default DoctorProfile;
