import { Banknote, CalendarCheck, ChevronRight, FileBadge, Hourglass, type LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SHIFT_KIND } from '../../data/practiceData';
import { useBrief } from '../../hooks/useBrief';
import { formatShift } from '../../lib/schedule';

const ICONS: Record<string, LucideIcon> = { pay: Banknote, rest: Hourglass };

/** The first thing on Home: the next place to be, then what needs attention. */
const TodayCard = () => {
  const navigate = useNavigate();
  const { next, items } = useBrief();

  return (
    <section className="today" aria-label="Today">
      <button type="button" className="today-next" onClick={() => navigate('/app/schedule')}>
        {next ? (
          <>
            <span className="today-when">{next.isOn ? 'On now,' : 'Next,'} {next.when}</span>
            <strong>{next.shift.title}</strong>
            <span>{next.shift.place}</span>
            <span>{formatShift(next.shift)}</span>
            <span className={`today-kind tone-${SHIFT_KIND[next.shift.kind].tone}`}>{SHIFT_KIND[next.shift.kind].label}</span>
          </>
        ) : (
          <>
            <span className="today-when">Next 7 days</span>
            <strong>Nothing booked</strong>
            <span>Add a shift or a chamber to your schedule</span>
          </>
        )}
      </button>
      {items.length ? (
        <ul className="today-list">
          {items.map((i) => {
            const Icon = ICONS[i.id] ?? FileBadge;
            return (
              <li key={i.id}>
                <button type="button" onClick={() => navigate(i.to)}>
                  <span className={`today-icon tone-${i.tone}`}><Icon size={17} aria-hidden="true" /></span>
                  <span className="today-text"><strong>{i.title}</strong><span>{i.note}</span></span>
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="today-clear"><CalendarCheck size={17} aria-hidden="true" /> No renewals or late payments to chase.</p>
      )}
    </section>
  );
};

export default TodayCard;
