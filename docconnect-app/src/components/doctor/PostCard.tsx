import { useEffect, useRef, useState } from 'react';
import {
  Bell, BellOff, Bookmark, Flag, Globe, Heart, Link2, MessageSquare,
  MoreHorizontal, Share2, UserMinus,
} from 'lucide-react';
import { Avatar, Verified } from './Primitives';
import CommentSheet from './CommentSheet';
import { REACTORS } from '../../data/feedData';
import type { Post } from '../../data/doctorData';

const MEDIA_LABEL: Record<string, string> = {
  ecg: 'ECG trace from the case',
  child: 'Paediatric care',
  camp: 'Community health camp',
};

const KIND_TONE: Record<string, string> = {
  'Case Discussion': 'accent',
  Article: 'info',
  Achievement: 'success',
  'Health Camp': 'camp',
};

/** Feed post. Tapping Like fills and pops the heart, Save fills the bookmark,
 *  Comment opens the thread in a sheet, and the overflow menu carries the
 *  secondary actions that used to have nowhere to live. */
const PostCard = ({ post }: { post: Post }) => {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [muted, setMuted] = useState(false);
  const [following, setFollowing] = useState(true);
  const [burst, setBurst] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [commentCount, setCommentCount] = useState(post.comments);
  const menuRef = useRef<HTMLDivElement>(null);

  const likes = post.likes + (liked ? 1 : 0);

  // Dismiss the overflow menu on an outside tap or Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1900);
  };

  const toggleLike = () => {
    const next = !liked;
    setLiked(next);
    if (next) {
      setBurst(true);
      window.setTimeout(() => setBurst(false), 520);
    }
  };

  const toggleSave = () => {
    setSaved(!saved);
    flash(saved ? 'Removed from Saved' : 'Saved — find it in Settings › Saved');
  };

  const share = async () => {
    const url = `${window.location.origin}/app`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: post.body, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      flash('Link copied');
    } catch {
      flash('Could not share this post');
    }
  };

  const menu = [
    { label: saved ? 'Remove from Saved' : 'Save post', Icon: Bookmark, run: toggleSave },
    { label: 'Copy link', Icon: Link2, run: share },
    {
      label: muted ? 'Turn on notifications' : 'Mute notifications',
      Icon: muted ? Bell : BellOff,
      run: () => { setMuted(!muted); flash(muted ? 'Notifications on' : 'Notifications muted'); },
    },
    {
      label: following ? `Unfollow ${post.author}` : `Follow ${post.author}`,
      Icon: UserMinus,
      run: () => { setFollowing(!following); flash(following ? 'Unfollowed' : 'Following'); },
    },
    { label: 'Report post', Icon: Flag, run: () => flash('Report sent to moderators'), danger: true },
  ];

  return (
    <article className="fb-post">
      <header className="fb-head">
        <Avatar src={post.avatar} name={post.author} size={42} />
        <div className="fb-head-body">
          <p className="fb-author">
            {post.author}
            <Verified size={14} />
          </p>
          <p className="fb-meta">
            {post.specialty} &middot; {post.time} &middot;{' '}
            <Globe size={11} aria-hidden="true" />
            {/* The post kind reads as a quiet label here rather than a block
                chip interrupting the body while scrolling. */}
            <span className={`fb-kind tone-fg-${KIND_TONE[post.kind] ?? 'muted'}`}>
              &middot; {post.kind}
            </span>
          </p>
        </div>

        <div className="menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Post options"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <MoreHorizontal size={19} />
          </button>
          {menuOpen && (
            <div className="menu" role="menu">
              {menu.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  role="menuitem"
                  className={`menu-item${m.danger ? ' menu-item--danger' : ''}`}
                  onClick={() => { m.run(); setMenuOpen(false); }}
                >
                  <m.Icon size={16} aria-hidden="true" />
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="fb-content">
        <h3 className="fb-title">{post.title}</h3>
        <p className={`fb-text${expanded ? ' is-open' : ''}`}>{post.body}</p>
        {!expanded && post.body.length > 90 ? (
          <button type="button" className="fb-more" onClick={() => setExpanded(true)}>
            See more
          </button>
        ) : null}
      </div>

      {post.media ? (
        <div className={`fb-media fb-media--${post.media}`} role="img" aria-label={MEDIA_LABEL[post.media]} />
      ) : null}

      <div className="fb-counts">
        <span className="fb-reactors">
          <span className="fb-react-badge" aria-hidden="true">
            <Heart size={9} fill="currentColor" />
          </span>
          {REACTORS.map((a, i) => (
            <img key={i} className="fb-react-face" src={a} alt="" aria-hidden="true" loading="lazy" />
          ))}
          <span className="fb-count-text">{likes}</span>
        </span>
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
          onClick={toggleSave}
          aria-pressed={saved}
        >
          <span className="fb-action-icon">
            <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </span>
          {saved ? 'Saved' : 'Save'}
        </button>
      </footer>

      {toast ? <p className="fb-toast" role="status">{toast}</p> : null}

      {commentsOpen && (
        <CommentSheet
          postId={post.id}
          onClose={() => setCommentsOpen(false)}
          onAdded={() => setCommentCount((c) => c + 1)}
        />
      )}
    </article>
  );
};

export default PostCard;
