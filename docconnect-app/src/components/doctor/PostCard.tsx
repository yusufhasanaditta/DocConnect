import { useState } from 'react';
import {
  Bell, BellOff, Bookmark, Flag, Globe, Heart, Link2, MessageSquare,
  MoreHorizontal, Share2, UserMinus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Verified } from './Primitives';
import CommentSheet from './CommentSheet';
import Sheet from './Sheet';
import { REACTORS } from '../../data/feedData';
import type { Post } from '../../data/doctorData';

const MEDIA_LABEL: Record<string, string> = {
  ecg: 'ECG trace from the case',
  child: 'Paediatric care',
  camp: 'Community health camp',
};

/** Feed post. Like fills and pops the heart, Save fills the bookmark, and both
 *  Comment and the overflow menu open as bottom sheets. */
const PostCard = ({ post }: { post: Post }) => {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [muted, setMuted] = useState(false);
  const [following, setFollowing] = useState(true);
  const [burst, setBurst] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [commentCount, setCommentCount] = useState(post.comments);

  const likes = post.likes + (liked ? 1 : 0);
  const openAuthor = () => navigate(`/app/doctor/${post.authorId}`);

  const toggleLike = () => {
    const next = !liked;
    setLiked(next);
    if (next) {
      setBurst(true);
      window.setTimeout(() => setBurst(false), 520);
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/app`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: post.body, url });
        return;
      }
      await navigator.clipboard.writeText(url);
    } catch {
      /* Sharing was dismissed or unavailable; the feed state is unchanged. */
    }
  };

  const menu = [
    {
      label: saved ? 'Remove from Saved' : 'Save post',
      note: saved ? 'Take this out of your saved list' : 'Add this to your saved list',
      Icon: Bookmark,
      run: () => setSaved(!saved),
    },
    { label: 'Copy link', note: 'Share this post elsewhere', Icon: Link2, run: share },
    {
      label: muted ? 'Turn on notifications' : 'Mute notifications',
      note: muted ? 'Get updates about this post again' : 'Stop updates about this post',
      Icon: muted ? Bell : BellOff,
      run: () => setMuted(!muted),
    },
    {
      label: following ? `Unfollow ${post.author}` : `Follow ${post.author}`,
      note: following ? 'Stop seeing posts from this doctor' : 'See posts from this doctor',
      Icon: UserMinus,
      run: () => setFollowing(!following),
    },
    { label: 'Report post', note: 'Flag this for moderator review', Icon: Flag, run: () => {}, danger: true },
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
            <Globe size={11} aria-hidden="true" />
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
          onClick={() => setSaved(!saved)}
          aria-pressed={saved}
        >
          <span className="fb-action-icon">
            <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </span>
          {saved ? 'Saved' : 'Save'}
        </button>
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
    </article>
  );
};

export default PostCard;
