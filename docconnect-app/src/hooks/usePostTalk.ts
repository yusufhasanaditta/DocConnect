import { useAppState } from '../context/AppStateContext';
import { COMMENTS, commentTotal, reactorsOf, type Comment } from '../data/feedData';

/** Comments and likes as they are, so a count can never promise more than the
 *  sheet behind it shows. */
export const usePostTalk = (post: { id: string; likes: number; authorId?: string }) => {
  const { state, update } = useAppState();
  const comments = state.postComments[post.id] ?? COMMENTS[post.id] ?? [];
  return {
    comments,
    total: commentTotal(comments),
    reactors: reactorsOf(post),
    setComments: (list: Comment[]) => update((s) => ({ postComments: { ...s.postComments, [post.id]: list } })),
  };
};
