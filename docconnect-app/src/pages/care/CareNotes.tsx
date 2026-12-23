import { Stethoscope } from 'lucide-react';
import CareTop from '../../components/care/CareTop';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';

/** What doctors wrote after a visit. One way only: questions go through a
 *  booking, so doctors are not flooded. */
const CareNotes = () => {
  const { t, p, ago } = useLang();
  const { view } = useCare();
  const now = useNow();
  const notes = view.messages.filter((m) => m.from === 'doctor').sort((a, b) => b.at - a.at);
  return (
    <div className="screen care-screen">
      <CareTop title={t('Notes from doctors', 'ডাক্তারের নোট')} />
      <div className="care-pad care-narrow">
        {notes.length ? <div className="c-list">{notes.map((m) => <article key={m.id} className="c-card"><div className="c-head"><strong>{p(careDoctor(m.doctorId)?.name ?? ['', ''])}</strong><small className="c-sub">{ago(m.at, Math.max(now, m.at))}</small></div><p className="c-body">{m.text}</p></article>)}</div>
          : <div className="c-empty"><Stethoscope size={28} aria-hidden="true" /><h2>{t('No notes yet', 'এখনো নোট নেই')}</h2><p>{t('A doctor you have visited can leave you a note here. To ask something, book a visit.', 'যে ডাক্তার দেখিয়েছেন তিনি এখানে নোট দিতে পারেন। কিছু জানতে চাইলে ভিজিট বুক করুন।')}</p></div>}
      </div>
    </div>
  );
};

export default CareNotes;
