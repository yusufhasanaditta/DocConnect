import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { EmptyState, FilterChips, TopBar } from '../../components/doctor/Primitives';
import { JobCard } from '../../components/doctor/Cards';
import PostCard from '../../components/doctor/PostCard';
import { JOBS, POSTS } from '../../data/doctorData';

const FILTERS = ['Posts', 'Jobs'] as const;

/** Where the Save action on a post or job actually lands. */
const Saved = () => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);

  const posts = POSTS.slice(0, 2);
  const jobs = JOBS.slice(0, 2);
  const showPosts = filter === null || filter === 'Posts';
  const showJobs = filter === null || filter === 'Jobs';
  const empty = (!showPosts || !posts.length) && (!showJobs || !jobs.length);

  return (
    <div className="screen">
      <TopBar title="Saved" subtitle={`${posts.length + jobs.length} items`} />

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
