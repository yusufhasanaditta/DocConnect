import { ChevronLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { POSTS } from '../../data/doctorData';
import PostCard from '../../components/doctor/PostCard';

const PostInsights = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const post = POSTS.find(p => p.id === id) || POSTS[0];

  return (
    <div style={{ backgroundColor: 'var(--bg-color)', minHeight: '100vh', paddingBottom: 40 }}>
      <header className="header" style={{ position: 'sticky', top: 0, zIndex: 10 }}>
        <button type="button" className="icon-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} />
        </button>
        <h1 className="header-title">Post Insights</h1>
        <div style={{ width: 40 }} />
      </header>

      <div style={{ padding: 16 }}>
        <div style={{ marginBottom: 24, pointerEvents: 'none' }}>
          <PostCard post={post} />
        </div>

        <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 700 }}>Performance Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          <div className="card" style={{ padding: 16 }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Impressions</p>
            <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary-color)' }}>4,256</p>
            <p style={{ fontSize: 11, color: 'var(--success-color)', marginTop: 4 }}>+14% from last post</p>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Reach</p>
            <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary-color)' }}>1,842</p>
            <p style={{ fontSize: 11, color: 'var(--success-color)', marginTop: 4 }}>+8% from last post</p>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Engagement Rate</p>
            <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary-color)' }}>12.4%</p>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Profile Visits</p>
            <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary-color)' }}>45</p>
          </div>
        </div>

        <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 700 }}>Audience Demographics</h3>
        
        <div className="card" style={{ padding: 16, marginBottom: 16 }}>
          <h4 style={{ fontSize: 14, marginBottom: 12, color: 'var(--text-secondary)' }}>By Specialty</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { name: 'Cardiology', pct: 45 },
              { name: 'Internal Medicine', pct: 30 },
              { name: 'General Practice', pct: 15 },
              { name: 'Other', pct: 10 }
            ].map(s => (
              <div key={s.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span>{s.name}</span>
                  <span style={{ fontWeight: 600 }}>{s.pct}%</span>
                </div>
                <div className="meter">
                  <div className="meter-fill" style={{ width: `${s.pct}%`, backgroundColor: 'var(--primary-color)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <h4 style={{ fontSize: 14, marginBottom: 12, color: 'var(--text-secondary)' }}>By Location</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { name: 'Dhaka', pct: 60 },
              { name: 'Chattogram', pct: 20 },
              { name: 'Sylhet', pct: 10 },
              { name: 'Other', pct: 10 }
            ].map(s => (
              <div key={s.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span>{s.name}</span>
                  <span style={{ fontWeight: 600 }}>{s.pct}%</span>
                </div>
                <div className="meter">
                  <div className="meter-fill" style={{ width: `${s.pct}%`, backgroundColor: '#8b5cf6' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostInsights;
