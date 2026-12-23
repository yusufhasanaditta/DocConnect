import { Briefcase, ChevronRight, Stethoscope } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AVAILABILITY } from '../../data/doctorData';
import { PRACTICE_STATUS } from '../../data/practiceData';
import { useAppState } from '../../context/AppStateContext';

/** The doctor's two separate signals side by side: career is for hospitals,
 *  practice is for patients. Each opens its own half of the settings. */
const StatusCards = () => {
  const navigate = useNavigate();
  const { state } = useAppState();
  const career = AVAILABILITY[state.career];
  const practice = PRACTICE_STATUS[state.practice];

  const cards = [
    {
      mode: 'career', Icon: Briefcase, tone: career.tone, title: 'Career', value: career.label,
      note: state.visibleToHospitals ? 'Verified hospitals only' : 'Hidden from everyone',
    },
    { mode: 'practice', Icon: Stethoscope, tone: practice.tone, title: 'Practice', value: practice.label, note: 'Shown to patients' },
  ];

  return (
    <div className="mode-cards">
      {cards.map(({ mode, Icon, tone, title, value, note }) => (
        <button key={mode} type="button" className="mode-card" onClick={() => navigate(`/app/availability?mode=${mode}`)}>
          <span className={`mode-card-icon tone-${tone}`}><Icon size={17} aria-hidden="true" /></span>
          <span className="mode-card-title">{title} <ChevronRight size={15} aria-hidden="true" /></span>
          <span className="mode-card-value">{value}</span>
          <span className="mode-card-note">{note}</span>
        </button>
      ))}
    </div>
  );
};

export default StatusCards;
