import { MessageCircle, UserRoundCheck, Users, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { DoctorChip } from '../../components/care/CareBits';
import { useCare } from '../../context/careContext';
import { useCareWork } from '../../hooks/useCareWork';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import type { Visit } from '../../lib/careTypes';

/** The chamber queue. Calling the next serial moves every patient's tracker. */
const Patients = () => {
  const { view, act } = useCare();
  const { day, time, ago } = useLang();
  const now = useNow();
  const { date, queue, inside, waiting, later } = useCareWork();
  const last = [...new Map(view.messages.map((m) => [m.patientId, m])).values()].sort((a, b) => b.at - a.at);

  const row = (v: Visit) => (
    <li key={v.id} className={v.status === 'serving' ? 'is-inside' : ''}>
      <b>{v.serial}</b>
      <span><strong>{v.patientName}</strong><small>{time(v.time)}{v.referral ? `, referral ${v.referral}` : ''}</small></span>
      {v.mode === 'video' ? <span className="c-chip c-chip--video"><Video size={13} aria-hidden="true" />Video</span> : null}
      <Link to={`/app/patients/${v.patientId}`} className="icon-btn" aria-label={`Message ${v.patientName}, serial ${v.serial}`}><MessageCircle size={19} /></Link>
    </li>
  );

  return (
    <div className="screen">
      <TopBar title="Patients" right={<DoctorChip status={view.presence[view.me.id]?.status ?? 'off'} />} />
      <div className="screen-pad work-page">
        <section className="queue-card" aria-live="polite">
          <p>{date ? day(date) : 'No chamber booked'}</p>
          <h2>{inside ? `Serial ${inside.serial} is with you` : waiting.length ? `${waiting.length} waiting, none called yet` : 'Your queue is empty'}</h2>
          <button type="button" className="c-btn c-btn--primary c-btn--block" disabled={!queue.length} onClick={() => date && act({ type: 'queue.next', date })}>
            <UserRoundCheck size={19} aria-hidden="true" />
            {waiting.length ? `Call serial ${waiting[0].serial}` : 'Finish the last visit'}
          </button>
          <small>Patients watch this queue live and set off when their turn is near.</small>
        </section>

        <SectionHeader title="In the queue" />
        {queue.length ? <ol className="queue-list">{queue.map(row)}</ol> : <EmptyState icon={<Users size={26} />} title="Nobody is booked" note="New bookings appear here the moment a patient confirms." />}
        {later ? <p className="c-hint">{later} more booked on later days.</p> : null}

        <SectionHeader title="Patient messages" />
        {last.length ? (
          <ul className="queue-list">
            {last.map((m) => (
              <li key={m.patientId}>
                <Link to={`/app/patients/${m.patientId}`} className="queue-talk"><span><strong>{m.patientName}</strong><small>{m.from === 'doctor' ? 'You: ' : ''}{m.text}</small></span><time>{ago(m.at, Math.max(now, m.at))}</time></Link>
              </li>
            ))}
          </ul>
        ) : <p className="c-hint">When a patient writes to you, the message lands here.</p>}
      </div>
    </div>
  );
};

export default Patients;
