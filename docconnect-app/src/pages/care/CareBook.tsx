import { useMemo, useState } from 'react';
import { MapPin, Video, type LucideIcon } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Bmdc, DoctorChip, DoctorPhoto } from '../../components/care/CareBits';
import CareTop from '../../components/care/CareTop';
import { CARE_DOCTORS, SPECIALTIES, careDoctor } from '../../data/careData';
import { useCare, useTaken } from '../../context/careContext';
import { chamberName, useChambers } from '../../hooks/useChambers';
import { useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { BOOKING_DAYS, dhakaDate, freeSlots, nextFree, plusDays } from '../../lib/careSlots';
import type { VisitMode } from '../../lib/careTypes';
import type { VisitReason } from '../../lib/clinicTypes';
import { feeFor } from '../../lib/lineRules';
import { kmLabel, roadKm } from '../../lib/geo';
import NotFound from '../NotFound';

/** Pick how, pick when, confirm: the three taps of booking a ride. */
const CareBook = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { t, p, n, money, day, time, dateOf } = useLang();
  const { view, act, signedIn } = useCare();
  const here = useHere();
  const now = useNow();
  const taken = useTaken();
  const doctor = careDoctor(id);
  const [mode, setMode] = useState<VisitMode>(params.get('mode') === 'video' && doctor?.videoFee ? 'video' : 'chamber');
  const chambers = useChambers(doctor?.id);
  const [chamberId, setChamber] = useState(params.get('at') ?? '');
  const [personId, setPerson] = useState('');
  const chamber = (mode === 'chamber' && chambers.find((c) => c.id === chamberId)) || chambers[0];
  const [pickedDate, setDate] = useState('');
  const [pickedTime, setTime] = useState('');
  const [reason, setReason] = useState<VisitReason>('new');
  const [busy, setBusy] = useState(false);

  const days = useMemo(() => (chamber ? Array.from({ length: BOOKING_DAYS }, (_, i) => {
    const date = plusDays(dhakaDate(now), i);
    return { date, slots: freeSlots(chamber, date, taken, now) };
  }) : []), [chamber, taken, now]);
  if (!doctor) return <NotFound home="/care" />;

  const soonest = chamber && nextFree(chamber, taken, now);
  const date = pickedDate || soonest?.date || '';
  const slots = days.find((d) => d.date === date)?.slots ?? [];
  // A time someone else takes while this screen is open stops being chosen.
  const chosen = slots.includes(pickedTime) ? pickedTime : pickedDate || pickedTime ? '' : soonest?.time ?? '';
  // Coming back or showing reports is only offered to someone this doctor has seen.
  const knows = view.visits.some((v) => v.doctorId === doctor.id && v.status === 'done' && v.patientId === view.me.id);
  const fee = mode === 'video' ? doctor.videoFee! : chamber ? feeFor(chamber, reason) : doctor.fee;
  const referral = view.referrals.find((r) => r.toId === doctor.id && ['sent', 'accepted'].includes(r.steps.at(-1)!.step))?.code;
  const family = view.persons.filter((x) => x.ownerId === view.me.id && x.relation !== 'self');
  const onLeave = view.presence[doctor.id].status === 'leave';

  const confirm = async () => {
    if (!signedIn) { navigate('/care/me'); return; }
    setBusy(true);
    const next = await act({ type: 'visit.book', doctorId: doctor.id, date, time: chosen, mode, referral, chamberId: chamber?.id, personId, reason });
    setBusy(false);
    const visit = next?.visits.find((v) => v.doctorId === doctor.id && v.date === date && v.time === chosen && v.status === 'booked');
    if (visit) navigate(`/care/visits/${visit.id}?new=1`, { replace: true });
  };

  const parts = [
    { label: t('Morning', 'সকাল'), list: slots.filter((s) => s < '12:00') },
    { label: t('Afternoon', 'দুপুর ও বিকেল'), list: slots.filter((s) => s >= '12:00' && s < '18:00') },
    { label: t('Evening', 'সন্ধ্যা'), list: slots.filter((s) => s >= '18:00') },
  ].filter((x) => x.list.length);

  const pick = (nextMode: VisitMode, id: string) => { setMode(nextMode); setChamber(id); setDate(''); setTime(''); };
  const option = (value: VisitMode, id: string, Icon: LucideIcon, title: string, note: string, price: number) => (
    <label key={`${value}${id}`} className={`ride${mode === value && (value === 'video' || chamber?.id === id) ? ' is-on' : ''}`}>
      <input type="radio" name="mode" className="sr-only" checked={mode === value && (value === 'video' || chamber?.id === id)} onChange={() => pick(value, id)} />
      <span className="ride-icon"><Icon size={24} aria-hidden="true" /></span>
      <span className="ride-text"><strong>{title}</strong><small>{note}</small></span>
      <b>{money(price)}</b>
    </label>
  );

  if (onLeave) {
    const others = CARE_DOCTORS.filter((d) => d.specialty === doctor.specialty && d.id !== doctor.id && view.presence[d.id].status !== 'leave');
    return (
      <div className="screen care-screen">
        <CareTop title={t('Book a visit', 'ভিজিট বুক করুন')} />
        <div className="c-empty">
          <h2>{p(doctor.name)} {t('is on leave', 'ছুটিতে আছেন')}</h2>
          <p>{others.length ? t('These doctors treat the same things.', 'এই ডাক্তাররাও একই সমস্যা দেখেন।') : t('Try another specialty or check back later.', 'অন্য বিভাগ দেখুন বা পরে আবার দেখুন।')}</p>
          {others.map((d) => <Link key={d.id} className="c-btn c-btn--soft" to={`/care/book/${d.id}`}>{p(d.name)}</Link>)}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="screen care-screen">
        <CareTop title={t('Book a visit', 'ভিজিট বুক করুন')} />
        <div className="care-pad book-page">
          <section className="book-doc">
            <DoctorPhoto doctor={doctor} size={56} />
            <div><h2>{p(doctor.name)} <Bmdc size={16} /></h2><p>{p(SPECIALTIES[doctor.specialty])}</p></div>
            <DoctorChip status={view.presence[doctor.id].status} />
          </section>

          <fieldset className="rides">
            <legend className="c-h2">{t('Where', 'কোথায়')}</legend>
            {chambers.map((c) => option('chamber', c.id, MapPin, p(chamberName(c)), `${n(kmLabel(roadKm(here, c)))} ${t('km', 'কিমি')}, ${time(c.start)} ${t('to', 'থেকে')} ${time(c.end)}${c.room ? `, ${n(c.room)}` : ''}`, c.fee))}
            {doctor.videoFee ? option('video', '', Video, t('By video', 'ভিডিওতে'), t('From home, no travel', 'বাসা থেকে, যাতায়াত ছাড়া'), doctor.videoFee) : null}
          </fieldset>

          {knows ? (
            <fieldset className="rides">
              <legend className="c-h2">{t('What for?', 'কেন যাবেন?')}</legend>
              <div className="pick-grid">
                {([['new', t('A new problem', 'নতুন সমস্যা')], ['follow', t('Follow-up', 'ফলো-আপ')], ['report', t('Show a report', 'রিপোর্ট দেখানো')]] as const).map(([id, label]) => <label key={id} className="pick"><input type="radio" name="reason" className="sr-only" checked={reason === id} onChange={() => setReason(id)} />{label}{mode === 'chamber' && chamber ? <small>{money(feeFor(chamber, id))}</small> : null}</label>)}
              </div>
            </fieldset>
          ) : null}

          {family.length ? (
            <fieldset className="rides">
              <legend className="c-h2">{t('Who is it for?', 'কার জন্য?')}</legend>
              <div className="pick-grid">
                {[{ id: '', name: t('Me', 'আমি') }, ...family].map((x) => <label key={x.id} className="pick"><input type="radio" name="person" className="sr-only" checked={personId === x.id} onChange={() => setPerson(x.id)} />{x.name}</label>)}
              </div>
            </fieldset>
          ) : null}

          <section>
            <h2 className="c-h2">{t('When', 'কখন')}</h2>
            <div className="c-scroller date-strip">
              {days.map((d) => (
                <button key={d.date} type="button" disabled={!d.slots.length} className={date === d.date ? 'is-on' : ''} aria-pressed={date === d.date} onClick={() => { setDate(d.date); setTime(''); }}>
                  <span>{dateOf(d.date, { weekday: 'short' })}</span><b>{dateOf(d.date, { day: 'numeric' })}</b>
                  <small>{d.slots.length ? t(`${d.slots.length} free`, `${n(d.slots.length)} খালি`) : t('None', 'নেই')}</small>
                </button>
              ))}
            </div>
            {parts.map(({ label, list }) => (
              <div key={label} className="slot-part">
                <h3>{label}</h3>
                <div className="slots">
                  {list.map((s) => <button key={s} type="button" className={chosen === s ? 'is-on' : ''} aria-pressed={chosen === s} onClick={() => { setDate(date); setTime(s); }}>{time(s)}</button>)}
                </div>
              </div>
            ))}
            {slots.length ? null : <p className="c-sub">{t('No free time in the next two weeks.', 'আগামী দুই সপ্তাহে কোনো সময় খালি নেই।')}</p>}
          </section>
          {referral ? <p className="queue-now">{t('Your referral is attached', 'আপনার রেফারেল যুক্ত আছে')}: {referral}</p> : null}
          <p className="c-hint">{t('Pay the doctor at the visit. Cancel free any time before you are called.', 'ভিজিটের সময় ডাক্তারকে ফি দেবেন। ডাকার আগে যেকোনো সময় বিনা খরচে বাতিল করতে পারবেন।')}</p>
        </div>
      </div>
      <div className="care-bar">
        <div className="care-bar-info"><strong>{money(fee)}</strong><span>{chosen ? `${day(date)}, ${time(chosen)}` : t('Pick a time', 'সময় বেছে নিন')}</span></div>
        <button type="button" className="c-btn c-btn--primary" disabled={!chosen || busy} onClick={confirm}>
          {busy ? t('Booking', 'বুক হচ্ছে') : signedIn ? t('Confirm visit', 'ভিজিট নিশ্চিত করুন') : t('Sign in to book', 'বুক করতে সাইন ইন করুন')}
        </button>
      </div>
    </>
  );
};

export default CareBook;
