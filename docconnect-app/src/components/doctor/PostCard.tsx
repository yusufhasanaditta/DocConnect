import { useState } from 'react';
import {
  Bell, BellOff, Bookmark, Flag, Globe, Heart, Link2, MessageSquare,
  Lock, MoreHorizontal, Share2, UserMinus, Pencil, Trash, BarChart2, Users
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Verified } from './Primitives';
import CommentSheet from './CommentSheet';
import PostExtras from './PostExtras';
import ReportFlow from './ReportFlow';
import Sheet from './Sheet';
import { useAppState } from '../../context/AppStateContext';
import { toggleId } from '../../context/appState';
import { useToast } from '../../hooks/useToast';
import { shareLink } from '../../lib/share';
import { REACTORS } from '../../data/feedData';
import { DOCTORS, ME } from '../../data/doctorData';
import type { Post } from '../../data/doctorData';

const AUDIENCE_ICON = { public: Globe, connections: Users, private: Lock };

const MEDIA_LABEL: Record<string, string> = {
  ecg: 'ECG trace from the case',
  child: 'Paediatric care',
  camp: 'Community health camp',
};

/** Feed post. Like fills and pops the heart, Save fills the bookmark, and both
 *  Comment and the overflow menu open as bottom sheets. */
const PostCard = ({ post, onEdit, onDelete }: { post: Post; onEdit?: (id: string, title: string, body: string) => void; onDelete?: (id: string) => void }) => {
  const navigate = useNavigate();
  const inHospital = useLocation().pathname.startsWith('/hospital');
  const toast = useToast();
  const { state, update } = useAppState();
  const liked = state.likedPosts.includes(post.id);
  const saved = state.savedPosts.includes(post.id);
  const isMine = post.authorId === ME.id;
  const AudienceIcon = AUDIENCE_ICON[post.audience ?? 'public'];
  const [reporting, setReporting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [following, setFollowing] = useState(true);
  const [burst, setBurst] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [likersOpen, setLikersOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(post.title);
  const [editBody, setEditBody] = useState(post.body);
  const [commentCount, setCommentCount] = useState(post.comments);

  const likes = post.likes + (liked ? 1 : 0);
  const openAuthor = () => {
    if (inHospital) navigate(`/hospital/doctors/${post.authorId}`);
    else navigate(isMine ? '/app/profile' : `/app/doctor/${post.authorId}`);
  };
  const toggleSaved = () => {
    update((s) => ({ savedPosts: toggleId(s.savedPosts, post.id) }));
    toast(saved ? 'Removed from Saved' : 'Saved');
  };

  const toggleLike = () => {
    const next = !liked;
    update((s) => ({ likedPosts: toggleId(s.likedPosts, post.id) }));
    if (next) {
      setBurst(true);
      window.setTimeout(() => setBurst(false), 520);
    }
  };

  const share = async () => {
    const message = await shareLink(post.title || post.author, '/app');
    if (message) toast(message);
  };

  const menu = [
    ...(onEdit ? [{
      label: 'Edit post', note: 'Update this post', Icon: Pencil, run: () => setEditOpen(true),
    }] : []),
    ...(onDelete ? [{
      label: 'Delete post', note: 'Remove this post from your profile', Icon: Trash, run: () => onDelete(post.id), danger: true,
    }] : []),
    {
      label: saved ? 'Remove from Saved' : 'Save post',
      note: saved ? 'Take this out of your saved list' : 'Add this to your saved list',
      Icon: Bookmark,
      run: toggleSaved,
    },
    { label: 'Copy link', note: 'Share this post elsewhere', Icon: Link2, run: share },
    {
      label: muted ? 'Turn on notifications' : 'Mute notifications',
      note: muted ? 'Get updates about this post again' : 'Stop updates about this post',
      Icon: muted ? Bell : BellOff,
      run: () => setMuted(!muted),
    },
    ...(!isMine ? [{
      label: following ? `Unfollow ${post.author}` : `Follow ${post.author}`,
      note: following ? 'Stop seeing posts from this doctor' : 'See posts from this doctor',
      Icon: UserMinus,
      run: () => setFollowing(!following),
    }] : []),
    ...(!isMine ? [{ label: 'Report post', note: 'Flag this for moderator review', Icon: Flag, run: () => setReporting(true), danger: true }] : []),
  ];

  return (
    <article className="fb-post">
      <header className="fb-head">
        <button type="button" className="fb-avatar-btn" onClick={openAuthor} aria-label={`View ${post.author}`}>
          <Avatar src={post.avatar} name={post.author} size={42} />
        </button>
        <div className="fb-head-body">
          <button type="button" className="fb-author" onClick={openAuthor}>
            {post.author}
            <Verified size={14} />
          </button>
          <p className="fb-meta">
            {post.specialty} &middot; {post.time} &middot;{' '}
            <AudienceIcon size={11} aria-label={`Visible to: ${post.audience ?? 'public'}`} />
          </p>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label="Post options"
          onClick={() => setMenuOpen(true)}
        >
          <MoreHorizontal size={19} />
        </button>
      </header>

      <div className="fb-content">
        {post.title ? <h3 className="fb-title">{post.title}</h3> : null}
        {post.caseNotes ? (
          <dl className="case-notes">
            {post.caseNotes.region ? <><dt>Region</dt><dd>{post.caseNotes.region}</dd></> : null}
            <dt>Findings</dt><dd>{post.caseNotes.findings}</dd>
            <dt>Differential</dt><dd>{post.caseNotes.differential}</dd>
            <dt>Question</dt><dd>{post.caseNotes.question}</dd>
          </dl>
        ) : (
          <p className={`fb-text${expanded ? ' is-open' : ''}`}>{post.body}</p>
        )}
        {!post.caseNotes && !expanded && post.body.length > 90 ? (
          <button type="button" className="fb-more" onClick={() => setExpanded(true)}>
            See more
          </button>
        ) : null}
      </div>

      <PostExtras post={post} />

      {post.media ? (
        <div className={`fb-media fb-media--${post.media}`} role="img" aria-label={MEDIA_LABEL[post.media]} />
      ) : null}

      {post.images?.length ? (
        <div className="fb-images">
          {post.images.slice(0, 4).map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
        </div>
      ) : null}

      <div className="fb-counts">
        <button type="button" className="fb-reactors" onClick={() => setLikersOpen(true)} aria-label={`${likes} likes, see who`}>
          <span className="fb-react-badge" aria-hidden="true">
            <Heart size={9} fill="currentColor" />
          </span>
          {REACTORS.map((a, i) => (
            <img key={i} className="fb-react-face" src={a} alt="" aria-hidden="true" loading="lazy" />
          ))}
          <span className="fb-count-text">{likes}</span>
        </button>
        <button type="button" className="fb-count-link" onClick={() => setCommentsOpen(true)}>
          {commentCount} comments
        </button>
      </div>

      <footer className="fb-actions">
        <button
          type="button"
          className={`fb-action${liked ? ' is-liked' : ''}`}
          onClick={toggleLike}
          aria-pressed={liked}
        >
          <span className={`fb-action-icon${burst ? ' is-burst' : ''}`}>
            <Heart size={19} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
          </span>
          Like
        </button>

        <button type="button" className="fb-action" onClick={() => setCommentsOpen(true)}>
          <span className="fb-action-icon">
            <MessageSquare size={19} aria-hidden="true" />
          </span>
          Comment
        </button>

        <button type="button" className="fb-action" onClick={share}>
          <span className="fb-action-icon">
            <Share2 size={19} aria-hidden="true" />
          </span>
          Share
        </button>

        <button
          type="button"
          className={`fb-action${saved ? ' is-saved' : ''}`}
          onClick={toggleSaved}
          aria-pressed={saved}
        >
          <span className="fb-action-icon">
            <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </span>
          {saved ? 'Saved' : 'Save'}
        </button>

        {isMine && !inHospital && (
          <button type="button" className="fb-action" onClick={() => navigate(`/app/posts/${post.id}/insights`)}>
            <span className="fb-action-icon">
              <BarChart2 size={19} aria-hidden="true" />
            </span>
            Insights
          </button>
        )}
      </footer>

      {menuOpen && (
        <Sheet title="Post options" onClose={() => setMenuOpen(false)}>
          <div className="option-list">
            {menu.map((m) => (
              <button
                key={m.label}
                type="button"
                className={`option-row${m.danger ? ' option-row--danger' : ''}`}
                onClick={() => { m.run(); setMenuOpen(false); }}
              >
                <span className="option-row-icon">
                  <m.Icon size={19} aria-hidden="true" />
                </span>
                <span className="option-row-body">
                  <span className="option-row-label">{m.label}</span>
                  <span className="option-row-note">{m.note}</span>
                </span>
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {commentsOpen && (
        <CommentSheet
          postId={post.id}
          onClose={() => setCommentsOpen(false)}
          onAdded={() => setCommentCount((c) => c + 1)}
        />
      )}

      {likersOpen && (
        <Sheet title="Liked by" onClose={() => setLikersOpen(false)}>
          <div className="card-list" style={{ padding: '0 16px 16px' }}>
            {DOCTORS.slice(0, 5).map((d) => (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
                <Avatar src={d.avatar} name={d.name} size={42} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>{d.name}</p>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{d.specialty}</p>
                </div>
                {inHospital ? null : (
                  <button
                    type="button"
                    className="btn-outline-gray"
                    style={{ width: 'auto' }}
                    aria-pressed={state.pendingConnections.includes(d.id)}
                    onClick={() => update((s) => ({ pendingConnections: toggleId(s.pendingConnections, d.id) }))}
                  >
                    {state.pendingConnections.includes(d.id) ? 'Pending' : 'Connect'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </Sheet>
      )}

      {reporting && <ReportFlow doctorName={post.author} onClose={() => setReporting(false)} />}

      {editOpen && (
        <Sheet title="Edit Post" onClose={() => setEditOpen(false)}>
          <div style={{ padding: '0 16px 24px' }}>
            <div className="form-group">
              <input className="form-input" aria-label="Title" value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Title" />
            </div>
            <div className="form-group">
              <textarea className="form-input" aria-label="Post text" value={editBody} onChange={e => setEditBody(e.target.value)} placeholder="What's on your mind?" style={{ minHeight: 120 }} />
            </div>
            <button type="button" className="btn-primary" onClick={() => { onEdit?.(post.id, editTitle, editBody); setEditOpen(false); }}>Save Changes</button>
          </div>
        </Sheet>
      )}
    </article>
  );
};

export default PostCard;
