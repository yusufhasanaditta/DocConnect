import { useState } from 'react';
import FeedCard from '../../components/care/FeedCard';
import { FollowButton } from '../../components/care/CareBits';
import { CARE_DOCTORS, SPECIALTIES } from '../../data/careData';
import { FEED_KINDS, type FeedKind } from '../../data/careFeedData';
import { useCare } from '../../context/careContext';
import { useCareFeed } from '../../hooks/useCareFeed';
import { useIsDesktop } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import { Link } from 'react-router-dom';

type Filter = FeedKind | 'following' | null;

const CareFeed = () => {
  const { t, p } = useLang();
  const { view } = useCare();
  const feed = useCareFeed();
  const isDesktop = useIsDesktop();
  const [filter, setFilter] = useState<Filter>(null);
  const posts = feed.filter((f) => !filter || (filter === 'following' ? view.following.includes(f.by) : f.kind === filter));
  const pill = (value: Filter, label: string) => (
    <button key={label} type="button" className={`c-pill${filter === value ? ' is-on' : ''}`} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
  );

  return (
    <div className="screen care-screen">
      <header className="search-head">
        <h1 className="c-h1">{t('Health feed', 'স্বাস্থ্য ফিড')}</h1>
        <div className="c-scroller">
          {pill(null, t('All', 'সব'))}{pill('following', t('Following', 'অনুসরণ'))}
          {(Object.keys(FEED_KINDS) as FeedKind[]).map((k) => pill(k, p(FEED_KINDS[k])))}
        </div>
      </header>
      <div className="care-pad feed-grid">
        <div className="c-list c-list--feed">
          {posts.map((f) => <FeedCard key={f.id} post={f} />)}
          {posts.length ? null : <div className="c-empty"><h2>{t('Nothing here yet', 'এখনো কিছু নেই')}</h2><p>{t('Follow a doctor or hospital and their posts show up here.', 'ডাক্তার বা হাসপাতাল অনুসরণ করলে তাঁদের পোস্ট এখানে আসবে।')}</p></div>}
        </div>
        {isDesktop && (
          <aside className="c-card who">
            <h2 className="c-h2">{t('Doctors to follow', 'যাঁদের অনুসরণ করতে পারেন')}</h2>
            {CARE_DOCTORS.filter((d) => ['nusrat', 'lubna', 'tasnim', 'habib'].includes(d.id)).map((d) => (
              <div key={d.id}><Link to={`/care/doctor/${d.id}`}><strong>{p(d.name)}</strong><small>{p(SPECIALTIES[d.specialty])}</small></Link><FollowButton id={d.id} /></div>
            ))}
          </aside>
        )}
      </div>
    </div>
  );
};

export default CareFeed;
