import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useCare } from '../context/careContext';
import { dhakaDate } from '../lib/careSlots';
import type { Area, Org, Post } from '../lib/clinicTypes';
import { useNow } from './useNow';

const BASES = ['/hospital/clinic', '/app/clinic', '/desk'];

/** The clinic the signed-in person works in, and what they may do there. The
 *  workspace is only shown to someone who has a post, so both are certain. */
export const useOps = () => {
  const { view, act } = useCare();
  const { pathname } = useLocation();
  const today = dhakaDate(useNow());
  const post = view.post as Post;
  const org = view.orgs.find((o) => o.id === post?.orgId) as Org;
  return useMemo(() => ({
    view, act, org, post, today,
    base: BASES.find((b) => pathname.startsWith(b)) ?? '/desk',
    can: (...areas: Area[]) => areas.some((a) => post?.areas.includes(a)),
    visits: view.visits.filter((v) => v.orgId === org?.id && v.date === today && v.status !== 'cancelled').sort((a, b) => a.serial - b.serial),
    chambers: view.chambers.filter((c) => c.orgId === org?.id),
  }), [view, act, org, post, today, pathname]);
};
