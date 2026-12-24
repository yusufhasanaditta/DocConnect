import { useMemo } from 'react';
import { useCare } from '../context/careContext';
import { dhakaDate } from '../lib/careSlots';
import { useNow } from './useNow';

/** Jobs a doctor can apply for today, newest first. */
export const useOpenJobs = () => {
  const { view } = useCare();
  const today = dhakaDate(useNow());
  return useMemo(() => view.jobs.filter((j) => j.state === 'Active' && (!j.deadline || j.deadline >= today)).sort((a, b) => b.at - a.at), [view.jobs, today]);
};

/** The hospital's own jobs and everyone who asked for one. */
export const useHiring = (jobId?: string) => {
  const { view } = useCare();
  const jobs = view.jobs.filter((j) => j.orgId === view.me.id);
  const applies = view.applies.filter((x) => x.orgId === view.me.id && x.stage !== 'Withdrawn' && (!jobId || x.jobId === jobId));
  return { jobs, applies };
};
