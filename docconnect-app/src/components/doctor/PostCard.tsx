import { useState } from 'react';
import { Bookmark, Globe, Heart, MessageSquare, MoreHorizontal, Share2 } from 'lucide-react';
import { Avatar, Tag, Verified } from './Primitives';
import CommentSheet from './CommentSheet';
import { REACTORS } from '../../data/feedData';
import type { Post } from '../../data/doctorData';

const MEDIA_LABEL: Record<string, string> = {
  ecg: 'ECG trace from the case',
  child: 'Paediatric care',
  camp: 'Community health camp',
};

/** Feed post with the interaction model people expect from a social feed:
 *  tapping Like fills and pops the heart, Save fills the bookmark, and Comment
 *  opens the thread in a sheet without leaving the feed. */
const PostCard = ({ post }: { post: Post }) => {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [burst, setBurst] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentCount, setCommentCount] = useState(post.comments);

  const likes = post.likes + (liked ? 1 : 0);

  const toggleLike = () => {
    const next = !liked;
    setLiked(next);
    if (next) {
      setBurst(true);
      window.setTimeout(() => setBurst(false), 520);
    }
  };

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
          </p>
        </div>
        <button type="button" className="icon-btn" aria-label="Post options">
          <MoreHorizontal size={19} />
        </button>
      </header>

      <div className="fb-content">
        <Tag tone={post.kind === 'Case Discussion' ? 'accent' : 'info'}>{post.kind}</Tag>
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

        <button type="button" className="fb-action">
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
