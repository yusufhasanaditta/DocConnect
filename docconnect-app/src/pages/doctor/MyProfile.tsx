import { useState } from 'react';
import {
  Award, BookOpen, Briefcase, ChevronLeft, FileBadge, GraduationCap,
  MoreHorizontal, Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import { PostCard } from '../../components/doctor/Cards';
import {
  AVAILABILITY, CERTIFICATES, DOCTORS, EDUCATION, ENDORSEMENTS, EXPERIENCE,
  HIGHLIGHTS, LANGUAGES, ME, POSTS,
} from '../../data/doctorData';

const TABS = ['Overview', 'Experience', 'Education', 'Certificates', 'Posts'] as const;
type Tab = (typeof TABS)[number];

const STATS = [
  { value: ME.yearsExp, label: 'Years Exp.' },
  { value: String(ME.affiliations), label: 'Affiliations' },
  { value: String(ME.connections), label: 'Connections' },
  { value: String(ME.endorsements), label: 'Endorsements' },
];

const MyProfile = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('Overview');
  const status = AVAILABILITY[ME.availability];

  return (
    <div className="screen">
      <header className="profile-cover">
        <button type="button" className="icon-btn" onClick={() => navigate('/app')} aria-label="Go back">
          <ChevronLeft size={22} />
        </button>
        <button type="button" className="icon-btn" onClick={() => navigate('/app/settings')} aria-label="Profile options">
          <MoreHorizontal size={22} />
        </button>
      </header>

      <div className="profile-identity">
        <span className="profile-photo-wrap">
          <img className="profile-photo" src={ME.avatar} alt={ME.name} width={108} height={108} />
          <span className="profile-photo-tick"><Verified size={22} /></span>
        </span>
        <h1 className="profile-name">{ME.name}</h1>
        <p className="profile-line">{ME.degrees}</p>
        <p className="profile-line">{ME.title}</p>
        <p className="profile-line">BMDC Reg. No. {ME.bmdc}</p>
        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center' }}>
          <span className="tag tone-success">Verified by BMDC</span>
        </div>

        <div className="profile-stats">
          {STATS.map((s) => (
            <div key={s.label} className="profile-stat">
              <p className="profile-stat-value">{s.value}</p>
              <p className="profile-stat-label">{s.label}</p>
            </div>
          ))}
        </div>

        <button type="button" className="availability-banner" onClick={() => navigate('/app/availability')}>
          <div className="availability-body">
            <p className="availability-label">Availability Status</p>
            <p className="availability-value">
              <span className="status-dot" style={{ color: `var(--tone-${status.tone}-fg)` }} aria-hidden="true" />
              {status.label}
            </p>
            <p className="availability-note">Visible to verified hospitals only</p>
          </div>
          <span className="btn-accent-sm">Edit</span>
        </button>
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
              {ME.about}
            </p>

            <SectionHeader title="Specializations" />
            <div className="chip-row">
              {ME.specializations.map((s) => (
                <span key={s} className="info-chip">{s}</span>
              ))}
            </div>

            <SectionHeader title="Skills & Endorsements" />
            <div className="card" style={{ padding: '4px 14px' }}>
              {ENDORSEMENTS.map((e) => (
                <div key={e.skill} className="endorse-row">
                  <span className="endorse-skill">
                    {e.skill}
                    <span className="endorse-count">{e.count}</span>
                  </span>
                  <span className="stack-avatars">
                    {DOCTORS.slice(0, 3).map((d) => (
                      <Avatar key={d.id} src={d.avatar} name={d.name} size={24} />
                    ))}
                    <span className="stack-more">+{e.count - 3}</span>
                  </span>
                </div>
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

            <SectionHeader title="Affiliations" />
            <div className="timeline">
              {EXPERIENCE.slice(0, 2).map((e) => (
                <div key={e.org} className="timeline-item">
                  <Avatar name={e.org} size={40} hospital />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="timeline-head">
                      <p className="timeline-role">{e.org}</p>
                      {e.current ? <span className="tag tone-success">Current</span> : null}
                    </div>
                    <p className="timeline-org">{e.role}</p>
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

            <SectionHeader title="CME Progress" action="Open tracker" onAction={() => navigate('/app/cme')} />
            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>This year</span>
                <span style={{ fontSize: 13, fontWeight: 700 }}>{ME.cmeCredits} / {ME.cmeTarget} credits</span>
              </div>
              <div className="meter">
                <div className="meter-fill" style={{ width: `${(ME.cmeCredits / ME.cmeTarget) * 100}%` }} />
              </div>
            </div>
          </>
        )}

        {tab === 'Posts' && (
          <>
            <SectionHeader title="My Posts" action="New post" onAction={() => navigate('/app/create')} />
            <div className="card-list">
              {POSTS.slice(0, 2).map((p) => (
                <PostCard key={p.id} post={{ ...p, author: ME.name, avatar: ME.avatar, specialty: ME.title }} />
              ))}
            </div>
          </>
        )}

        <SectionHeader title="Quick links" />
        <button type="button" className="settings-row" onClick={() => navigate('/app/applications')}>
          <Briefcase size={18} aria-hidden="true" />
          <span>My Applications</span>
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/cme')}>
          <Award size={18} aria-hidden="true" />
          <span>CME Tracker</span>
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/network')}>
          <Users size={18} aria-hidden="true" />
          <span>My Network</span>
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/locum')}>
          <BookOpen size={18} aria-hidden="true" />
          <span>Locum Board</span>
        </button>
      </div>
    </div>
  );
};

export default MyProfile;
