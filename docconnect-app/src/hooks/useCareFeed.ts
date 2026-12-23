import { useMemo } from 'react';
import { useAppState } from '../context/AppStateContext';
import { DEMO_IDS } from '../data/careData';
import { CARE_FEED, type FeedKind, type FeedPost } from '../data/careFeedData';
import { useNow } from './useNow';

const KIND: Record<string, FeedKind> = { 'Case Discussion': 'case', 'Health Camp': 'update' };

/** Sample posts, with public posts written in the doctor app on this device. */
export const useCareFeed = (): FeedPost[] => {
  const { state } = useAppState();
  const now = useNow();
  return useMemo(() => {
    const mine = state.myPosts.filter((x) => (x.audience ?? 'public') === 'public').map((x) => ({
      id: x.id, by: DEMO_IDS.doctor, kind: KIND[x.kind] ?? 'tip' as const, likes: x.likes,
      hours: x.createdAt ? Math.max(0, (now - Date.parse(x.createdAt)) / 3_600_000) : 72,
      title: [x.title, x.title] as const, body: [x.body, x.body] as const,
    }));
    return [...mine, ...CARE_FEED].sort((a, b) => a.hours - b.hours);
  }, [state.myPosts, now]);
};
