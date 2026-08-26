import { Award, ChevronRight, Eye, Menu, Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import PostCard from '../../components/doctor/PostCard';
import SpotlightRail from '../../components/doctor/SpotlightRail';
import QuickTiles from '../../components/doctor/QuickTiles';
import { AVAILABILITY, ME, POSTS, STORIES } from '../../data/doctorData';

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
          <button type="button" className="icon-btn" onClick={() => navigate('/app/search')} aria-label="Search">
            <Search size={21} />
          </button>
          <button type="button" className="icon-btn" onClick={() => navigate('/app/profile')} aria-label="My profile">
            <Avatar src={ME.avatar} name={ME.name} size={32} />
          </button>
        </div>

        <button type="button" className="greeting-row" onClick={() => navigate('/app/profile')}>
          <Avatar src={ME.avatar} name={ME.name} size={58} />
          <div>
            <p className="greeting-hello">Good morning,</p>
            <p className="greeting-name">
              {ME.name}
              <Verified size={16} />
            </p>
            <p className="greeting-degrees">{ME.degrees}</p>
          </div>
        </button>

        <button type="button" className="availability-banner" onClick={() => navigate('/app/availability')}>
          <div className="availability-body">
            <p className="availability-label">Availability Status</p>
            <p className="availability-value">
              <span
                className="status-dot"
                style={{ color: `var(--tone-${status.tone}-fg)` }}
                aria-hidden="true"
              />
              {status.label}
            </p>
            <p className="availability-note">
              <Eye size={13} aria-hidden="true" />
              Visible to verified hospitals only
            </p>
          </div>
          <span className="btn-accent-sm">Edit</span>
        </button>
      </div>

      <div className="screen-pad">
        <p className="rail-label">
          Quick Actions
          <button type="button" className="section-action" onClick={() => navigate('/app/settings')}>
            See all
          </button>
        </p>
        <QuickTiles />

        <SectionHeader title="Dr. Spotlight" action="See all" onAction={() => navigate('/app/discover')} />
        <SpotlightRail />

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
            <ChevronRight size={14} aria-hidden="true" />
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
