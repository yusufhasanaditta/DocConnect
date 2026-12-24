import { chamberName } from '../../hooks/useChambers';
import { useLang } from '../../hooks/usePrefs';
import type { Chamber } from '../../lib/clinicTypes';

/** 3 Jan 2027 was a Sunday. */
const WEEK = Array.from({ length: 7 }, (_, i) => `2027-01-0${3 + i}`);

/** The week as patients can book it: each day, where, and from when to when.
 *  The same week repeats until something here is changed. */
const WeekPlan = ({ chambers, onPick }: { chambers: Chamber[]; onPick: (c: Chamber) => void }) => {
  const { t, p, time, dateOf } = useLang();
  return (
    <section className="c-card">
      <h2 className="c-h2">{t('My week', 'আমার সপ্তাহ')}</h2>
      <p className="c-sub">{t('This repeats every week. A day off changes one date only.', 'প্রতি সপ্তাহে এভাবেই চলবে। ছুটি দিলে শুধু ওই তারিখ বদলাবে।')}</p>
      <ol className="week-plan">
        {WEEK.map((key, day) => {
          const list = chambers.filter((c) => c.days.includes(day)).sort((a, b) => a.start.localeCompare(b.start));
          return (
            <li key={key} className={list.length ? '' : 'is-free'}>
              <strong>{dateOf(key, { weekday: 'short' })}</strong>
              <div>{list.length ? list.map((c) => (
                <button key={c.id} type="button" className={c.open ? '' : 'is-shut'} onClick={() => onPick(c)}>
                  <b>{time(c.start)} - {time(c.end)}</b><span>{p(chamberName(c))}{c.room ? `, ${c.room}` : ''}</span>
                  {c.breaks?.map((b) => <small key={b.start}>{t('Break', 'বিরতি')} {time(b.start)} - {time(b.end)}</small>)}
                  {c.open ? null : <small>{t('Not taking bookings', 'বুকিং বন্ধ')}</small>}
                </button>
              )) : <span className="c-sub">{t('Nothing', 'কিছু নেই')}</span>}</div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default WeekPlan;
