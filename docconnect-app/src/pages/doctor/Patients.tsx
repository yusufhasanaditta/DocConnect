import { useState } from 'react';
import { ChevronRight, Search, Stethoscope, UserRoundCheck, Users, Video } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { Chip, DoctorChip } from '../../components/care/CareBits';
import ChamberToday from '../../components/practice/ChamberToday';
import { useCare } from '../../context/careContext';
import { useCareWork } from '../../hooks/useCareWork';
import { chamberName } from '../../hooks/useChambers';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate } from '../../lib/careSlots';
import type { Visit } from '../../lib/careTypes';
import { personKey, uidOf } from '../../lib/person';

/** Only people assigned to this doctor: they booked, or a desk sent them.
 *  Calling the next serial moves every patient's tracker. */
const Patients = () => {
  const { view, act } = useCare();
  const { t, p, n, day, time } = useLang();
  const navigate = useNavigate();
  const now = useNow();
  const [picked, setPicked] = useState('');
  const [tab, setTab] = useState<'queue' | 'past'>('queue');
  const [query, setQuery] = useState('');
  const { chamberId, date, queue, inside, waiting, later, mine } = useCareWork(picked);
  const chambers = view.chambers.filter((c) => c.doctorId === view.me.id && (c.open || mine.some((v) => v.chamberId === c.id && v.status === 'booked')));
  const today = dhakaDate(now);
  // Shown on the buttons, so a doctor with two chambers misses nobody.
  const waitingAt = (id: string) => mine.filter((v) => v.chamberId === id && v.status === 'booked' && v.date === today).length;
  const seen = date ? mine.filter((v) => v.chamberId === chamberId && v.date === date && v.status === 'done').sort((a, b) => a.serial - b.serial) : [];
  const people = [...mine.filter((v) => v.status !== 'cancelled').reduce((m, v) => { const old = m.get(personKey(v)); return !old || v.date > old.date ? m.set(personKey(v), v) : m; }, new Map<string, Visit>()).values()].sort((a, b) => b.date.localeCompare(a.date));
  const phoneOf = (v: Visit) => view.files.find((f) => f.patientId === v.patientId)?.phone ?? '';
  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const isMatch = (v: Visit) => v.patientName.toLowerCase().includes(q) || uidOf(v.patientId).toLowerCase().includes(q)
    || (digits.length > 3 && phoneOf(v).includes(digits)) || (/^\d{1,3}$/.test(q) && mine.some((x) => personKey(x) === personKey(v) && x.serial === Number(q)));
  const found = q ? people.filter(isMatch) : people;

  const call = async () => {
    if (!date) return;
    const next = await act({ type: 'queue.next', date, chamberId });
    const serving = next?.visits.find((v) => v.doctorId === next.me.id && v.status === 'serving');
    if (serving) navigate(`/app/consult/${serving.id}`);
  };
  const status = (v: Visit) => {
    if (v.status === 'serving') return <Chip tone="now" label={t('With you', 'আপনার কাছে')} />;
    if (v.status === 'done') return <Chip tone="off" label={t('Seen', 'দেখা হয়েছে')} />;
    if (v.mode === 'video') return <span className="c-chip c-chip--video"><Video size={13} aria-hidden="true" />{t('Video', 'ভিডিও')}</span>;
    return v.arrived ? <Chip tone="now" label={t('Here', 'এসেছেন')} /> : <Chip tone="busy" label={t('On the way', 'আসছেন')} />;
  };
  const row = (v: Visit) => (
    <li key={v.id} className={`q-row q-row--${v.status}`}>
      <b>{n(v.serial)}</b>
      <Link to={`/app/patients/${encodeURIComponent(personKey(v))}`}><strong>{v.patientName}</strong><small>{v.walkIn ? t('From the desk', 'ডেস্ক থেকে') : time(v.time)}, {uidOf(v.patientId)}{v.referral ? `, ${t('referral', 'রেফারেল')} ${v.referral}` : ''}</small></Link>
      {status(v)}
      <Link to={`/app/consult/${v.id}`} className="c-btn c-btn--soft c-btn--icon" aria-label={t(`Open the visit of ${v.patientName}`, `${v.patientName}-এর ভিজিট খুলুন`)}><Stethoscope size={18} /></Link>
    </li>
  );

  return (
    <div className="screen screen--wide">
      <TopBar title={t('My patients', 'আমার রোগী')} right={<DoctorChip status={view.presence[view.me.id]?.status ?? 'off'} />} />
      <div className="screen-pad work-page queue-page">
        <div className="care-searchbar"><Search size={20} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Name, phone, serial or ID', 'নাম, ফোন, সিরিয়াল বা আইডি')} aria-label={t('Find a patient by name, phone, serial or ID', 'নাম, ফোন, সিরিয়াল বা আইডি দিয়ে রোগী খুঁজুন')} /></div>
        {q ? null : <div className="seg" role="group" aria-label={t('Show', 'দেখান')}>
          <button type="button" aria-pressed={tab === 'queue'} onClick={() => setTab('queue')}>{t('Queue', 'লাইন')}</button>
          <button type="button" aria-pressed={tab === 'past'} onClick={() => setTab('past')}>{t('Previous patients', 'আগের রোগী')} {n(people.length)}</button>
        </div>}
        {!q && tab === 'queue' ? (
          <div className="queue-cols">
            <div className="queue-now">
              {chambers.length > 1 ? <div className="pick-grid" role="group" aria-label={t('Chamber', 'চেম্বার')}>{chambers.map((c) => <button key={c.id} type="button" className="pick" aria-pressed={c.id === chamberId} onClick={() => setPicked(c.id)}>{p(chamberName(c))} {waitingAt(c.id) ? n(waitingAt(c.id)) : ''}</button>)}</div> : null}
              <section className="serve-card" aria-live="polite">
                <p>{date ? day(date) : t('No chamber booked', 'কোনো বুকিং নেই')}</p>
                {inside ? <><b>{n(inside.serial)}</b><h2>{inside.patientName}</h2></> : <h2>{waiting.length ? t(`${waiting.length} waiting, none called yet`, `${n(waiting.length)} জন অপেক্ষায়, কাউকে ডাকা হয়নি`) : t('Your queue is empty', 'লাইনে কেউ নেই')}</h2>}
                <dl><div><dt>{t('Waiting', 'অপেক্ষায়')}</dt><dd>{n(waiting.length)}</dd></div><div><dt>{t('Here', 'এসেছেন')}</dt><dd>{n(waiting.filter((v) => v.arrived).length)}</dd></div><div><dt>{t('Seen', 'দেখা হয়েছে')}</dt><dd>{n(seen.length)}</dd></div></dl>
                {inside ? <Link to={`/app/consult/${inside.id}`} className="c-btn c-btn--white c-btn--block"><Stethoscope size={18} aria-hidden="true" /> {t('Open the consultation', 'কনসালটেশন খুলুন')}</Link> : null}
                <button type="button" className={`c-btn c-btn--block ${inside ? 'c-btn--ghost' : 'c-btn--white'}`} disabled={!queue.length} onClick={call}>
                  <UserRoundCheck size={19} aria-hidden="true" />
                  {waiting.length ? t(`Call ${waiting[0].serial}, ${waiting[0].patientName}`, `ডাকুন ${n(waiting[0].serial)}, ${waiting[0].patientName}`) : t('Finish the last visit', 'শেষ ভিজিট সম্পন্ন করুন')}
                </button>
              </section>
              <ChamberToday />
            </div>
            <div>
              {queue.length ? <ol className="q-list">{queue.map(row)}</ol> : <EmptyState icon={<Users size={26} />} title={t('Nobody is booked', 'কেউ বুক করেননি')} note={t('New bookings appear here the moment a patient confirms or the desk gives a serial.', 'রোগী বুক করলে বা ডেস্ক সিরিয়াল দিলেই এখানে আসবে।')} />}
              {later ? <p className="c-hint">{t(`${later} more booked on later days.`, `পরের দিনগুলোতে আরও ${n(later)} জন।`)}</p> : null}
              {seen.length ? <><h2 className="c-h2">{t('Seen today', 'আজ দেখা হয়েছে')}</h2><ol className="q-list">{seen.map(row)}</ol></> : null}
            </div>
          </div>
        ) : (
          <>
            {found.length ? <ul className="queue-list">{found.map((v) => <li key={v.id}><Link to={`/app/patients/${encodeURIComponent(personKey(v))}`} className="queue-talk"><span><strong>{v.patientName}</strong><small>{uidOf(v.patientId)}{phoneOf(v) ? `, ${n(phoneOf(v))}` : ''}</small><small>{t('Last visit', 'শেষ ভিজিট')} {day(v.date)}, {t('serial', 'সিরিয়াল')} {n(v.serial)}</small></span><ChevronRight size={18} aria-hidden="true" /></Link></li>)}</ul>
              : <EmptyState icon={<Search size={26} />} title={t('No patient matches', 'কোনো রোগী মেলেনি')} note={t('Only people who booked you or were sent by a desk can be found.', 'শুধু যাঁরা আপনাকে বুক করেছেন বা ডেস্ক পাঠিয়েছে, তাঁদের পাওয়া যাবে।')} />}
          </>
        )}
      </div>
    </div>
  );
};

export default Patients;
