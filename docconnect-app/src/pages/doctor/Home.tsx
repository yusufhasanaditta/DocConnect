import { useState } from 'react';
import { Award, Bell, ChevronRight, Menu, Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, StatusDot, Verified } from '../../components/doctor/Primitives';
import PostCard from '../../components/doctor/PostCard';
import SpotlightRail from '../../components/doctor/SpotlightRail';
import QuickTiles from '../../components/doctor/QuickTiles';
import StoryViewer from '../../components/doctor/StoryViewer';
import { AVAILABILITY, ME, POSTS, STORIES } from '../../data/doctorData';

const Home = () => {
  const navigate = useNavigate();
  const [openStory, setOpenStory] = useState<number | null>(null);
  const status = AVAILABILITY[ME.availability];
  const cmePercent = Math.round((ME.cmeCredits / ME.cmeTarget) * 100);

  return (
    <div className="screen">
      {/* Hero, Spotlight and Quick Actions share one warm field so the rails
          read as part of the header rather than three stacked bands. */}
      <div className="home-hero">
        <div className="home-topbar">
          <button type="button" className="icon-btn" onClick={() => navigate('/app/settings')} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <h1 className="home-brand">Doc<span>Connect</span></h1>
          <button type="button" className="icon-btn" onClick={() => navigate('/app/search')} aria-label="Search">
            <Search size={21} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-badge"
            data-count="3"
            onClick={() => navigate('/app/notifications')}
            aria-label="Notifications, 3 unread"
          >
            <Bell size={21} />
          </button>
          <button type="button" className="icon-btn" onClick={() => navigate('/app/profile')} aria-label="My profile">
            <Avatar src={ME.avatar} name={ME.name} size={32} />
          </button>
        </div>

        <button type="button" className="greeting-row" onClick={() => navigate('/app/profile')}>
          <Avatar src={ME.avatar} name={ME.name} size={54} />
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
          <StatusDot status={ME.availability} size={26} />
          <div className="availability-body">
            <p className="availability-label">Availability Status</p>
            <p className="availability-value">{status.label}</p>
            <p className="availability-note">Visible to verified hospitals only</p>
          </div>
          <ChevronRight size={19} color="var(--tone-accent-fg)" aria-hidden="true" />
        </button>

        <section className="home-section">
          <SectionHeader title="Dr. Spotlight" action="See all" onAction={() => navigate('/app/spotlights')} />
          <SpotlightRail />
        </section>

        <section className="home-section">
          <p className="rail-label">
            Quick Actions
            <button type="button" className="section-action" onClick={() => navigate('/app/quick-actions')}>
              See all
            </button>
          </p>
          <QuickTiles />
        </section>
      </div>

      <section className="home-section screen-pad">
        <SectionHeader title="Stories" action="Add story" onAction={() => navigate('/app/story/new')} />
        <div className="hscroll">
          <button type="button" className="story" onClick={() => navigate('/app/story/new')}>
            <span className="story-ring story-ring--add">
              <Plus size={22} aria-hidden="true" />
            </span>
            <p className="story-name">Add Story</p>
          </button>
          {STORIES.map((s, index) => (
            <button key={s.id} type="button" className="story" onClick={() => setOpenStory(index)}>
              <span className="story-ring">
                <Avatar src={s.avatar} name={s.name} size={56} hospital={s.kind === 'hospital'} />
              </span>
              <p className="story-name">{s.name}</p>
              <p className="story-note">{s.note}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="home-section screen-pad">
        <button type="button" className="cme-card" onClick={() => navigate('/app/cme')}>
          <span className="cme-icon">
            <Award size={20} aria-hidden="true" />
          </span>
          <span className="cme-body">
            <span className="cme-head">
              <span className="cme-title">CME Credits</span>
              <span className="cme-value">
                {ME.cmeCredits}
                <span className="cme-target"> / {ME.cmeTarget}</span>
              </span>
            </span>
            <span className="meter">
              <span className="meter-fill" style={{ width: `${cmePercent}%` }} />
            </span>
            <span className="cme-note">{ME.cmeTarget - ME.cmeCredits} credits to your annual target</span>
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </section>

      <section className="home-section">
        <div className="screen-pad">
          <SectionHeader title="Feed" action="Filter" />
        </div>
        <div className="feed-list">
          {POSTS.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      </section>

      {openStory !== null && (
        <StoryViewer 
          items={STORIES.map(s => ({
            id: s.id,
            kind: s.kind === 'hospital' ? 'hospital' : 'doctor',
            cover: s.avatar || 'https://images.unsplash.com/photo-1579165466741-7f35e4755660?q=80&w=800&h=1200&auto=format&fit=crop',
            title: s.name,
            subtitle: s.note,
            badge: s.note,
            author: s.name,
            authorAvatar: s.avatar,
            posted: 'Just now',
            slides: [
              {
                image: s.avatar || 'https://images.unsplash.com/photo-1579165466741-7f35e4755660?q=80&w=800&h=1200&auto=format&fit=crop',
                headline: s.note,
                body: `Latest update from ${s.name}`,
              }
            ],
            cta: { label: 'View Profile', to: `/app/doctor/${s.id}` },
          }))} 
          startIndex={openStory} 
          onClose={() => setOpenStory(null)} 
        />
      )}
    </div>
  );
};

export default Home;
