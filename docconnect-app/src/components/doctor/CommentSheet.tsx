import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Send, Smile, X } from 'lucide-react';
import { Avatar, Verified } from './Primitives';
import type { Comment } from '../../data/feedData';
import { useLocation } from 'react-router-dom';
import { useHospital, useMe } from '../../context/selectors';
import { useDialog } from '../../hooks/useDialog';
import { useSheetDrag } from '../../hooks/useSheetDrag';
import { usePostTalk } from '../../hooks/usePostTalk';
import { DOCTORS } from '../../data/doctorData';

const EMOJI = ['👍', '❤️', '🔥', '👏', '🙏', '💡', '🎉', '😊', '🩺', '💯', '🤝', '📌'];

interface CommentSheetProps {
  post: { id: string; likes: number };
  onClose: () => void;
}

/** Highlights only the mention token itself. The previous pattern allowed
 *  spaces inside the match, so it swallowed the rest of the sentence and
 *  tinted the whole message orange. */
const MENTION_SPLIT = /(@[A-Za-z][A-Za-z.'-]*(?:\s[A-Z][A-Za-z.'-]*)?)/g;

const withMentions = (text: string) =>
  // split() with a capturing group interleaves the matches, so a leading "@"
  // is enough to identify them — no stateful .test() against a /g pattern.
  text.split(MENTION_SPLIT).map((part, i) =>
    part.startsWith('@') ? (
      <span key={i} className="mention">{part}</span>
    ) : (
      <span key={i}>{part}</span>
    )
  );

const CommentRow = ({
  comment,
  depth = 0,
  onReply,
}: {
  comment: Comment;
  depth?: number;
  onReply: (name: string, id: string) => void;
}) => {
  const [liked, setLiked] = useState(false);
  const count = comment.likes + (liked ? 1 : 0);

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
          <p className="comment-text">{withMentions(comment.text)}</p>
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
          <button
            type="button"
            className="comment-act"
            onClick={() => onReply(comment.author, comment.id)}
          >
            Reply
          </button>
          {count > 0 ? (
            <span className="comment-likes">
              <Heart size={11} fill="currentColor" aria-hidden="true" />
              {count}
            </span>
          ) : null}
        </div>

        {comment.replies?.map((r) => (
          <CommentRow key={r.id} comment={r} depth={depth + 1} onReply={onReply} />
        ))}
      </div>
    </div>
  );
};

const CommentSheet = ({ post, onClose }: CommentSheetProps) => {
  const doctor = useMe();
  const hospital = useHospital();
  const inHospital = useLocation().pathname.startsWith('/hospital');
  const me = inHospital ? { name: hospital.name, avatar: hospital.logo, title: 'Hospital' } : doctor;
  const { comments: items, setComments: setItems, total } = usePostTalk(post);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<{ name: string; id: string } | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const dialog = useDialog<HTMLElement>(onClose);
  const drag = useSheetDrag(dialog, onClose);

  /** Track the token after a trailing "@" so suggestions can be offered. */
  const onDraftChange = (value: string) => {
    setDraft(value);
    const match = /@([\w]*)$/.exec(value);
    setMentionQuery(match ? match[1].toLowerCase() : null);
  };

  const suggestions =
    mentionQuery === null
      ? []
      : DOCTORS.filter((d) => d.name.toLowerCase().replace('dr. ', '').startsWith(mentionQuery)).slice(0, 4);

  const applyMention = (name: string) => {
    setDraft(draft.replace(/@[\w]*$/, `@${name.replace('Dr. ', '')} `));
    setMentionQuery(null);
    inputRef.current?.focus();
  };

  const insertEmoji = (e: string) => {
    setDraft(draft + e);
    setEmojiOpen(false);
    inputRef.current?.focus();
  };

  const startReply = (name: string, id: string) => {
    setReplyTo({ name, id });
    setDraft(`@${name.replace('Dr. ', '')} `);
    inputRef.current?.focus();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const fresh: Comment = {
      id: crypto.randomUUID(),
      author: me.name,
      avatar: me.avatar,
      role: me.title,
      text,
      time: 'Now',
      likes: 0,
    };

    // A reply nests under its parent; a top-level comment appends to the list.
    setItems(
      replyTo
        ? items.map((c) => (c.id === replyTo.id || c.replies?.some((r) => r.id === replyTo.id) ? { ...c, replies: [...(c.replies ?? []), fresh] } : c))
        : [...items, fresh]
    );
    setDraft('');
    setReplyTo(null);
    setMentionQuery(null);
  };

  // On the body, not in the post: a card that moves or clips would trap it.
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <section
        ref={dialog}
        tabIndex={-1}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Comments"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sheet-head" {...drag}>
          <span className="sheet-grip" aria-hidden="true" />
          <h2 className="sheet-title">{total} {total === 1 ? 'comment' : 'comments'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close comments">
            <X size={20} />
          </button>
        </header>

        <div className="sheet-body">
          {items.length ? (
            items.map((c) => <CommentRow key={c.id} comment={c} onReply={startReply} />)
          ) : (
            <p className="sheet-empty">No comments yet. Start the discussion.</p>
          )}
        </div>

        {replyTo && (
          <div className="reply-banner">
            Replying to <strong>{replyTo.name}</strong>
            <button
              type="button"
              className="icon-btn"
              onClick={() => { setReplyTo(null); setDraft(''); }}
              aria-label="Cancel reply"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {suggestions.length > 0 && (
          <ul className="mention-list" aria-label="Mention suggestions">
            {suggestions.map((d) => (
              <li key={d.id}>
                <button type="button" className="mention-opt" onClick={() => applyMention(d.name)}>
                  <Avatar src={d.avatar} name={d.name} size={30} />
                  <span>
                    <span className="mention-name">{d.name}</span>
                    <span className="mention-role">{d.specialty}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {emojiOpen && (
          <div className="emoji-row" role="group" aria-label="Pick an emoji">
            {EMOJI.map((e) => (
              <button key={e} type="button" className="emoji-btn" onClick={() => insertEmoji(e)}>
                {e}
              </button>
            ))}
          </div>
        )}

        <form className="sheet-composer" onSubmit={submit}>
          <Avatar src={me.avatar} name={me.name} size={34} />
          <div className="sheet-input-wrap">
            <input
              ref={inputRef}
              autoFocus
              className="sheet-input"
              placeholder={replyTo ? `Reply to ${replyTo.name}...` : 'Write a comment...  use @ to mention'}
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              aria-label="Write a comment"
            />
            <button
              type="button"
              className={`sheet-emoji${emojiOpen ? ' is-on' : ''}`}
              onClick={() => setEmojiOpen(!emojiOpen)}
              aria-label="Add emoji"
              aria-expanded={emojiOpen}
            >
              <Smile size={18} />
            </button>
          </div>
          <button type="submit" className="composer-send" disabled={!draft.trim()} aria-label="Post comment">
            <Send size={18} />
          </button>
        </form>
      </section>
    </div>,
    document.body
  );
};

export default CommentSheet;
