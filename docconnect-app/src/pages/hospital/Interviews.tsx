import { useState } from 'react';
import { CalendarCheck, CalendarPlus, CheckCircle2, Clock, Video } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, FilterChips, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { INTERVIEWS, type Interview } from '../../data/hospitalData';

const TABS = ['Upcoming', 'Completed'] as const;

const InterviewRow = ({ iv, onOpen }: { iv: Interview; onOpen: () => void }) => (
  <button type="button" className="interview-card" onClick={onOpen}>
    <span className="interview-date">
      <span className="interview-day">{iv.date.split(' ')[0]}</span>
      <span className="interview-month">{iv.date.split(' ')[1]}</span>
    </span>
    <span className="interview-body">
      <span className="interview-name">{iv.name}</span>
      <span className="interview-meta">{iv.role}</span>
      <span className="interview-when">
        <Clock size={12} aria-hidden="true" /> {iv.time} &middot; {iv.duration}
      </span>
    </span>
    <Tag tone={iv.status === 'Completed' ? 'muted' : iv.mode === 'Online' ? 'info' : 'accent'}>
      {iv.status === 'Completed' ? 'Done' : iv.mode}
    </Tag>
  </button>
);

const Interviews = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const justScheduled = state as { scheduled?: string; date?: string } | null;

  const [tab, setTab] = useState<(typeof TABS)[number] | null>('Upcoming');
  // Local completion overrides so "Mark as Completed" from the detail screen sticks.
  const completedState = state as { completedId?: string } | null;
  const [completed, setCompleted] = useState<string[]>(
    completedState?.completedId ? [completedState.completedId] : [],
  );

  const withOverrides = INTERVIEWS.map((iv) =>
    completed.includes(iv.id) ? { ...iv, status: 'Completed' as const } : iv,
  );

  const upcoming = withOverrides.filter((i) => i.status === 'Scheduled');
  const done = withOverrides.filter((i) => i.status === 'Completed');
  const shown = tab === 'Completed' ? done : upcoming;

  return (
    <div className="screen">
      <TopBar
        title="Interviews"
        subtitle={`${upcoming.length} scheduled`}
        right={
          <button type="button" className="text-link" onClick={() => navigate('/hospital/interviews/new')}>
            <CalendarPlus size={15} aria-hidden="true" /> New
          </button>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        {justScheduled?.scheduled && (
          <div className="inline-note inline-note--ok">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>
              Interview with <strong>{justScheduled.scheduled}</strong>
              {justScheduled.date ? ` set for ${justScheduled.date}` : ''}. Invite sent.
            </span>
          </div>
        )}

        <div style={{ margin: '4px 0 14px' }}>
          <FilterChips options={TABS} active={tab} onChange={setTab} allLabel="All" />
        </div>

        {shown.length ? (
          <>
            <SectionHeader title={tab === 'Completed' ? 'Completed' : 'Upcoming'} />
            <div className="card-list">
              {shown.map((iv) => (
                <InterviewRow key={iv.id} iv={iv} onOpen={() => navigate(`/hospital/interviews/${iv.id}`)} />
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            icon={<CalendarCheck size={26} />}
            title={tab === 'Completed' ? 'Nothing completed yet' : 'No interviews scheduled'}
            note="Schedule one from an applicant's profile or with the New button."
          />
        )}

        <SectionHeader title="How interviews work" />
        <div className="card" style={{ padding: 14 }}>
          <div className="spec-row">
            <Video size={17} aria-hidden="true" />
            <span className="spec-label">Online interviews generate a meeting link automatically.</span>
          </div>
          <div className="spec-row">
            <Avatar name="Team" size={18} hospital />
            <span className="spec-label">Everyone you add as an interviewer gets a calendar invite.</span>
          </div>
        </div>

        {tab !== 'Completed' && (
          <button
            type="button"
            className="settings-row"
            style={{ marginTop: 12 }}
            onClick={() => setCompleted(upcoming.map((i) => i.id))}
            disabled={upcoming.length === 0}
          >
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>Mark all past interviews as completed</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Interviews;
