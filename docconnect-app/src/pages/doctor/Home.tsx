import { Menu, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CmeCard from '../../components/doctor/CmeCard';
import DelayWidget from '../../components/doctor/DelayWidget';
import FeedSection from '../../components/doctor/FeedSection';
import ChamberToday from '../../components/practice/ChamberToday';
import CareStrip from '../../components/care/CareStrip';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import QuickTiles from '../../components/doctor/QuickTiles';
import SpotlightRail from '../../components/doctor/SpotlightRail';
import StatusCards from '../../components/doctor/StatusCards';
import StoryRail from '../../components/doctor/StoryRail';
import TodayCard from '../../components/doctor/TodayCard';
import BellButton from '../../components/shared/BellButton';
import { useMe } from '../../context/selectors';
import { useHasSidebar, useMediaQuery } from '../../hooks/useMediaQuery';
import { greeting } from '../../lib/time';

/** One set of blocks, two arrangements. On a phone they stack; with room for
 *  a second column the feed keeps the middle and the doctor's own status
 *  stays in view beside it. */
const Home = () => {
  const navigate = useNavigate();
  const me = useMe();
  const hasSidebar = useHasSidebar();
  const hasTwoColumns = useMediaQuery('(min-width: 1180px)');

  const hello = (
    <button type="button" className="greeting-row" onClick={() => navigate('/app/profile')}>
      <Avatar src={me.avatar} name={me.name} size={54} />
      <div>
        <p className="greeting-hello">{greeting()},</p>
        <p className="greeting-name">{me.name}<Verified size={16} /></p>
        <p className="greeting-degrees">{me.degrees}</p>
      </div>
    </button>
  );
  const spotlight = (
    <section className="home-section">
      <SectionHeader title="Dr. Spotlight" action="See all" onAction={() => navigate('/app/spotlights')} />
      <SpotlightRail />
    </section>
  );
  const status = <><StatusCards /><DelayWidget /></>;

  if (hasTwoColumns) {
    return (
      <div className="screen home-wide">
        <h1 className="sr-only">Home</h1>
        <div className="home-main">
          {hello}
          <ChamberToday />
          <CareStrip />
          <TodayCard />
          <StoryRail />
          <FeedSection />
        </div>
        <aside className="home-aside" aria-label="Your status">
          {status}
          <CmeCard />
          {spotlight}
        </aside>
      </div>
    );
  }

  return (
    <div className="screen">
      {/* One warm field, so the rails read as part of the header. */}
      <div className="home-hero">
        {hasSidebar ? <h1 className="sr-only">Home</h1> : (
          <div className="home-topbar">
            <button type="button" className="icon-btn" onClick={() => navigate('/app/settings')} aria-label="Open menu">
              <Menu size={22} />
            </button>
            <h1 className="home-brand">Doc<span>Connect</span></h1>
            <button type="button" className="icon-btn" onClick={() => navigate('/app/search')} aria-label="Search">
              <Search size={21} />
            </button>
            <BellButton side="doctor" />
            <button type="button" className="icon-btn" onClick={() => navigate('/app/profile')} aria-label="My profile">
              <Avatar src={me.avatar} name={me.name} size={32} />
            </button>
          </div>
        )}
        {hello}
        <ChamberToday />
        <CareStrip />
        <TodayCard />
        {status}
        <section className="home-section">
          <SectionHeader title="Quick Actions" action="See all" onAction={() => navigate('/app/quick-actions')} />
          <QuickTiles />
        </section>
        {spotlight}
      </div>
      <StoryRail />
      <section className="home-section screen-pad"><CmeCard /></section>
      <FeedSection />
    </div>
  );
};

export default Home;
