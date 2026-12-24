import { useAppState } from '../context/AppStateContext';
import { useCme, useInvitations, useLocumBoard } from '../context/selectors';
import { QUICK_TILES } from '../data/spotlightData';
import { taka } from '../lib/money';
import { useOpenJobs } from './useJobs';
import { payStatus, totalOf } from '../lib/pay';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The shortcut tiles with live numbers, so a tile never promises more than
 *  the screen behind it holds. */
export const useQuickTiles = () => {
  const { state } = useAppState();
  const jobs = useOpenJobs();
  const { earned, target } = useCme();
  const { requests } = useLocumBoard();
  const { pending } = useInvitations();
  const owed = totalOf(state.pay.filter((r) => payStatus(r) !== 'paid'));
  const notes: Record<string, string> = {
    jobs: count(jobs.length, 'open position', 'open positions'),
    locum: count(requests.filter((l) => l.urgent && !l.mine).length, 'urgent request', 'urgent requests'),
    cme: `${earned} of ${target} earned`,
    network: count(pending.length, 'invitation', 'invitations'),
    pay: owed ? `${taka(owed)} owed to you` : 'Nothing owed to you',
  };
  return QUICK_TILES.map((t) => ({ ...t, note: notes[t.id] }));
};
