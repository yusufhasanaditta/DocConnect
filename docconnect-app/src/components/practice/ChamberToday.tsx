import { CalendarClock, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCare } from '../../context/careContext';
import { chamberName } from '../../hooks/useChambers';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { closingOn, dhakaClock, dhakaDate, weekdayOf } from '../../lib/careSlots';

/** Today's chambers with the hours patients see. More time adds slots at once,
 *  so nobody has to be turned away by phone. */
const ChamberToday = () => {
  const { t, p, n, time } = useLang();
  const { view, act } = useCare();
  const now = useNow();
  const today = dhakaDate(now);
  const weekday = weekdayOf(today);
  const mine = view.chambers.filter((c) => c.doctorId === view.me.id);
  const list = mine.filter((c) => c.open && c.days.includes(weekday) && !c.leave.includes(today)).sort((a, b) => a.start.localeCompare(b.start));
  if (!mine.length) return <Link to="/app/chambers" className="c-card c-link-row"><Plus size={20} aria-hidden="true" /><span><strong>{t('Open a chamber', 'চেম্বার খুলুন')}</strong><small>{t('Set your days and hours, and patients can book', 'দিন ও সময় দিন, রোগীরা বুক করবেন')}</small></span></Link>;
  return (
    <section className="today-clinic" aria-label={t('Chambers today', 'আজকের চেম্বার')}>
      {list.length ? list.map((c) => {
        const end = closingOn(c, today);
        const extra = c.extra[today] ?? 0;
        const clock = dhakaClock(now);
        const state = clock < c.start ? t('Later today', 'আজ পরে') : clock < end ? t('Open now', 'এখন খোলা') : t('Closed for today', 'আজকের মতো শেষ');
        const booked = view.visits.filter((v) => v.chamberId === c.id && v.date === today && v.status !== 'cancelled').length;
        return (
          <article key={c.id}>
            <header><CalendarClock size={20} aria-hidden="true" /><span><small>{state}</small><strong>{p(chamberName(c))}</strong></span><b>{n(booked)}<small>{t('booked', 'বুকিং')}</small></b></header>
            <p>{time(c.start)} {t('to', 'থেকে')} {time(end)}{extra ? ` (${t(`${extra} min added`, `${n(extra)} মিনিট বাড়ানো`)})` : ''}</p>
            <div className="extend" role="group" aria-label={t('Stay longer today', 'আজ বেশি সময়')}>
              {[30, 60].map((m) => <button key={m} type="button" disabled={extra + m > 180} onClick={() => act({ type: 'chamber.extend', id: c.id, date: today, minutes: extra + m })}>+{n(m)} {t('min', 'মিনিট')}</button>)}
              {extra ? <button type="button" onClick={() => act({ type: 'chamber.extend', id: c.id, date: today, minutes: 0 })}>{t('Usual time', 'আগের সময়')}</button> : null}
              <Link to="/app/chambers">{t('Change hours', 'সময় বদলান')}</Link>
            </div>
          </article>
        );
      }) : <Link to="/app/chambers" className="c-card c-link-row"><CalendarClock size={20} aria-hidden="true" /><span><strong>{t('No chamber today', 'আজ চেম্বার নেই')}</strong><small>{t('See or change your chamber hours', 'চেম্বারের সময় দেখুন বা বদলান')}</small></span></Link>}
    </section>
  );
};

export default ChamberToday;
