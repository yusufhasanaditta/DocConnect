import { useAppState } from '../context/AppStateContext';
import { toggleId } from '../context/appState';
import { EVERY_DOCTOR } from '../data/directoryData';

/** Who the signed-in doctor is linked to. Connected goes both ways; following
 *  is one way. */
export const useNetwork = () => {
  const { state, update } = useAppState();
  const open = EVERY_DOCTOR.filter((d) => !state.blockedDoctors.includes(d.id));
  return {
    all: open,
    connected: open.filter((d) => state.connections.includes(d.id)),
    following: open.filter((d) => state.followedDoctors.includes(d.id)),
    asked: state.pendingConnections,
    isConnected: (id: string) => state.connections.includes(id),
    isFollowing: (id: string) => state.followedDoctors.includes(id),
    connect: (id: string) => update((s) => ({ pendingConnections: toggleId(s.pendingConnections, id) })),
    disconnect: (id: string) => update((s) => ({ connections: s.connections.filter((x) => x !== id) })),
    follow: (id: string) => update((s) => ({ followedDoctors: toggleId(s.followedDoctors, id) })),
  };
};
