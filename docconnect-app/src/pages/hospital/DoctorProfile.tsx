import { useState } from 'react';
import {
  Bookmark, ChevronLeft, FileBadge, GraduationCap, MapPin, MessageCircle,
  MoreHorizontal, Send, UserX,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, StatusPill, Verified } from '../../components/doctor/Primitives';
import { CERTIFICATES, DOCTORS, EDUCATION, ENDORSEMENTS, EXPERIENCE, LANGUAGES } from '../../data/doctorData';
import { SAVED_DOCTOR_IDS } from '../../data/hospitalData';

/** Hospital's view of a doctor: no Connect, but Save to talent pool and
 *  Invite to Apply, which is what a recruiter actually needs. */
const DoctorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const doctor = DOCTORS.find((d) => d.id === id);
  const [saved, setSaved] = useState(SAVED_DOCTOR_IDS.includes(id ?? ''));

  if (!doctor) {
    return (
      <div className="screen">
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
              onClick={() => setSaved(!saved)}
              aria-pressed={saved}
              aria-label={saved ? 'Remove from talent pool' : 'Save to talent pool'}
            >
              <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <button type="button" className="icon-btn" aria-label="More options">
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
            <StatusPill status={doctor.availability} />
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
        </div>

        <div className="screen-pad">
          <SectionHeader title="About" />
          <p className="prose">
            Experienced {doctor.specialty.toLowerCase()} with {doctor.years} years of clinical practice
            in {doctor.location}. Committed to evidence-based care and continuous development.
          </p>

          <SectionHeader title="Current Position" />
          <div className="timeline">
            {EXPERIENCE.slice(0, 1).map((e) => (
              <div key={e.role} className="timeline-item">
                <Avatar name={e.org} size={38} hospital />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="timeline-head">
                    <p className="timeline-role">{e.role}</p>
                    <span className="tag tone-success">Current</span>
                  </div>
                  <p className="timeline-org">{e.org}</p>
                  <p className="timeline-period">{e.period}</p>
                </div>
              </div>
            ))}
          </div>

          <SectionHeader title="Experience" />
          <div className="timeline">
            {EXPERIENCE.slice(1).map((e) => (
              <div key={e.role + e.org} className="timeline-item">
                <Avatar name={e.org} size={38} hospital />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="timeline-role">{e.role}</p>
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
                  <GraduationCap size={19} aria-hidden="true" />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="timeline-role">{e.degree}</p>
                  <p className="timeline-org">{e.org}</p>
                  <p className="timeline-period">{e.period}</p>
                </div>
              </div>
            ))}
          </div>

          <SectionHeader title="Certificates" />
          <div className="card-list">
            {CERTIFICATES.map((c) => (
              <div key={c.name} className="cert-row">
                <span className="cert-thumb"><FileBadge size={19} aria-hidden="true" /></span>
                <span className="cert-body">
                  <span className="cert-name">{c.name}</span>
                  <span className="cert-org">{c.org} &middot; {c.year}</span>
                </span>
                <span className="tag tone-success">Verified</span>
              </div>
            ))}
          </div>

          <SectionHeader title="Skills" />
          <div className="chip-row">
            {ENDORSEMENTS.slice(0, 5).map((e) => (
              <span key={e.skill} className="info-chip">{e.skill} &middot; {e.count}</span>
            ))}
          </div>

          <SectionHeader title="Languages" />
          <div className="benefit-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {LANGUAGES.map((l) => (
              <div key={l.name} className="highlight-cell">
                <p className="highlight-value" style={{ fontSize: 13, color: 'var(--text-primary)' }}>{l.name}</p>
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
          style={{ flex: 1 }}
          onClick={() => navigate(`/hospital/chat/${doctor.id}`)}
        >
          <MessageCircle size={17} aria-hidden="true" /> Message
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ flex: 2 }}
          onClick={() => navigate(`/hospital/invite?doctor=${doctor.id}`)}
        >
          <Send size={16} aria-hidden="true" /> Invite to Apply
        </button>
      </div>
    </>
  );
};

export default DoctorProfile;
