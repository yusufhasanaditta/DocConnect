import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award, Briefcase, Camera, ChevronLeft, Eye, FileBadge, GraduationCap,
  MoreHorizontal, Pencil, Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import PostCard from '../../components/doctor/PostCard';
import {
  AVAILABILITY, CERTIFICATES, DOCTORS, EDUCATION, ENDORSEMENTS, EXPERIENCE,
  HIGHLIGHTS, LANGUAGES, ME, POSTS,
} from '../../data/doctorData';
import { IMG } from '../../data/spotlightData';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'posts', label: 'Posts' },
] as const;

const STATS = [
  { value: ME.yearsExp, label: 'Years Exp.' },
  { value: String(ME.affiliations), label: 'Affiliations' },
  { value: String(ME.connections), label: 'Connections' },
  { value: String(ME.endorsements), label: 'Endorsements' },
];

/** One continuous page. The rail is a jump-list, not a set of panels: tapping
 *  scrolls to the section and scrolling back updates which pill is lit. */
const MyProfile = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>('overview');
  const status = AVAILABILITY[ME.availability];

  const jump = useCallback((id: string) => {
    const root = scrollRef.current;
    const target = root?.querySelector<HTMLElement>(`#sec-${id}`);
    if (!root || !target) return;
    // Offset by the sticky rail so the heading is not hidden under it.
    root.scrollTo({ top: target.offsetTop - 56, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id.replace('sec-', ''));
      },
      { root, rootMargin: '-58px 0px -62% 0px', threshold: 0 }
    );
    SECTIONS.forEach((s) => {
      const el = root.querySelector(`#sec-${s.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="screen" ref={scrollRef}>
      <header className="profile-banner">
        <img className="profile-banner-img" src={IMG.hospitalLobby} alt="" aria-hidden="true" />
        <span className="profile-banner-scrim" aria-hidden="true" />
        <div className="profile-banner-bar">
          <button type="button" className="icon-btn" onClick={() => navigate('/app')} aria-label="Go back">
            <ChevronLeft size={22} />
          </button>
          <div style={{ display: 'flex' }}>
            <button type="button" className="icon-btn" aria-label="Change cover photo">
              <Camera size={19} />
            </button>
            <button type="button" className="icon-btn" onClick={() => navigate('/app/profile/edit')} aria-label="Edit profile">
              <MoreHorizontal size={22} />
            </button>
          </div>
        </div>
      </header>

      <div className="profile-identity">
        <span className="profile-photo-wrap">
          <img className="profile-photo" src={ME.avatar} alt={ME.name} width={104} height={104} />
          <span className="profile-photo-tick"><Verified size={21} /></span>
          <button type="button" className="profile-photo-edit" aria-label="Change profile photo">
            <Camera size={13} />
          </button>
        </span>
        <h1 className="profile-name">{ME.name}</h1>
        <p className="profile-line">{ME.degrees} &middot; {ME.title}</p>
        <p className="profile-line profile-line--dim">BMDC Reg. No. {ME.bmdc}</p>
        <div className="profile-badges">
          <span className="tag tone-success">Verified by BMDC</span>
          <span className="tag tone-muted">Dhaka, Bangladesh</span>
        </div>

        <div className="stat-rail stat-rail--four">
          {STATS.map((s) => (
            <div key={s.label} className="stat-tile">
              <span className="stat-tile-value">{s.value}</span>
              <span className="stat-tile-label">{s.label}</span>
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
            <p className="availability-note">
              <Eye size={13} aria-hidden="true" /> Visible to verified hospitals only
            </p>
          </div>
          <span className="btn-accent-sm">
            <Pencil size={13} aria-hidden="true" /> Edit
          </span>
        </button>
      </div>

      <nav className="tabstrip tabstrip--jump" aria-label="Jump to section">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`tabstrip-btn${active === s.id ? ' is-active' : ''}`}
            onClick={() => jump(s.id)}
            aria-current={active === s.id}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <div className="screen-pad">
        <section id="sec-overview">
          <SectionHeader title="About" />
          <p className="prose">{ME.about}</p>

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
                    <Avatar key={d.id} src={d.avatar} name={d.name} size={22} />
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
        </section>

        <section id="sec-experience">
          <SectionHeader title="Work Experience" action="Add" />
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
                  <p className="timeline-note">{e.note}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="sec-education">
          <SectionHeader title="Education" action="Add" />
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

          <SectionHeader title="Affiliations" />
          <div className="timeline">
            {EXPERIENCE.slice(0, 2).map((e) => (
              <div key={e.org} className="timeline-item">
                <Avatar name={e.org} size={38} hospital />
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
        </section>

        <section id="sec-certificates">
          <SectionHeader title="Certificates" action="Add" />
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
        </section>

        <section id="sec-posts">
          <SectionHeader title="My Posts" action="New post" onAction={() => navigate('/app/create')} />
          <div className="card-list">
            {POSTS.slice(0, 2).map((p) => (
              <PostCard key={p.id} post={{ ...p, author: ME.name, avatar: ME.avatar, specialty: ME.title }} />
            ))}
          </div>
        </section>

        <SectionHeader title="Quick links" />
        <button type="button" className="settings-row" onClick={() => navigate('/app/applications')}>
          <Briefcase size={18} aria-hidden="true" /><span>My Applications</span>
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/cme')}>
          <Award size={18} aria-hidden="true" /><span>CME Tracker</span>
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/network')}>
          <Users size={18} aria-hidden="true" /><span>My Network</span>
        </button>
      </div>
    </div>
  );
};

export default MyProfile;
