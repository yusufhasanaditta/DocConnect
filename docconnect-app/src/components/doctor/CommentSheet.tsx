import { useEffect, useState } from 'react';
import { Heart, Send, Smile, X } from 'lucide-react';
import { Avatar, Verified } from './Primitives';
import { COMMENTS, type Comment } from '../../data/feedData';
import { ME } from '../../data/doctorData';

interface CommentSheetProps {
  postId: string;
  onClose: () => void;
  onAdded: () => void;
}

const CommentRow = ({ comment, depth = 0 }: { comment: Comment; depth?: number }) => {
  const [liked, setLiked] = useState(false);

  return (
    <div className={`comment${depth ? ' comment--reply' : ''}`}>
      <Avatar src={comment.avatar} name={comment.author} size={depth ? 28 : 36} />
      <div className="comment-main">
        <div className="comment-bubble">
          <p className="comment-author">
            {comment.author}
            <Verified size={12} />
          </p>
          <p className="comment-role">{comment.role}</p>
          <p className="comment-text">{comment.text}</p>
        </div>
        <div className="comment-meta">
          <span>{comment.time}</span>
          <button
            type="button"
            className={`comment-act${liked ? ' is-on' : ''}`}
            onClick={() => setLiked(!liked)}
            aria-pressed={liked}
          >
            Like
          </button>
          <button type="button" className="comment-act">Reply</button>
          {comment.likes + (liked ? 1 : 0) > 0 ? (
            <span className="comment-likes">
              <Heart size={11} fill="currentColor" aria-hidden="true" />
              {comment.likes + (liked ? 1 : 0)}
            </span>
          ) : null}
        </div>

        {comment.replies?.map((r) => (
          <CommentRow key={r.id} comment={r} depth={depth + 1} />
        ))}
      </div>
    </div>
  );
};

/** Bottom sheet holding the thread plus the composer, the pattern used by
 *  every social app so the post stays visible behind it. */
const CommentSheet = ({ postId, onClose, onAdded }: CommentSheetProps) => {
  const [items, setItems] = useState<Comment[]>(COMMENTS[postId] ?? []);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const post = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setItems([
      ...items,
      { id: `new-${items.length}`, author: ME.name, avatar: ME.avatar, role: ME.title, text, time: 'Now', likes: 0 },
    ]);
    setDraft('');
    onAdded();
  };

  const total = items.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0);

  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <section
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Comments"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sheet-head">
          <span className="sheet-grip" aria-hidden="true" />
          <h2 className="sheet-title">{total} Comments</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close comments">
            <X size={20} />
          </button>
        </header>

        <div className="sheet-body">
          {items.length ? (
            items.map((c) => <CommentRow key={c.id} comment={c} />)
          ) : (
            <p className="sheet-empty">No comments yet. Start the discussion.</p>
          )}
        </div>

        <form className="sheet-composer" onSubmit={post}>
          <Avatar src={ME.avatar} name={ME.name} size={34} />
          <div className="sheet-input-wrap">
            <input
              className="sheet-input"
              placeholder="Write a comment..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Write a comment"
            />
            <button type="button" className="sheet-emoji" aria-label="Add emoji">
              <Smile size={18} />
            </button>
          </div>
          <button type="submit" className="composer-send" disabled={!draft.trim()} aria-label="Post comment">
            <Send size={18} />
          </button>
        </form>
      </section>
    </div>
  );
};

export default CommentSheet;
