import { useAppState } from '../context/AppStateContext';
import { ME } from '../data/doctorData';
import { COMMENTS, commentTotal } from '../data/feedData';
import { ageOf, type StatPost } from '../lib/postStats';
import { useFeed } from '../context/selectors';
import { useNow } from './useNow';

/** My own published posts, or the hospital's, with the counts they really have. */
export const usePostStats = (side: 'doctor' | 'hospital'): StatPost[] => {
  const { state } = useAppState();
  const now = useNow();
  const feed = useFeed('doctor');
  const talk = (id: string) => commentTotal(state.postComments[id] ?? COMMENTS[id] ?? []);
  if (side === 'hospital') {
    return state.hospitalPosts.filter((p) => p.state === 'Published').map((p) => ({
      id: p.id, title: p.body, days: ageOf(p, now), reactions: p.likes, comments: talk(p.id), saves: 0, isSample: /^hp\d+$/.test(p.id),
    }));
  }
  return feed.filter((p) => p.authorId === ME.id).map((p) => ({
    id: p.id, title: p.title || p.body, days: ageOf(p, now), reactions: p.likes + (state.likedPosts.includes(p.id) ? 1 : 0), comments: talk(p.id),
    saves: state.savedPosts.includes(p.id) ? 1 : 0, isSample: !p.createdAt,
  }));
};
