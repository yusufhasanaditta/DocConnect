import { Clock } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { pausePatch, practicePatch } from '../../context/appState';
import { queueHeadline } from '../../data/practiceData';
import { useToast } from '../../hooks/useToast';

/** One-tap delay broadcast. The state it writes is what the ecosystem adapter
 *  turns into the Patient App's QueueBroadcast. */
const DelayWidget = () => {
  const { state, update } = useAppState();
  const toast = useToast();
  const { queue } = state;
  const sentAt = queue.updatedAt
    ? `Updated ${new Date(queue.updatedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
    : 'Tell booked patients before they travel';

  const actions = [
    { label: 'On time', on: queue.status === 'ON_TIME', patch: () => practicePatch('ACCEPTING_BOOKINGS'), said: 'Patients see you are on time' },
    ...[15, 30].map((m) => ({
      label: `${m} min late`,
      on: queue.status === 'DELAYED' && queue.delayMinutes === m,
      patch: () => practicePatch('RUNNING_LATE', m),
      said: `Patients see a ${m} minute delay`,
    })),
    { label: 'Pause', on: queue.status === 'PAUSED', patch: pausePatch, said: 'Queue paused for patients' },
  ];

  return (
    <div className={`delay-widget is-${queue.status.toLowerCase()}`}>
      <div className="delay-head">
        <span className="delay-icon"><Clock size={18} aria-hidden="true" /></span>
        <div>
          <p className="delay-title" aria-live="polite">{queueHeadline(queue)}</p>
          <p className="delay-note">{sentAt}</p>
        </div>
      </div>
      <div className="delay-actions" role="group" aria-label="Broadcast to patients">
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            className={`delay-btn${a.on ? ' is-active' : ''}`}
            aria-pressed={a.on}
            onClick={() => { update(a.patch()); toast(a.said); }}
          >
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DelayWidget;
