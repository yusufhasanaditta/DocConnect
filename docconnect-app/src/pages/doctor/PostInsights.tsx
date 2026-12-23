import { BarChart2 } from 'lucide-react';
import { useParams } from 'react-router-dom';
import PostCard from '../../components/doctor/PostCard';
import { EmptyState, Meter, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { useFeed } from '../../context/selectors';
import { ME } from '../../data/doctorData';

const SUMMARY = [
  { label: 'Impressions', value: '4,256', change: '+14% from last post' },
  { label: 'Reach', value: '1,842', change: '+8% from last post' },
  { label: 'Engagement rate', value: '12.4%' },
  { label: 'Profile visits', value: '45' },
];
const AUDIENCE = [
  {
    title: 'By specialty',
    rows: [['Cardiology', 45], ['Internal Medicine', 30], ['General Practice', 15], ['Other', 10]],
  },
  { title: 'By location', rows: [['Dhaka', 60], ['Chattogram', 20], ['Sylhet', 10], ['Other', 10]] },
] as const;

const PostInsights = () => {
  const { id } = useParams();
  const post = useFeed('doctor').find((p) => p.id === id && p.authorId === ME.id);
  // A post written here has no audience yet, so there are no figures to show.
  const isNew = Boolean(post?.createdAt);

  return (
    <div className="screen">
      <TopBar title="Post Insights" />
      <div className="screen-pad">
        {post ? <PostCard post={post} /> : null}
        {!post || isNew ? (
          <EmptyState
            icon={<BarChart2 size={26} />}
            title={post ? 'No insights yet' : 'Post not found'}
            note={post ? 'Figures appear once colleagues start seeing this post.' : 'It may have been deleted, or it belongs to someone else.'}
          />
        ) : (
          <>
            <SectionHeader title="Performance" />
            <div className="insight-grid">
              {SUMMARY.map((s) => (
                <div key={s.label} className="card insight-card">
                  <p className="insight-label">{s.label}</p>
                  <p className="insight-value">{s.value}</p>
                  {s.change ? <p className="insight-change">{s.change}</p> : null}
                </div>
              ))}
            </div>
            <SectionHeader title="Audience" />
            {AUDIENCE.map((group) => (
              <div key={group.title} className="card insight-card">
                <h3 className="insight-label">{group.title}</h3>
                {group.rows.map(([name, share]) => (
                  <div key={name} className="insight-row">
                    <span>{name}</span><strong>{share}%</strong>
                    <Meter value={share} label={name} />
                  </div>
                ))}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default PostInsights;
