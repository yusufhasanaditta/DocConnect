import { useState } from 'react';
import { Check, ChevronLeft, FileBadge, Flag, GraduationCap, Link2, MessageCircle, MoreHorizontal, UserMinus, UserPlus, UserX } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, StatusPill, Verified } from '../../components/doctor/Primitives';
import PostCard from '../../components/doctor/PostCard';
import Sheet from '../../components/doctor/Sheet';
import ReportFlow from '../../components/doctor/ReportFlow';
import { CERTIFICATES, DOCTORS, EDUCATION, ENDORSEMENTS, EXPERIENCE, HIGHLIGHTS, LANGUAGES, POSTS } from '../../data/doctorData';

const TABS = ['Overview', 'Posts', 'Experience', 'Education', 'Certificates'] as const;
type Tab = (typeof TABS)[number];

const DoctorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('Overview');
  const [following, setFollowing] = useState(false);
  const [connected, setConnected] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const doctor = DOCTORS.find((d) => d.id === id);

  if (!doctor) {
    return (
      <div className="screen">
        <EmptyState icon={<UserPlus size={26} />} title="Doctor not found" note="This profile is no longer available." />
      </div>
    );
  }

  const stats = [
    { value: String(doctor.years), label: 'Years Exp.' },
    { value: following ? '1.3k' : '1.2k', label: 'Followers' },
    { value: '286', label: 'Connections' },
    { value: '54', label: 'Endorsements' },
  ];

  return (
    <>
      <div className="screen">
        <header className="profile-cover">
          <button type="button" className="icon-btn" onClick={() => { if (window.history.length > 1) navigate(-1); else navigate('/app'); }} aria-label="Go back">
            <ChevronLeft size={22} />
          </button>
          <button type="button" className="icon-btn" aria-label="More options" onClick={() => setMoreOpen(true)}>
            <MoreHorizontal size={22} />
          </button>
        </header>

        <div className="profile-identity">
          <span className="profile-photo-wrap">
            <img className="profile-photo" src={doctor.avatar} alt={doctor.name} width={108} height={108} />
            <span className="profile-photo-tick"><Verified size={22} /></span>
          </span>
          <h1 className="profile-name">{doctor.name}</h1>
          <p className="profile-line">{doctor.specialty}</p>
          <p className="profile-line">{doctor.location}</p>
          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center' }}>
            <StatusPill status={doctor.availability} />
          </div>

          <div className="profile-stats">
            {stats.map((s) => (
              <div key={s.label} className="profile-stat">
                <p className="profile-stat-value">{s.value}</p>
                <p className="profile-stat-label">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <nav className="tabstrip" aria-label="Profile sections">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`tabstrip-btn${tab === t ? ' is-active' : ''}`}
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
            >
              {t}
            </button>
          ))}
        </nav>

        <div className="screen-pad">
          {tab === 'Overview' && (
            <>
              <SectionHeader title="About" />
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.65, textAlign: 'left' }}>
                Experienced {doctor.specialty.toLowerCase()} with {doctor.years} years of clinical practice in{' '}
                {doctor.location}. Committed to evidence-based care and continuous professional development.
              </p>

              <SectionHeader title="Skills & Endorsements" />
              <div className="chip-row">
                {ENDORSEMENTS.slice(0, 4).map((e) => (
                  <span key={e.skill} className="info-chip">
                    {e.skill} · {e.count}
                  </span>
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

              <SectionHeader title="Professional Highlights" />
              <div className="highlight-grid">
                {HIGHLIGHTS.map((h) => (
                  <div key={h.label} className="highlight-cell">
                    <p className="highlight-value">{h.value}</p>
                    <p className="highlight-label">{h.label}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'Experience' && (
            <>
              <SectionHeader title="Work Experience" />
              <div className="timeline">
                {EXPERIENCE.map((e) => (
                  <div key={e.role + e.org} className="timeline-item">
                    <Avatar name={e.org} size={40} hospital />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="timeline-head">
                        <p className="timeline-role">{e.role}</p>
                        {e.current ? <span className="tag tone-success">Current</span> : null}
                      </div>
                      <p className="timeline-org">{e.org}</p>
                      <p className="timeline-period">{e.period} &middot; {e.span}</p>
                      <p className="timeline-note">{e.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'Education' && (
            <>
              <SectionHeader title="Education" />
              <div className="timeline">
                {EDUCATION.map((e) => (
                  <div key={e.degree} className="timeline-item">
                    <span className="cert-thumb" style={{ borderRadius: '50%' }}>
                      <GraduationCap size={20} aria-hidden="true" />
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="timeline-role">{e.degree}</p>
                      <p className="timeline-org">{e.org}</p>
                      <p className="timeline-period">{e.period}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'Certificates' && (
            <>
              <SectionHeader title="Certificates" />
              <div className="card-list">
                {CERTIFICATES.map((c) => (
                  <div key={c.name} className="cert-row">
                    <span className="cert-thumb"><FileBadge size={20} aria-hidden="true" /></span>
                    <span className="cert-body">
                      <span className="cert-name">{c.name}</span>
                      <span className="cert-org">{c.org} &middot; {c.year}</span>
                    </span>
                    <span className="tag tone-success">Verified</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'Posts' && (
            <div className="feed-list" style={{ marginTop: 16 }}>
              {POSTS.filter((p) => p.authorId === doctor.id).length > 0 ? (
                POSTS.filter((p) => p.authorId === doctor.id).map((p) => (
                  <PostCard key={p.id} post={p} />
                ))
              ) : (
                <EmptyState icon={<MessageCircle size={26} />} title="No posts yet" note="This doctor hasn't posted anything." />
              )}
            </div>
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button
          type="button"
          className={connected ? 'btn-outline-gray' : 'btn-primary'}
          style={{ flex: 1 }}
          onClick={() => setConnected(!connected)}
          aria-pressed={connected}
        >
          {connected ? <Check size={17} aria-hidden="true" /> : <UserPlus size={17} aria-hidden="true" />}
          {connected ? 'Pending' : 'Connect'}
        </button>
        <button
          type="button"
          className={`btn-outline-gray${following ? ' is-active' : ''}`}
          style={{ flex: 1 }}
          onClick={() => setFollowing(!following)}
          aria-pressed={following}
        >
          {following ? 'Following' : 'Follow'}
        </button>
        <button
          type="button"
          className="btn-icon-square"
          onClick={() => navigate(`/app/chat/${doctor.id}`)}
          aria-label={`Message ${doctor.name}`}
        >
          <MessageCircle size={19} aria-hidden="true" />
        </button>
      </div>
      {moreOpen && (
        <Sheet title="Profile options" onClose={() => setMoreOpen(false)}>
          <div className="option-list">
            {[
              { label: 'Copy profile link', Icon: Link2, run: () => { navigator.clipboard?.writeText(`${window.location.origin}/app/doctor/${doctor.id}`); setMoreOpen(false); } },
              { label: following ? `Unfollow ${doctor.name}` : `Follow ${doctor.name}`, Icon: UserMinus, run: () => { setFollowing(f => !f); setMoreOpen(false); } },
              { label: blocked ? `Unblock ${doctor.name}` : `Block ${doctor.name}`, Icon: UserX, danger: true, run: () => { setBlocked(b => !b); setMoreOpen(false); } },
              { label: 'Report profile', Icon: Flag, danger: true, run: () => { setMoreOpen(false); setReportOpen(true); } },
            ].map((item) => (
              <button key={item.label} type="button" className={`option-row${item.danger ? ' option-row--danger' : ''}`} onClick={item.run}>
                <span className="option-row-icon"><item.Icon size={19} aria-hidden="true" /></span>
                <span className="option-row-body"><span className="option-row-label">{item.label}</span></span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {reportOpen && (
        <ReportFlow doctorName={doctor.name} onClose={() => setReportOpen(false)} />
      )}
    </>
  );
};

export default DoctorProfile;
