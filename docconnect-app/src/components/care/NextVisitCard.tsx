import { ChevronRight, Clock3, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';

/** The nearest booked visit, kept in sight like a ride in progress. */
const NextVisitCard = () => {
  const { view } = useCare();
  const { t, p, n, day, time } = useLang();
  const visit = view.visits.filter((v) => v.status === 'booked' || v.status === 'serving').sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];
  const doctor = careDoctor(visit?.doctorId);
  if (!visit || !doctor) return null;
  const isTurn = visit.status === 'serving';
  return (
    <Link to={`/care/visits/${visit.id}`} className={`next-visit${isTurn ? ' is-turn' : ''}`}>
      {visit.mode === 'video' ? <Video size={22} aria-hidden="true" /> : <Clock3 size={22} aria-hidden="true" />}
      <span>
        <strong>{isTurn ? t('It is your turn', 'এখন আপনার পালা') : `${day(visit.date)}, ${time(visit.time)}`}</strong>
        <small>{p(doctor.name)}, {t(`serial ${visit.serial}`, `সিরিয়াল ${n(visit.serial)}`)}</small>
      </span>
      <ChevronRight size={20} aria-hidden="true" />
    </Link>
  );
};

export default NextVisitCard;
