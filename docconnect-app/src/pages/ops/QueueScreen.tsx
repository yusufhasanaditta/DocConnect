import { Maximize } from 'lucide-react';
import { Link } from 'react-router-dom';
import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';

/** For the television in the waiting room. Numbers only, never a name. */
const QueueScreen = () => {
  const { t, p, n } = useLang();
  const { org, chambers, visits, base } = useOps();
  const rooms = chambers.filter((c) => visits.some((v) => v.chamberId === c.id));
  return (
    <div className="board">
      <header><h1>{org.name}</h1>
        <div className="c-inline"><button type="button" className="c-btn" onClick={(e) => e.currentTarget.closest('.board')?.requestFullscreen?.().catch(() => { /* Refused by the browser; the page still works. */ })}><Maximize size={18} aria-hidden="true" /> {t('Full screen', 'পুরো স্ক্রিন')}</button><Link to={`${base}/front`} className="c-btn">{t('Back to the desk', 'ডেস্কে ফিরুন')}</Link></div>
      </header>
      <div className="board-grid" aria-live="polite">
        {rooms.map((c) => {
          const list = visits.filter((v) => v.chamberId === c.id);
          const now = list.find((v) => v.status === 'serving');
          const next = list.filter((v) => v.status === 'booked').slice(0, 3).map((v) => n(v.serial));
          return (
            <section key={c.id} className="board-card">
              <h2>{p(careDoctor(c.doctorId)!.name)}</h2>
              <p>{t('Now', 'এখন')}</p>
              <b key={now?.serial ?? 0} className="is-new">{now ? n(now.serial) : '-'}</b>
              <p>{next.length ? `${t('Next', 'এরপর')} ${next.join(', ')}` : t('Nobody waiting', 'অপেক্ষায় কেউ নেই')}</p>
            </section>
          );
        })}
        {rooms.length ? null : <p>{t('No serials given today.', 'আজ কোনো সিরিয়াল দেওয়া হয়নি।')}</p>}
      </div>
    </div>
  );
};

export default QueueScreen;
