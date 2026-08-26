import { Award, Briefcase, ChevronRight, GraduationCap, Menu, Plus, Search, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import { PostCard } from '../../components/doctor/Cards';
import { AVAILABILITY, ME, POSTS, SPOTLIGHT, STORIES } from '../../data/doctorData';

const QUICK_ACTIONS = [
  { label: 'Jobs', Icon: Briefcase, to: '/app/jobs' },
  { label: 'Locum Board', Icon: Award, to: '/app/locum' },
  { label: 'CME Tracker', Icon: GraduationCap, to: '/app/cme' },
  { label: 'My Network', Icon: Users, to: '/app/network' },
];

const Home = () => {
  const navigate = useNavigate();
  const status = AVAILABILITY[ME.availability];

  return (
    <div className="screen">
      <div className="home-hero">
        <div className="home-topbar">
          <button type="button" className="icon-btn" onClick={() => navigate('/app/settings')} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <h1 className="home-brand">Doc<span>Connect</span></h1>
          <button type="button" className="icon-btn" onClick={() => navigate('/app/discover')} aria-label="Search">
            <Search size={21} />
          </button>
          <button type="button" className="icon-btn" onClick={() => navigate('/app/profile')} aria-label="My profile">
            <Avatar src={ME.avatar} name={ME.name} size={32} />
          </button>
        </div>

        <div className="greeting-row">
          <Avatar src={ME.avatar} name={ME.name} size={58} />
          <div>
            <p className="greeting-hello">Good morning,</p>
            <p className="greeting-name">
              {ME.name}
              <Verified size={16} />
            </p>
            <p className="greeting-degrees">{ME.degrees}</p>
          </div>
        </div>

        <button type="button" className="availability-banner" onClick={() => navigate('/app/availability')}>
          <div className="availability-body">
            <p className="availability-label">Availability Status</p>
            <p className="availability-value">
              <span className={`status-dot tone-${status.tone}`} style={{ color: `var(--tone-${status.tone}-fg)` }} aria-hidden="true" />
              {status.label}
            </p>
            <p className="availability-note">Visible to verified hospitals only</p>
          </div>
          <ChevronRight size={20} color="var(--tone-accent-fg)" aria-hidden="true" />
        </button>

        <div className="quick-grid">
          {QUICK_ACTIONS.map(({ label, Icon, to }) => (
            <button key={label} type="button" className="quick-item" onClick={() => navigate(to)}>
              <Icon size={22} strokeWidth={1.9} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="screen-pad">
        <SectionHeader title="Dr. Spotlight" action="See all" onAction={() => navigate('/app/discover')} />
        <div className="hscroll">
          {SPOTLIGHT.map((d) => (
            <button key={d.id} type="button" className="spotlight-card" onClick={() => navigate(`/app/doctor/${d.id}`)}>
              <span className="spotlight-badge">{d.badge}</span>
              <Avatar src={d.avatar} name={d.name} size={56} />
              <p className="spotlight-name">{d.name}</p>
              <p className="spotlight-meta">{d.specialty}</p>
              <p className="spotlight-meta">{d.years}</p>
            </button>
          ))}
        </div>

        <SectionHeader title="Stories" />
        <div className="hscroll">
          <button type="button" className="story" onClick={() => navigate('/app/create')}>
            <span className="story-ring story-ring--add">
              <Plus size={22} aria-hidden="true" />
            </span>
            <p className="story-name">Add Story</p>
          </button>
          {STORIES.map((s) => (
            <button key={s.id} type="button" className="story">
              <span className="story-ring">
                <Avatar src={s.avatar} name={s.name} size={56} hospital={s.kind === 'hospital'} />
              </span>
              <p className="story-name">{s.name}</p>
              <p className="story-note">{s.note}</p>
            </button>
          ))}
        </div>

        <div className="promo-banner" style={{ marginTop: 20 }}>
          <span className="benefit-icon" style={{ margin: 0 }}>
            <Award size={22} aria-hidden="true" />
          </span>
          <div style={{ flex: 1 }}>
            <p className="promo-title">{ME.cmeCredits} CME Credits earned</p>
            <p className="promo-note">Keep learning, keep growing.</p>
          </div>
          <button type="button" className="btn-accent-sm" onClick={() => navigate('/app/cme')}>
            View
          </button>
        </div>

        <SectionHeader title="Feed" action="Filter" />
        <div className="card-list">
          {POSTS.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
