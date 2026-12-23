import { useState } from 'react';
import { Newspaper } from 'lucide-react';
import FeedFilterSheet, { type FeedFilter } from './FeedFilterSheet';
import PostCard from './PostCard';
import { EmptyState, SectionHeader } from './Primitives';
import { useFeed } from '../../context/selectors';

const FeedSection = () => {
  const feed = useFeed('doctor');
  const [filter, setFilter] = useState<FeedFilter>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const posts = filter ? feed.filter((p) => p.kind === filter) : feed;

  return (
    <section className="home-section">
      <div className="screen-pad">
        <SectionHeader title="Feed" action={filter ?? 'Filter'} onAction={() => setFilterOpen(true)} />
      </div>
      {posts.length ? (
        <div className="feed-list">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
      ) : (
        <EmptyState icon={<Newspaper size={26} />} title={`No ${filter} posts yet`} note="Choose another filter to see more." />
      )}
      {filterOpen && <FeedFilterSheet posts={feed} value={filter} onChange={setFilter} onClose={() => setFilterOpen(false)} />}
    </section>
  );
};

export default FeedSection;
