import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { EmptyState, FilterChips, TopBar } from '../../components/doctor/Primitives';
import { JobCard } from '../../components/doctor/Cards';
import PostCard from '../../components/doctor/PostCard';
import { useCare } from '../../context/careContext';
import { useAppState } from '../../context/AppStateContext';
import { useFeed } from '../../context/selectors';

const FILTERS = ['Posts', 'Jobs'] as const;

/** Where the Save action on a post or job actually lands. */
const Saved = () => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);

  const { state } = useAppState();
  const posts = useFeed('doctor').filter((p) => state.savedPosts.includes(p.id));
  const jobs = useCare().view.jobs.filter((j) => state.savedJobs.includes(j.id));
  const showPosts = filter === null || filter === 'Posts';
  const showJobs = filter === null || filter === 'Jobs';
  const empty = (!showPosts || !posts.length) && (!showJobs || !jobs.length);

  return (
    <div className="screen screen--wide">
      <TopBar title="Saved" subtitle={`${posts.length + jobs.length} ${posts.length + jobs.length === 1 ? 'item' : 'items'}`} />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div style={{ marginBottom: 14 }}>
          <FilterChips options={FILTERS} active={filter} onChange={setFilter} />
        </div>

        {empty ? (
          <EmptyState
            icon={<Bookmark size={26} />}
            title="Nothing saved yet"
            note="Tap Save on a post or a job and it will appear here."
          />
        ) : (
          <div className="card-list">
            {showJobs && jobs.map((j) => <JobCard key={j.id} job={j} />)}
            {showPosts && posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Saved;
