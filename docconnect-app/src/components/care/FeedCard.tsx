import { Heart, MessagesSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SPECIALTIES, careDoctor, careHospital } from '../../data/careData';
import { FEED_KINDS, type FeedPost } from '../../data/careFeedData';
import { useAppState } from '../../context/AppStateContext';
import { toggleId } from '../../context/appState';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { carePhoto } from '../../lib/carePhotos';
import { Bmdc, DoctorPhoto, HospitalPhoto } from './CareBits';

const Poll = ({ post }: { post: FeedPost }) => {
  const { p, n, t } = useLang();
  const { state, update } = useAppState();
  const poll = post.poll!;
  const mine = state.pollVotes[post.id];
  const voted = mine !== undefined;
  const total = poll.votes.reduce((a, b) => a + b, 0) + (voted ? 1 : 0);
  return (
    <div className="feed-poll">
      {poll.options.map((o, i) => {
        const share = Math.round(((poll.votes[i] + (mine === i ? 1 : 0)) / total) * 100);
        return (
          <button key={o[0]} type="button" disabled={voted} aria-pressed={mine === i} className={voted && i === poll.answer ? 'is-answer' : ''} onClick={() => update((s) => ({ pollVotes: { ...s.pollVotes, [post.id]: i } }))}>
            {voted ? <i style={{ transform: `scaleX(${share / 100})` }} aria-hidden="true" /> : null}
            <span>{p(o)}</span>{voted ? <b>{n(share)}%</b> : null}
          </button>
        );
      })}
      {voted ? <p><strong>{t('Author’s view', 'লেখকের মত')}:</strong> {p(poll.why)}</p> : <p className="c-inline"><MessagesSquare size={15} aria-hidden="true" /> {t('Answer to see the author’s view', 'লেখকের মত দেখতে উত্তর দিন')}</p>}
    </div>
  );
};

const FeedCard = ({ post }: { post: FeedPost }) => {
  const { p, n, t, ago } = useLang();
  const { state, update } = useAppState();
  const now = useNow();
  const doctor = careDoctor(post.by);
  const hospital = careHospital(post.by);
  const liked = state.likedPosts.includes(post.id);
  return (
    <article className="c-card feed-card">
      <header>
        <Link to={doctor ? `/care/doctor/${post.by}` : `/care/hospital/${post.by}`}>
          {doctor ? <DoctorPhoto doctor={doctor} size={44} /> : hospital ? <HospitalPhoto hospital={hospital} size={44} /> : null}
          <span>
            <strong>{p((doctor ?? hospital)!.name)} {doctor ? <Bmdc size={14} /> : null}</strong>
            <small>{doctor ? p(SPECIALTIES[doctor.specialty]) : p(FEED_KINDS.update)}, {ago(now - post.hours * 3_600_000, now)}</small>
          </span>
        </Link>
      </header>
      <h3>{p(post.title)}</h3>
      <p>{p(post.body)}</p>
      {post.photo ? <img src={carePhoto(post.photo, 900, 500)} alt="" loading="lazy" onError={(e) => { e.currentTarget.hidden = true; }} /> : null}
      {post.poll ? <Poll post={post} /> : null}
      <button type="button" className={`like${liked ? ' is-on' : ''}`} aria-pressed={liked} onClick={() => update((s) => ({ likedPosts: toggleId(s.likedPosts, post.id) }))}>
        <Heart size={18} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" /> {n(post.likes + (liked ? 1 : 0))} <span className="sr-only">{t('likes', 'লাইক')}</span>
      </button>
    </article>
  );
};

export default FeedCard;
