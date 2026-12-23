import { useEffect, useRef } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useCare } from '../../context/careContext';

/** Carries the doctor's practice status and delay to what patients see. */
const PresenceSync = () => {
  const { state: { practice, queue } } = useAppState();
  const { view, act } = useCare();
  const sent = useRef(queue.updatedAt);
  const current = view.presence[view.me.id]?.status;

  useEffect(() => {
    if (sent.current === queue.updatedAt || !current) return;
    sent.current = queue.updatedAt;
    act({
      type: 'presence.set', delay: queue.delayMinutes, video: practice === 'TELECONSULT_LIVE',
      status: practice === 'ON_LEAVE' ? 'leave' : queue.status === 'PAUSED' ? 'off' : current === 'chamber' ? 'chamber' : 'now',
    });
  }, [practice, queue, current, act]);
  return null;
};

export default PresenceSync;
