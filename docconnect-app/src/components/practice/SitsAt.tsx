import { useLang } from '../../hooks/usePrefs';
import { useNow } from '../../hooks/useNow';
import { chamberName, useChambers } from '../../hooks/useChambers';
import { AREAS } from '../../data/careData';
import { dhakaDate, weekdayOf } from '../../lib/careSlots';

/** Where a doctor sits: each place with its room, days and hours. */
const SitsAt = ({ doctorId }: { doctorId: string }) => {
  const { t, p, n, time, dateOf } = useLang();
  const today = dhakaDate(useNow());
  const chambers = useChambers(doctorId);
  if (!chambers.length) return null;
  return (
    <section className="c-form" aria-label={t('Where they sit', 'কোথায় বসেন')}>
      <h2 className="c-h2">{t('Chambers and hours', 'চেম্বার ও সময়')}</h2>
      <ul className="ops-list sits-at">
        {chambers.map((c) => (
          <li key={c.id}>
            <div className="grow">
              <strong>{p(chamberName(c))}</strong>
              <small>{p(AREAS[c.area].name)}{c.room ? `, ${n(c.room)}` : ''}</small>
              <small>{c.days.map((d) => dateOf(`2027-01-0${3 + d}`, { weekday: 'short' })).join(', ')}, {time(c.start)} {t('to', 'থেকে')} {time(c.end)}</small>
            </div>
            {c.leave.includes(today) ? <span className="c-sub">{t('On leave today', 'আজ ছুটি')}</span> : c.days.includes(weekdayOf(today)) ? <span className="c-sub">{t('Sits today', 'আজ বসবেন')}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SitsAt;
