import { useState } from 'react';
import { BarChart2, Heart, MessageSquare, MoreHorizontal, Pencil, Plus, Send, Trash2, Undo2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, FilterChips, TopBar, Verified } from '../../components/doctor/Primitives';
import CommentSheet from '../../components/doctor/CommentSheet';
import OptionSheet from '../../components/shared/OptionSheet';
import { useAppState } from '../../context/AppStateContext';
import { useHospital } from '../../context/selectors';
import type { HospitalPost, PostState } from '../../data/hospitalData';
import { usePostTalk } from '../../hooks/usePostTalk';
import { useToast } from '../../hooks/useToast';

const STATES: readonly PostState[] = ['Published', 'Draft'];
const today = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const CommentCount = ({ post, onOpen }: { post: HospitalPost; onOpen: () => void }) => {
  const { total } = usePostTalk(post);
  return <button type="button" className="fb-action" onClick={onOpen}><MessageSquare size={17} aria-hidden="true" /> {total}<span className="sr-only"> comments, open them</span></button>;
};

const Posts = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const hospital = useHospital();
  const { state, update } = useAppState();
  const [filter, setFilter] = useState<PostState | null>(null);
  const [menuFor, setMenuFor] = useState<HospitalPost | null>(null);

  const [talking, setTalking] = useState<HospitalPost | null>(null);
  const posts = state.hospitalPosts;
  const results = posts.filter((p) => filter === null || p.state === filter);

  const edit = (p: HospitalPost) => navigate(`/hospital/posts/new?edit=${p.id}`);
  const setPostState = (id: string, next: PostState) => {
    update((s) => ({
      hospitalPosts: s.hospitalPosts.map((p) =>
        (p.id === id ? { ...p, state: next, date: next === 'Draft' ? `Saved ${today()}` : today() } : p)),
    }));
    toast(next === 'Published' ? 'Post published' : 'Moved to drafts');
  };
  const remove = (id: string) => {
    update((s) => ({ hospitalPosts: s.hospitalPosts.filter((p) => p.id !== id) }));
    toast('Post deleted');
  };

  return (
    <>
      <div className="screen screen--wide">
        <TopBar title="Hospital Posts" subtitle={`${posts.filter((p) => p.state === 'Published').length} published`} right={<button type="button" className="icon-btn" aria-label="Insights of every post" onClick={() => navigate('/hospital/analytics?show=posts')}><BarChart2 size={19} /></button>} />

        <div className="screen-pad screen-top">
          <FilterChips options={STATES} active={filter} onChange={setFilter} allLabel={`All (${posts.length})`} />

          {results.length ? (
            <div className="card-list">
              {results.map((p) => (
                <article key={p.id} className="fb-post fb-post--card">
                  <header className="fb-head">
                    <Avatar src={hospital.logo} name={hospital.name} size={42} hospital />
                    <div className="fb-head-body">
                      <p className="fb-author">{hospital.name}<Verified size={14} /></p>
                      <p className="fb-meta">{p.kind}, {p.date}</p>
                    </div>
                    {p.state === 'Draft' ? <span className="tag tone-muted">Draft</span> : null}
                    <button type="button" className="icon-btn" aria-label={`Options for ${p.kind} post`} onClick={() => setMenuFor(p)}>
                      <MoreHorizontal size={19} />
                    </button>
                  </header>

                  <div className="fb-content"><p className="fb-text is-open">{p.body}</p></div>

                  {p.images.length > 0 && (
                    <div className={`post-gallery count-${Math.min(p.images.length, 3)}`}>
                      {p.images.slice(0, 3).map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
                    </div>
                  )}

                  <footer className="fb-actions">
                    {p.state === 'Published' ? (
                      <>
                        <span className="fb-action"><Heart size={17} aria-hidden="true" /> {p.likes}<span className="sr-only"> likes</span></span>
                        <CommentCount post={p} onOpen={() => setTalking(p)} />
                        <button type="button" className="fb-action" onClick={() => edit(p)}>Edit</button>
                        <button type="button" className="fb-action" onClick={() => navigate(`/hospital/posts/${p.id}/insights`)}><BarChart2 size={17} aria-hidden="true" /> Insights</button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="fb-action" onClick={() => edit(p)}>Continue editing</button>
                        <button type="button" className="fb-action" onClick={() => setPostState(p.id, 'Published')}>Publish</button>
                      </>
                    )}
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Plus size={26} />} title="No posts here" note="Share an update with the medical community." />
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-primary" onClick={() => navigate('/hospital/posts/new')}>
          <Plus size={18} aria-hidden="true" /> Create a Post
        </button>
      </div>

      {talking && <CommentSheet post={talking} onClose={() => setTalking(null)} />}
      {menuFor && (
        <OptionSheet
          title="Post options"
          onClose={() => setMenuFor(null)}
          options={[
            { label: 'Edit post', Icon: Pencil, run: () => edit(menuFor) },
            menuFor.state === 'Draft'
              ? { label: 'Publish', Icon: Send, run: () => setPostState(menuFor.id, 'Published') }
              : { label: 'Move to drafts', Icon: Undo2, run: () => setPostState(menuFor.id, 'Draft') },
            { label: 'Delete post', Icon: Trash2, danger: true, run: () => remove(menuFor.id) },
          ]}
        />
      )}
    </>
  );
};

export default Posts;
