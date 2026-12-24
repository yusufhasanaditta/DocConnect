import { plusDays } from './careSlots.ts';

/** Reach figures for posts. The app has no audience tracking, so the sample
 *  posts carry made-up reach that is always the same for one post, and the
 *  screens say so. Reactions, comments and saves are the real ones, and a post
 *  written here has only those. */
export interface StatPost { id: string; title: string; days: number; reactions: number; comments: number; saves: number; isSample: boolean }
export interface Day { reach: number; views: number; reactions: number; comments: number; shares: number; saves: number; follows: number }
export type Measure = keyof Day;
export const MEASURES: Measure[] = ['reach', 'views', 'reactions', 'comments', 'shares', 'saves', 'follows'];
const NONE: Day = { reach: 0, views: 0, reactions: 0, comments: 0, shares: 0, saves: 0, follows: 0 };

/** A fixed number from 0 to 1 for a name. */
const roll = (name: string) => {
  let h = 2166136261;
  for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};

/** Splits a whole over the days, the first days getting most, with nothing lost. */
const spread = (total: number, weights: number[]) => {
  const all = weights.reduce((s, w) => s + w, 0);
  let run = 0;
  let given = 0;
  return weights.map((w) => { run += w; const part = Math.round((total * run) / all) - given; given += part; return part; });
};

/** One post, day by day, from the day it went up until today. */
export const daysOf = (post: StatPost): Day[] => {
  const weights = Array.from({ length: post.days + 1 }, (_, i) => (0.72 ** i + 0.02) * (0.7 + roll(`${post.id}${i}`) * 0.6));
  const reach = post.isSample ? Math.round(180 + roll(`${post.id}r`) * 420 + post.reactions * 38) : 0;
  const whole: Day = {
    reach, views: Math.round(reach * (1.3 + roll(`${post.id}v`) * 0.5)), reactions: post.reactions, comments: post.comments,
    shares: Math.round(reach * 0.012), saves: post.saves + Math.round(reach * 0.02), follows: Math.round(reach * 0.009),
  };
  const parts = MEASURES.map((m) => spread(whole[m], weights));
  return weights.map((_, i) => Object.fromEntries(MEASURES.map((m, k) => [m, parts[k][i]])) as unknown as Day);
};

export const addDays = (list: Day[]): Day => list.reduce((s, d) => Object.fromEntries(MEASURES.map((m) => [m, s[m] + d[m]])) as unknown as Day, NONE);

/** Every post together for `length` days ending `ago` days before today. */
export const seriesOf = (posts: StatPost[], today: string, length: number, ago = 0) => {
  const per = posts.map((post) => ({ days: post.days, list: daysOf(post) }));
  return Array.from({ length }, (_, i) => {
    const back = length - 1 - i + ago;
    return { date: plusDays(today, -back), ...addDays(per.flatMap(({ days, list }) => (list[days - back] ? [list[days - back]] : []))) };
  });
};

/** Everything someone did with the post. */
export const engaged = (d: Day) => d.reactions + d.comments + d.shares + d.saves;
export const rateOf = (d: Day) => (d.reach ? (engaged(d) / d.reach) * 100 : 0);

/** When the sample audience is online, in three-hour parts of the day. */
export const HOURS = [6, 9, 12, 15, 18, 21];
export const onlineAt = (side: string) => HOURS.map((h) => Math.round((h >= 18 ? 58 : h === 12 ? 40 : 22) + roll(`${side}${h}`) * 20));

/** Days since a post went up, from its time stamp, its date or a label such as "3d". */
export const ageOf = (post: { createdAt?: string; time?: string; date?: string }, now: number) => {
  const at = Date.parse(post.createdAt ?? post.date ?? '');
  if (at) return Math.max(0, Math.floor((now - at) / 86_400_000));
  const [, count, unit] = /^(\d+)([mhdw])/.exec(post.time ?? '') ?? [];
  return unit === 'w' ? Number(count) * 7 : unit === 'd' ? Number(count) : 0;
};
