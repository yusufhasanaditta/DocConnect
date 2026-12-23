import { useCallback, useState } from 'react';
import { CME_ACTIVITIES, CONNECTION_REQUESTS, CONVERSATIONS, DOCTORS, LOCUM_REQUESTS, ME, NOTIFICATIONS, POSTS, type Doctor, type LocumNeed } from '../data/doctorData';
import {
  APPLICANTS, HOSPITAL, HOSPITAL_CONVERSATIONS, HOSPITAL_LOCUMS, HOSPITAL_NOTIFICATIONS, type Interview, type Stage,
} from '../data/hospitalData';
import { STORY_ITEMS, type Spotlight } from '../data/spotlightData';
import { useWeeklyShifts } from '../hooks/useWeeklyShifts';
import { findConflicts } from '../lib/schedule';
import { timeAgo } from '../lib/time';
import { DEFAULT_HOSPITAL, DEFAULT_PROFILE, toggleId } from './appState';
import { useAppState } from './AppStateContext';

/** The signed-in doctor with their own edits applied. */
export const useMe = () => {
  const { state } = useAppState();
  return { ...ME, ...DEFAULT_PROFILE, ...state.profile, availability: state.career, connections: state.connections.length };
};

/** The hospital account with its own edits applied. */
export const useHospital = () => {
  const { state } = useAppState();
  return { ...HOSPITAL, ...DEFAULT_HOSPITAL, ...state.hospitalProfile };
};

/** A saved on/off setting. */
export const useSwitch = (id: string) => {
  const { state, update } = useAppState();
  return [
    !state.switchedOff.includes(id),
    () => update((s) => ({ switchedOff: toggleId(s.switchedOff, id) })),
  ] as const;
};

export const useHospitalJobs = () => useAppState().state.hospitalJobs;

export const useHospitalLocums = () => {
  const { state } = useAppState();
  return [...state.hospitalLocums, ...HOSPITAL_LOCUMS];
};

/** Connection requests still waiting for an answer. */
export const useInvitations = () => {
  const { state, update } = useAppState();
  return {
    pending: CONNECTION_REQUESTS.filter((r) => !state.answeredInvites.includes(r.id)),
    answer: (id: string, yes: boolean) => update((s) => ({
      answeredInvites: [...new Set([...s.answeredInvites, id])],
      connections: yes ? [...new Set([...s.connections, id])] : s.connections,
    })),
  };
};

/** The hospital's interviews, soonest first. */
export const useInterviews = () => {
  const { state, update } = useAppState();
  return {
    interviews: [...state.interviews].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)),
    save: (iv: Interview) =>
      update((s) => ({ interviews: [...s.interviews.filter((x) => x.id !== iv.id), iv] })),
    complete: (ids: string[]) =>
      update((s) => ({ interviews: s.interviews.map((x) => (ids.includes(x.id) ? { ...x, status: 'Completed' as const } : x)) })),
  };
};

export const useCme = () => {
  const { state } = useAppState();
  const activities = [...state.loggedCme, ...CME_ACTIVITIES];
  const earned = activities.reduce((n, a) => n + a.credits, 0);
  const target = ME.cmeTarget;
  return {
    activities, earned, target,
    remaining: Math.max(0, target - earned),
    percent: Math.min(100, Math.round((earned / target) * 100)),
  };
};

/** Unread counts and read actions for one side of the app. Badges, subtitles
 *  and lists all read from here, so they cannot drift apart. */
export const useInbox = (side: 'doctor' | 'hospital') => {
  const { state, update } = useAppState();
  const [notifKey, convKey] = side === 'doctor'
    ? (['readNotifications', 'readConversations'] as const)
    : (['hospitalReadNotifications', 'hospitalReadConversations'] as const);
  const notifications: { id: string; unread: boolean }[] = side === 'doctor' ? NOTIFICATIONS : HOSPITAL_NOTIFICATIONS;
  const conversations: { id: string; unread: number }[] = side === 'doctor' ? CONVERSATIONS : HOSPITAL_CONVERSATIONS;

  const isNotificationUnread = (id: string) =>
    notifications.some((n) => n.id === id && n.unread) && !state[notifKey].includes(id);
  const unreadIn = (id: string) =>
    state[convKey].includes(id) ? 0 : conversations.find((c) => c.id === id)?.unread ?? 0;

  const markRead = (ids: string[]) =>
    update((s) => ({ [notifKey]: [...new Set([...s[notifKey], ...ids])] }));

  return {
    isNotificationUnread,
    unreadIn,
    unreadNotifications: notifications.filter((n) => isNotificationUnread(n.id)).length,
    unreadConversations: conversations.filter((c) => unreadIn(c.id) > 0).length,
    readNotification: (id: string) => markRead([id]),
    readAllNotifications: () => markRead(notifications.map((n) => n.id)),
    readConversation: useCallback(
      (id: string) => update((s) => ({ [convKey]: [...new Set([...s[convKey], id])] })),
      [update, convKey]
    ),
  };
};

