import { useState } from 'react';
import { ChevronRight, MessageCircle, Stethoscope, UserRoundCheck, Users, Video } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { Chip, DoctorChip } from '../../components/care/CareBits';
import { useCare } from '../../context/careContext';
import { useCareWork } from '../../hooks/useCareWork';
import { chamberName } from '../../hooks/useChambers';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate } from '../../lib/careSlots';
import type { Visit } from '../../lib/careTypes';
import { personKey } from '../../lib/clinicView';

/** Only people assigned to this doctor: they booked, or a desk sent them.
 *  Calling the next serial moves every patient's tracker. */
const Patients = () => {
  const { view, act } = useCare();
  const { t, p, n, day, time, ago } = useLang();
  const navigate = useNavigate();
  const now = useNow();
  const [picked, setPicked] = useState('');
  const [tab, setTab] = useState<'queue' | 'all' | 'talk'>('queue');
  const { chamberId, date, queue, inside, waiting, later, mine } = useCareWork(picked);
  const chambers = view.chambers.filter((c) => c.doctorId === view.me.id && (c.open || mine.some((v) => v.chamberId === c.id && v.status === 'booked')));
  const last = [...new Map(view.messages.map((m) => [m.patientId, m])).values()].sort((a, b) => b.at - a.at);
  // Shown on the buttons, so a doctor with two chambers misses nobody.
  const today = dhakaDate(now);
  const waitingAt = (id: string) => mine.filter((v) => v.chamberId === id && v.status === 'booked' && v.date === today).length;
  const unanswered = last.filter((m) => m.from !== 'doctor').length;
  const count = (x: number) => (x ? ` ${n(x)}` : '');
  const people = [...mine.filter((v) => v.status !== 'cancelled').reduce((m, v) => { const old = m.get(personKey(v)); return !old || v.date > old.date ? m.set(personKey(v), v) : m; }, new Map<string, Visit>()).values()].sort((a, b) => b.date.localeCompare(a.date));

  const call = async () => {
    if (!date) return;
    const next = await act({ type: 'queue.next', date, chamberId });
    const now = next?.visits.find((v) => v.doctorId === next.me.id && v.status === 'serving');
    if (now) navigate(`/app/consult/${now.id}`);
  };
  const row = (v: Visit) => (
    <li key={v.id} className={v.status === 'serving' ? 'is-inside' : ''}>
      <b>{n(v.serial)}</b>
      <Link to={`/app/consult/${v.id}`} className="queue-talk"><span><strong>{v.patientName}</strong><small>{v.walkIn ? t('From the desk', 'ডেস্ক থেকে') : time(v.time)}{v.referral ? `, ${t('referral', 'রেফারেল')} ${v.referral}` : ''}</small></span></Link>
      {v.mode === 'video' ? <span className="c-chip c-chip--video"><Video size={13} aria-hidden="true" />{t('Video', 'ভিডিও')}</span> : v.arrived ? <Chip tone="now" label={t('Here', 'এসেছেন')} /> : null}
      <Link to={`/app/patients/${v.patientId}`} className="icon-btn" aria-label={t(`Message ${v.patientName}, serial ${v.serial}`, `${v.patientName}-কে বার্তা`)}><MessageCircle size={19} /></Link>
    </li>
  );

  return (
    <div className="screen">
      <TopBar title={t('My patients', 'আমার রোগী')} right={<DoctorChip status={view.presence[view.me.id]?.status ?? 'off'} />} />
      <div className="screen-pad work-page">
        <div className="seg" role="group" aria-label={t('Show', 'দেখান')}>
          <button type="button" aria-pressed={tab === 'queue'} onClick={() => setTab('queue')}>{t('Queue', 'লাইন')}</button>
          <button type="button" aria-pressed={tab === 'all'} onClick={() => setTab('all')}>{t('All patients', 'সব রোগী')}</button>
          <button type="button" aria-pressed={tab === 'talk'} onClick={() => setTab('talk')}>{t('Messages', 'বার্তা')}{count(unanswered)}</button>
        </div>
        {tab === 'queue' ? (
          <>
            {chambers.length > 1 ? <div className="pick-grid" role="group" aria-label={t('Chamber', 'চেম্বার')}>{chambers.map((c) => <button key={c.id} type="button" className="pick" aria-pressed={c.id === chamberId} onClick={() => setPicked(c.id)}>{p(chamberName(c))}{count(waitingAt(c.id))}</button>)}</div> : null}
            <section className="queue-card" aria-live="polite">
              <p>{date ? day(date) : t('No chamber booked', 'কোনো বুকিং নেই')}</p>
              <h2>{inside ? t(`Serial ${inside.serial} is with you`, `সিরিয়াল ${n(inside.serial)} আপনার কাছে`) : waiting.length ? t(`${waiting.length} waiting, none called yet`, `${n(waiting.length)} জন অপেক্ষায়, কাউকে ডাকা হয়নি`) : t('Your queue is empty', 'লাইনে কেউ নেই')}</h2>
              {inside ? <Link to={`/app/consult/${inside.id}`} className="c-btn c-btn--soft c-btn--block"><Stethoscope size={18} aria-hidden="true" /> {t('Open the consultation', 'কনসালটেশন খুলুন')}</Link> : null}
              <button type="button" className="c-btn c-btn--primary c-btn--block" disabled={!queue.length} onClick={call}>
                <UserRoundCheck size={19} aria-hidden="true" />
                {waiting.length ? t(`Call serial ${waiting[0].serial}`, `সিরিয়াল ${n(waiting[0].serial)} ডাকুন`) : t('Finish the last visit', 'শেষ ভিজিট সম্পন্ন করুন')}
              </button>
              <small>{t('Patients watch this queue live and set off when their turn is near.', 'রোগীরা লাইনটি সরাসরি দেখেন, পালা কাছে এলে রওনা দেন।')}</small>
            </section>
            {queue.length ? <ol className="queue-list">{queue.map(row)}</ol> : <EmptyState icon={<Users size={26} />} title={t('Nobody is booked', 'কেউ বুক করেননি')} note={t('New bookings appear here the moment a patient confirms or the desk gives a serial.', 'রোগী বুক করলে বা ডেস্ক সিরিয়াল দিলেই এখানে আসবে।')} />}
            {later ? <p className="c-hint">{t(`${later} more booked on later days.`, `পরের দিনগুলোতে আরও ${n(later)} জন।`)}</p> : null}
          </>
        ) : null}
        {tab === 'all' ? (
          <>
            <SectionHeader title={t(`${people.length} people`, `${n(people.length)} জন`)} />
            <ul className="queue-list">{people.map((v) => <li key={v.id}><Link to={`/app/consult/${v.id}`} className="queue-talk"><span><strong>{v.patientName}</strong><small>{t('Last visit', 'শেষ ভিজিট')} {day(v.date)}</small></span><ChevronRight size={18} aria-hidden="true" /></Link></li>)}</ul>
            <p className="c-hint">{t('You see only people who booked you or were sent by a desk.', 'শুধু যাঁরা আপনাকে বুক করেছেন বা ডেস্ক পাঠিয়েছে, তাঁদেরই দেখবেন।')}</p>
          </>
        ) : null}
        {tab === 'talk' ? (last.length ? (
          <ul className="queue-list">
            {last.map((m) => (
              <li key={m.patientId}>
                <Link to={`/app/patients/${m.patientId}`} className="queue-talk"><span><strong>{m.patientName}</strong><small>{m.from === 'doctor' ? t('You: ', 'আপনি: ') : ''}{m.text}</small></span><time>{ago(m.at, Math.max(now, m.at))}</time></Link>
              </li>
            ))}
          </ul>
        ) : <p className="c-hint">{t('When a patient writes to you, the message lands here.', 'রোগী লিখলে বার্তা এখানে আসবে।')}</p>) : null}
      </div>
    </div>
  );
};

export default Patients;
