import { MessageCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { DoctorPhoto } from '../../components/care/CareBits';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';

/** Every doctor written to, plus those with a visit but no message yet. */
const CareMessages = () => {
  const { t, p, ago } = useLang();
  const { view } = useCare();
  const { pathname } = useLocation();
  const now = useNow();
  const last = new Map(view.messages.map((m) => [m.doctorId, m]));
  const ids = [...new Set([
    ...[...last.values()].sort((a, b) => b.at - a.at).map((m) => m.doctorId),
    ...view.visits.map((v) => v.doctorId),
  ])];

  return (
    <div className="screen care-screen">
      <div className="care-pad care-narrow">
        <h1 className="c-h1">{t('Messages', 'বার্তা')}</h1>
        {ids.length ? (
          <ul className="talk-list">
            {ids.map((id) => {
              const doctor = careDoctor(id);
              const m = last.get(id);
              if (!doctor) return null;
              return (
                <li key={id}>
                  <Link to={`/care/chat/${id}`} aria-current={pathname === `/care/chat/${id}` ? 'page' : undefined}>
                    <DoctorPhoto doctor={doctor} size={48} live={view.presence[id].status === 'now'} />
                    <span><strong>{p(doctor.name)}</strong><small>{m ? `${m.from === 'patient' ? `${t('You', 'আপনি')}: ` : ''}${m.text}` : t('Say hello before your visit', 'ভিজিটের আগে কিছু লিখুন')}</small></span>
                    {m ? <time>{ago(m.at, Math.max(now, m.at))}</time> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="c-empty">
            <MessageCircle size={28} aria-hidden="true" />
            <h2>{t('No messages yet', 'এখনো কোনো বার্তা নেই')}</h2>
            <p>{t('Open a doctor’s page and tap the message button to ask something before you book.', 'ডাক্তারের পাতায় গিয়ে বার্তা বোতামে চাপ দিয়ে বুকিংয়ের আগে প্রশ্ন করুন।')}</p>
            <Link to="/care/search" className="c-btn c-btn--soft">{t('Find a doctor', 'ডাক্তার খুঁজুন')}</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CareMessages;
