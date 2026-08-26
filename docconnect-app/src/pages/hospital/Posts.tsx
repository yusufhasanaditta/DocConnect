import { useState } from 'react';
import { Heart, MessageSquare, MoreHorizontal, Plus, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, FilterChips, TopBar, Verified } from '../../components/doctor/Primitives';
import { HOSPITAL, HOSPITAL_POSTS, type PostState } from '../../data/hospitalData';

const STATES: readonly PostState[] = ['Published', 'Draft'];

const Posts = () => {
  const navigate = useNavigate();
  const [state, setState] = useState<PostState | null>(null);

  const results = HOSPITAL_POSTS.filter((p) => state === null || p.state === state);
  const published = HOSPITAL_POSTS.filter((p) => p.state === 'Published').length;

  return (
    <>
      <div className="screen">
        <TopBar title="Hospital Posts" subtitle={`${published} published`} />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <div style={{ marginBottom: 14 }}>
            <FilterChips options={STATES} active={state} onChange={setState} allLabel={`All (${HOSPITAL_POSTS.length})`} />
          </div>

          {results.length ? (
            <div className="card-list">
              {results.map((p) => (
                <article key={p.id} className="fb-post" style={{ borderRadius: 16, border: '1px solid var(--border-color)' }}>
                  <header className="fb-head">
                    <Avatar src={HOSPITAL.logo} name={HOSPITAL.name} size={42} hospital />
                    <div className="fb-head-body">
                      <p className="fb-author" style={{ display: 'flex' }}>
                        {HOSPITAL.name}
                        <Verified size={14} />
                      </p>
                      <p className="fb-meta">
                        {p.kind} &middot; {p.date}
                      </p>
                    </div>
                    {p.state === 'Draft' ? <span className="tag tone-muted">Draft</span> : null}
                    <button type="button" className="icon-btn" aria-label="Post options">
                      <MoreHorizontal size={19} />
                    </button>
                  </header>

                  <div className="fb-content">
                    <p className="fb-text is-open">{p.body}</p>
                  </div>

                  {p.images.length > 0 && (
                    <div className={`post-gallery count-${Math.min(p.images.length, 3)}`}>
                      {p.images.slice(0, 3).map((src) => (
                        <img key={src} src={src} alt="" aria-hidden="true" loading="lazy" />
                      ))}
                    </div>
                  )}

                  {p.state === 'Published' ? (
                    <footer className="fb-actions">
                      <span className="fb-action">
                        <Heart size={17} aria-hidden="true" /> {p.likes}
                      </span>
                      <span className="fb-action">
                        <MessageSquare size={17} aria-hidden="true" /> {p.comments}
                      </span>
                      <span className="fb-action">
                        <Share2 size={17} aria-hidden="true" /> Share
                      </span>
                      <button type="button" className="fb-action" onClick={() => navigate('/hospital/posts/new')}>
                        Edit
                      </button>
                    </footer>
                  ) : (
                    <footer className="fb-actions">
                      <button type="button" className="fb-action" onClick={() => navigate('/hospital/posts/new')}>
                        Continue editing
                      </button>
                      <button type="button" className="fb-action">Publish</button>
                    </footer>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Plus size={26} />} title="No posts yet" note="Share an update with the medical community." />
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-primary" onClick={() => navigate('/hospital/posts/new')}>
          <Plus size={18} aria-hidden="true" /> Create a Post
        </button>
      </div>
    </>
  );
};

export default Posts;