export const useMeAsDoctor = (): Doctor => {
  const me = useMe();
  return {
    id: me.id, name: me.name, avatar: me.avatar, specialty: me.title, bmdc: me.bmdc,
    years: parseInt(me.yearsExp, 10) || 0, location: me.location, availability: me.availability,
  };
};

/** Doctors a hospital can find. The signed-in doctor is included only while
 *  they allow hospitals to see them. */
export const useDiscoverableDoctors = (): Doctor[] => {
  const { state } = useAppState();
  const me = useMeAsDoctor();
  return state.visibleToHospitals ? [me, ...DOCTORS] : DOCTORS;
};

export const useLocumBoard = () => {
  const { state, update } = useAppState();
  const weekly = useWeeklyShifts();
  const requests = [...state.locumPosts, ...LOCUM_REQUESTS].map((l) => {
    const responded = state.locumResponses.includes(l.id);
    return { ...l, responded, responses: l.responses + (responded ? 1 : 0) };
  });
  const entryId = (id: string) => `locum-${id}`;

  /** Responding holds the shift in the schedule, so it is refused when it
   *  clashes. Returns whatever it clashes with; empty means it went through. */
  const respond = (need: LocumNeed) => {
    const clashes = findConflicts(need, weekly, state.schedule);
    if (!clashes.length) {
      update((s) => ({
        locumResponses: [...s.locumResponses, need.id],
        schedule: [...s.schedule, {
          id: entryId(need.id), kind: 'LOCUM', title: need.role, place: need.hospital,
          date: need.date, start: need.start, end: need.end,
        }],
      }));
    }
    return clashes;
  };

  const withdraw = (id: string) =>
    update((s) => ({
      locumResponses: s.locumResponses.filter((x) => x !== id),
      schedule: s.schedule.filter((e) => e.id !== entryId(id)),
    }));

  return { requests, respond, withdraw };
};

const DAY_MS = 86_400_000;

/** Home stories, with the doctor's own first while it is under a day old. */
export const useStories = (): Spotlight[] => {
  const { state: { myStory } } = useAppState();
  const me = useMe();
  const [now] = useState(() => Date.now());
  if (!myStory || now - new Date(myStory.createdAt).getTime() > DAY_MS) return STORY_ITEMS;
  return [{
    id: 'mine', kind: 'doctor', cover: myStory.photo, title: 'Your story', subtitle: me.title, badge: 'Your story',
    author: me.name, authorAvatar: me.avatar, posted: timeAgo(myStory.createdAt),
    slides: [{ image: myStory.photo, background: myStory.background, headline: myStory.text, body: '' }],
    cta: { label: 'View Profile', to: '/app/profile' },
  }, ...STORY_ITEMS];
};

export const useFeed = (viewer: 'doctor' | 'hospital') => {
  const { state } = useAppState();
  const me = useMe();
  const mine = state.myPosts
    .filter((p) => viewer === 'doctor' || (p.audience ?? 'public') === 'public')
    .map((p) => ({
      ...p, author: me.name, avatar: me.avatar, specialty: me.title, time: p.createdAt ? timeAgo(p.createdAt) : p.time,
    }));
  return [...mine, ...POSTS.filter((p) => viewer === 'hospital' || !state.blockedDoctors.includes(p.authorId))];
};

export const useApplicants = (jobId?: string) => {
  const { state, update } = useAppState();
  const applicants = APPLICANTS
    .filter((a) => jobId === undefined || a.jobId === jobId)
    .map((a) => ({ ...a, stage: state.applicantStages[a.id] ?? a.stage }));
  const setStage = (id: string, stage: Stage) =>
    update((s) => ({ applicantStages: { ...s.applicantStages, [id]: stage } }));
  return { applicants, setStage };
};
