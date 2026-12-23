import { useState } from 'react';
import { CalendarPlus, Car, Check, MessageCircle, ScrollText, Star, Video } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Bmdc, Chip, DoctorPhoto } from '../../components/care/CareBits';
import VisitMap from '../../components/care/VisitMap';
import CareTop from '../../components/care/CareTop';
import ReviewSheet from '../../components/care/ReviewSheet';
import Sheet from '../../components/doctor/Sheet';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { chamberName } from '../../hooks/useChambers';
import { useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { queueKey, slotTime } from '../../lib/careSlots';
import { VISIT_STATUS, trackVisit } from '../../lib/careStatus';
import { downloadVisit } from '../../lib/visitCalendar';
import NotFound from '../NotFound';

const DAY_MS = 86_400_000;

/** One booked visit, followed the way a ride app follows a car. */
const CareVisit = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { t, p, n, day, time, money } = useLang();
  const { view, act } = useCare();
  const here = useHere();
  const now = useNow();
  const [cancelling, setCancelling] = useState(false);
  const [rating, setRating] = useState(false);

  const visit = view.visits.find((v) => v.id === id);
  const doctor = careDoctor(visit?.doctorId);
  const chamber = view.chambers.find((c) => c.id === visit?.chamberId);
  if (!visit || !doctor) return <NotFound home="/care/visits" />;

  const presence = view.presence[doctor.id];
  const track = trackVisit(visit, chamber ?? doctor, presence, view.queues[queueKey(visit)] ?? [], here, now);
  const at = (ms: number) => time(new Date(ms).toLocaleTimeString('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit' }));
  const isBooked = visit.status === 'booked';
  const isTurn = visit.status === 'serving';
  const isVideo = visit.mode === 'video';
  const isSoon = slotTime(visit.date, visit.time) - now < DAY_MS;
  const placeName = p(chamber ? chamberName(chamber) : doctor.chamber);
  const rx = view.rxs.find((r) => r.visitId === visit.id);
  const canRate = visit.status === 'done' && !view.reviews.some((r) => r.visitId === visit.id);

  const headline = isTurn ? t('It is your turn', 'এখন আপনার পালা')
    : visit.status === 'done' ? t('Visit finished', 'ভিজিট শেষ')
      : visit.status === 'cancelled' ? t('Visit cancelled', 'ভিজিট বাতিল হয়েছে')
        : track.running ? t(`${track.ahead} ahead of you`, `আপনার আগে ${n(track.ahead)} জন`)
          : `${day(visit.date)}, ${time(visit.time)}`;

  const steps = [
    { label: t('Booked', 'বুক হয়েছে'), done: true },
    { label: isVideo ? t('Doctor is online', 'ডাক্তার অনলাইনে') : t('Chamber open', 'চেম্বার খোলা'), done: track.running || isTurn || visit.status === 'done' },
    { label: t('Your turn', 'আপনার পালা'), done: isTurn || visit.status === 'done' },
    { label: t('Seen', 'দেখা হয়েছে'), done: visit.status === 'done' },
  ];

  return (
    <div className="screen care-screen">
      <CareTop title={t('Your visit', 'আপনার ভিজিট')} right={<Chip tone={VISIT_STATUS[visit.status].tone} label={p(VISIT_STATUS[visit.status].label)} />} />
      <div className="care-pad visit-grid">
        <div>
          {params.get('new') && isBooked ? <p className="booked-note" role="status"><span><Check size={18} aria-hidden="true" /></span> {t('Booked. Your serial is saved.', 'বুক হয়েছে। আপনার সিরিয়াল রাখা হলো।')}</p> : null}
          <section className={`track-card${isTurn ? ' is-turn' : ''}`}>
            <div className="track-serial"><small>{t('Your serial', 'আপনার সিরিয়াল')}</small><b>{n(visit.serial)}</b></div>
            <div className="track-main" aria-live="polite">
              <h2>{headline}</h2>
              {isBooked && track.running ? <p>{t(`Now seeing serial ${presence.serving}. Expect to go in around ${at(track.expected)}`, `এখন সিরিয়াল ${n(presence.serving)} চলছে। আনুমানিক ${at(track.expected)}-এ আপনার পালা`)}</p> : null}
              {isBooked && !track.running ? <p>{t('The queue goes live when the doctor starts.', 'ডাক্তার বসলে লাইভ লাইন দেখা যাবে।')}</p> : null}
              {isTurn ? <p>{isVideo ? t('The doctor is waiting for you online.', 'ডাক্তার অনলাইনে অপেক্ষা করছেন।') : t('Please go in now.', 'এখন ভেতরে যান।')}</p> : null}
            </div>
            <ol className="track-steps">
              {steps.map((s) => <li key={s.label} className={s.done ? 'is-done' : ''}><i aria-hidden="true">{s.done ? <Check size={12} strokeWidth={3} /> : null}</i>{s.label}<span className="sr-only">{s.done ? t('done', 'সম্পন্ন') : t('not yet', 'এখনো নয়')}</span></li>)}
            </ol>
            {isBooked && !isVideo && isSoon ? (
              <p className="leave-by"><Car size={20} aria-hidden="true" /><span><strong>{track.leaveAt > now ? t(`Leave by ${at(track.leaveAt)}`, `${at(track.leaveAt)}-এর মধ্যে বের হোন`) : t('Leave now', 'এখনই বের হোন')}</strong>{t(`About ${track.travel} min on the road, plus 10 to spare`, `রাস্তায় প্রায় ${n(track.travel)} মিনিট, সঙ্গে ১০ মিনিট হাতে`)}</span></p>
            ) : null}
          </section>

          {isVideo && (isBooked || isTurn) ? <Link to={`/care/call/${visit.id}`} className="c-btn c-btn--primary c-btn--block"><Video size={18} aria-hidden="true" /> {t('Open the video room', 'ভিডিও রুম খুলুন')}</Link> : null}
          {rx ? <Link to={`/care/rx/${rx.id}`} className="c-btn c-btn--primary c-btn--block"><ScrollText size={18} aria-hidden="true" /> {t('Open the prescription', 'প্রেসক্রিপশন খুলুন')}</Link> : null}
          {canRate ? <button type="button" className={`c-btn c-btn--block ${rx ? 'c-btn--soft' : 'c-btn--primary'}`} onClick={() => setRating(true)}><Star size={18} aria-hidden="true" /> {t('Rate this visit', 'এই ভিজিটের রেটিং দিন')}</button> : null}

          <section className="c-card visit-info">
            <Link to={`/care/doctor/${doctor.id}`} className="visit-doc"><DoctorPhoto doctor={doctor} size={48} /><span><strong>{p(doctor.name)} <Bmdc size={15} /></strong><small>{p(doctor.title)}</small></span></Link>
            <dl>
              <div><dt>{t('When', 'কখন')}</dt><dd>{day(visit.date)}{visit.walkIn ? null : <>, {time(visit.time)}</>}</dd></div>
              <div><dt>{t('For', 'কার জন্য')}</dt><dd>{visit.patientName}</dd></div>
              <div><dt>{t('Where', 'কোথায়')}</dt><dd>{isVideo ? t('Video visit', 'ভিডিও ভিজিট') : placeName}</dd></div>
              <div><dt>{t('Fee', 'ফি')}</dt><dd>{money(visit.fee)}</dd></div>
              {visit.referral ? <div><dt>{t('Referral', 'রেফারেল')}</dt><dd>{visit.referral}</dd></div> : null}
            </dl>
          </section>
          <div className="visit-actions">
            {isBooked ? <button type="button" className="c-btn c-btn--soft" onClick={() => downloadVisit(visit, doctor, chamber?.name)}><CalendarPlus size={17} aria-hidden="true" /> {t('Add to calendar', 'ক্যালেন্ডারে রাখুন')}</button> : null}
            <Link to={`/care/chat/${doctor.id}`} className="c-btn c-btn--soft"><MessageCircle size={17} aria-hidden="true" /> {t('Message', 'বার্তা')}</Link>
            {isBooked ? <button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => setCancelling(true)}>{t('Cancel visit', 'ভিজিট বাতিল')}</button>
              : isTurn ? null : <Link to={`/care/book/${doctor.id}`} className="c-btn c-btn--soft">{t('Book again', 'আবার বুক করুন')}</Link>}
          </div>
        </div>
        {isVideo ? null : (
          <aside className="visit-map">
            <VisitMap doctor={doctor} lat={(chamber ?? doctor).lat} lng={(chamber ?? doctor).lng} />
          </aside>
        )}
      </div>
      {rating && <ReviewSheet visitId={visit.id} onClose={() => setRating(false)} />}
      {cancelling && (
        <Sheet
          title={t('Cancel this visit?', 'ভিজিট বাতিল করবেন?')} onClose={() => setCancelling(false)}
          footer={
            <div className="two-col">
              <button type="button" className="c-btn c-btn--soft" onClick={() => setCancelling(false)}>{t('Keep it', 'রাখুন')}</button>
              <button type="button" className="c-btn c-btn--danger" onClick={() => { setCancelling(false); act({ type: 'visit.cancel', id: visit.id }); }}>{t('Cancel visit', 'বাতিল করুন')}</button>
            </div>
          }
        >
          <p className="c-body">{t('Your time goes to someone else straight away. It costs nothing.', 'আপনার সময়টি সঙ্গে সঙ্গে অন্য কেউ পাবেন। এতে কোনো খরচ নেই।')}</p>
        </Sheet>
      )}
    </div>
  );
};

export default CareVisit;
