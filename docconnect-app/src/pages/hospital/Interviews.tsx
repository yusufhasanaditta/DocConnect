import { CalendarCheck, Clock, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { INTERVIEWS } from '../../data/hospitalData';

const Interviews = () => {
  const navigate = useNavigate();
  const scheduled = INTERVIEWS.filter((i) => i.status === 'Scheduled');

  return (
    <div className="screen">
      <TopBar title="Interviews" subtitle={`${scheduled.length} scheduled`} />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        {scheduled.length ? (
          <>
            <SectionHeader title="Upcoming" />
            <div className="card-list">
              {scheduled.map((iv) => (
                <button
                  key={iv.id}
                  type="button"
                  className="interview-card"
                  onClick={() => navigate(`/hospital/interviews/${iv.id}`)}
                >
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
                  <Tag tone={iv.mode === 'Online' ? 'info' : 'accent'}>{iv.mode}</Tag>
                </button>
              ))}
            </div>
          </>
        ) : (
          <EmptyState icon={<CalendarCheck size={26} />} title="No interviews scheduled" note="Schedule one from an applicant's profile." />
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
      </div>
    </div>
  );
};

export default Interviews;
