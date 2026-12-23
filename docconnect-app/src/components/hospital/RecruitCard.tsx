import { Bookmark, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, StatusPill, Verified } from '../doctor/Primitives';
import { toggleId } from '../../context/appState';
import { useAppState } from '../../context/AppStateContext';
import type { Doctor } from '../../data/doctorData';

/** Doctor as a recruiter sees them: career status, save and message. */
const RecruitCard = ({ doctor: d }: { doctor: Doctor }) => {
  const navigate = useNavigate();
  const { state, update } = useAppState();
  const saved = state.savedDoctors.includes(d.id);
  return (
    <article className="doctor-card">
      <button type="button" className="doctor-card-main" onClick={() => navigate(`/hospital/doctors/${d.id}`)}>
        <Avatar src={d.avatar} name={d.name} size={54} />
        <span className="doctor-card-body">
          <span className="doctor-card-name">{d.name}<Verified /></span>
          <span className="doctor-card-meta">{d.specialty}</span>
          <span className="doctor-card-meta">{d.years} yrs exp, {d.location}</span>
          <StatusPill status={d.availability} />
        </span>
      </button>
      <div className="doctor-card-actions">
        <button
          type="button"
          className={`icon-btn${saved ? ' icon-btn--accent' : ''}`}
          onClick={() => update((s) => ({ savedDoctors: toggleId(s.savedDoctors, d.id) }))}
          aria-pressed={saved}
          aria-label={`Save ${d.name} to talent pool`}
        >
          <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button type="button" className="icon-btn icon-btn--accent" onClick={() => navigate(`/hospital/chat/${d.id}`)} aria-label={`Message ${d.name}`}>
          <MessageCircle size={19} />
        </button>
      </div>
    </article>
  );
};

export default RecruitCard;
