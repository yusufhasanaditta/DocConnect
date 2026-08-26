import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BriefcaseBusiness, Camera, ChevronLeft, MapPin, Pencil, Stethoscope, Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import { DOCTORS } from '../../data/doctorData';
import { DEPARTMENTS, HOSPITAL, HOSPITAL_JOBS, HOSPITAL_POSTS } from '../../data/hospitalData';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'departments', label: 'Departments' },
  { id: 'jobs', label: 'Open Jobs' },
  { id: 'doctors', label: 'Doctors' },
  { id: 'posts', label: 'Posts' },
] as const;

/** One continuous page with a jump rail, matching the doctor profile. */
const Profile = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>('about');

  const openJobs = HOSPITAL_JOBS.filter((j) => j.state === 'Active');

  const jump = useCallback((id: string) => {
    const root = scrollRef.current;
    const target = root?.querySelector<HTMLElement>(`#hsec-${id}`);
    if (!root || !target) return;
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
        if (visible) setActive(visible.target.id.replace('hsec-', ''));
      },
      { root, rootMargin: '-58px 0px -62% 0px', threshold: 0 }
    );
    SECTIONS.forEach((s) => {
      const el = root.querySelector(`#hsec-${s.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="screen" ref={scrollRef}>
      <header className="profile-banner">
        <img className="profile-banner-img" src={HOSPITAL.cover} alt="" aria-hidden="true" />
        <span className="profile-banner-scrim profile-banner-scrim--blue" aria-hidden="true" />
        <div className="profile-banner-bar">
          <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back">
            <ChevronLeft size={22} />
          </button>
          <div style={{ display: 'flex' }}>
            <button type="button" className="icon-btn" aria-label="Change cover photo">
              <Camera size={19} />
            </button>
            <button type="button" className="icon-btn" onClick={() => navigate('/hospital/profile/edit')} aria-label="Edit profile">
              <Pencil size={19} />
            </button>
          </div>
        </div>
      </header>

      <div className="profile-identity">
        <span className="profile-photo-wrap">
          <img className="profile-photo profile-photo--square" src={HOSPITAL.logo} alt={HOSPITAL.name} width={104} height={104} />
          <span className="profile-photo-tick"><Verified size={21} /></span>
        </span>
        <h1 className="profile-name">{HOSPITAL.name}</h1>
        <p className="profile-line">Hospital ID: {HOSPITAL.id}</p>
        <p className="profile-line profile-line--dim">
          <MapPin size={13} aria-hidden="true" /> {HOSPITAL.location}
        </p>
        <div className="profile-badges">
          <span className="tag tone-success">Verified Hospital</span>
          <span className="tag tone-info">{openJobs.length} open positions</span>
        </div>

        <div className="stat-rail stat-rail--four">
          {HOSPITAL.facts.map((f) => (
            <div key={f.label} className="stat-tile">
              <span className="stat-tile-value">{f.value}</span>
              <span className="stat-tile-label">{f.label}</span>
            </div>
          ))}
        </div>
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
        <section id="hsec-about">
          <SectionHeader title="About" action="Edit" onAction={() => navigate('/hospital/profile/edit')} />
          <p className="prose">{HOSPITAL.about}</p>
        </section>

        <section id="hsec-departments">
          <SectionHeader title="Departments" action="Manage" onAction={() => navigate('/hospital/departments')} />
          <div className="dept-grid">
            {DEPARTMENTS.slice(0, 6).map((d) => (
              <div key={d.id} className="dept-cell">
                <span className="dept-icon">
                  <Stethoscope size={17} aria-hidden="true" />
                </span>
                <span className="dept-name">{d.name}</span>
                <span className="dept-meta">{d.doctors} doctors</span>
              </div>
            ))}
          </div>
        </section>

        <section id="hsec-jobs">
          <SectionHeader title={`Open Positions (${openJobs.length})`} action="All jobs" onAction={() => navigate('/hospital/jobs')} />
          <div className="card-list">
            {openJobs.map((j) => (
              <button key={j.id} type="button" className="applied-card" onClick={() => navigate(`/hospital/jobs/${j.id}`)}>
                <span className="option-row-icon">
                  <BriefcaseBusiness size={18} aria-hidden="true" />
                </span>
                <span className="applied-body">
                  <span className="applied-title">{j.title}</span>
                  <span className="applied-meta">{j.department} &middot; {j.type}</span>
                </span>
                <span className="tag tone-info">{j.applications}</span>
              </button>
            ))}
          </div>
        </section>

        <section id="hsec-doctors">
          <SectionHeader title="Affiliated Doctors" action="See all" onAction={() => navigate('/hospital/doctors')} />
          <div className="stack-avatars stack-avatars--lg">
            {DOCTORS.slice(0, 5).map((d) => (
              <Avatar key={d.id} src={d.avatar} name={d.name} size={38} />
            ))}
            <span className="stack-more">+245</span>
          </div>
          <button type="button" className="settings-row" style={{ marginTop: 12 }} onClick={() => navigate('/hospital/team')}>
            <Users size={18} aria-hidden="true" />
            <span>Team members</span>
          </button>
        </section>

        <section id="hsec-posts">
          <SectionHeader title="Recent Posts" action="All posts" onAction={() => navigate('/hospital/posts')} />
          <div className="card-list">
            {HOSPITAL_POSTS.filter((p) => p.state === 'Published').map((p) => (
              <button key={p.id} type="button" className="mini-post" onClick={() => navigate('/hospital/posts')}>
                {p.images[0] ? <img src={p.images[0]} alt="" aria-hidden="true" loading="lazy" /> : null}
                <span className="mini-post-body">
                  <span className="mini-post-kind">{p.kind}</span>
                  <span className="mini-post-text">{p.body}</span>
                  <span className="mini-post-meta">{p.date} &middot; {p.likes} reactions</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Profile;
