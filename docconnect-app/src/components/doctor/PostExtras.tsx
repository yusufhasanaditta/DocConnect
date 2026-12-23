import { FileText, MapPin, Video } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import type { Post } from '../../data/doctorData';

/** Poll, video link, document and place attached to a post. */
const PostExtras = ({ post }: { post: Post }) => {
  const { state, update } = useAppState();
  const vote = state.pollVotes[post.id];
  return (
    <>
      {post.poll ? (
        <div className="post-poll" role="group" aria-label="Poll">
          {post.poll.map((option, i) => (
            <button
              key={option}
              type="button"
              className={`post-poll-option${vote === i ? ' is-on' : ''}`}
              aria-pressed={vote === i}
              onClick={() => update((s) => ({ pollVotes: { ...s.pollVotes, [post.id]: i } }))}
            >
              <span>{option}</span>
              {vote === i ? <span>Your vote</span> : null}
            </button>
          ))}
        </div>
      ) : null}
      {post.video || post.document || post.location ? (
        <div className="cp-tags">
          {post.video ? (
            <a className="cp-tag" href={post.video} target="_blank" rel="noopener noreferrer">
              <Video size={13} aria-hidden="true" /> <span className="cp-tag-text">Watch video</span>
            </a>
          ) : null}
          {post.document ? <span className="cp-tag"><FileText size={13} aria-hidden="true" /> <span className="cp-tag-text">{post.document}</span></span> : null}
          {post.location ? <span className="cp-tag"><MapPin size={13} aria-hidden="true" /> <span className="cp-tag-text">{post.location}</span></span> : null}
        </div>
      ) : null}
    </>
  );
};

export default PostExtras;
