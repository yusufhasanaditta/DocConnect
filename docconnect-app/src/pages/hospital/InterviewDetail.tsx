import { useState } from 'react';
import {
  Bell, CalendarCheck, CalendarDays, Check, Clock, Copy, MapPin, Users, Video,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { DOCTORS } from '../../data/doctorData';
import { INTERVIEWS } from '../../data/hospitalData';

const InterviewDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const iv = INTERVIEWS.find((i) => i.id === id);

  if (!iv) {
    return (
      <div className="screen">
        <TopBar title="Interview" />
        <EmptyState icon={<CalendarCheck size={26} />} title="Interview not found" note="It may have been cancelled." />
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(iv.link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard unavailable; the link is still readable on screen. */
    }
  };

  return (
    <>
      <div className="screen">
        <TopBar title="Interview Details" />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <div className="applicant-strip">
            <Avatar src={iv.avatar} name={iv.name} size={46} />
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <p className="applicant-name">{iv.name}</p>
              <p className="applicant-meta">{iv.role}</p>
            </div>
            <Tag tone="accent">{iv.status}</Tag>
          </div>

          <div className="when-grid">
            <div className="when-cell">
              <CalendarDays size={17} aria-hidden="true" />
              <span className="when-value">{iv.date}</span>
              <span className="when-label">Date</span>
            </div>
            <div className="when-cell">
              <Clock size={17} aria-hidden="true" />
              <span className="when-value">{iv.time}</span>
              <span className="when-label">{iv.duration}</span>
            </div>
          </div>

          <SectionHeader title="Format" />
          <div className="spec-grid card" style={{ padding: '2px 14px' }}>
            <div className="spec-row">
              {iv.mode === 'Online' ? <Video size={17} aria-hidden="true" /> : <MapPin size={17} aria-hidden="true" />}
              <span className="spec-label">Interview Type</span>
              <span className="spec-value">{iv.mode}</span>
            </div>
            <div className="spec-row">
              <Bell size={17} aria-hidden="true" />
              <span className="spec-label">Reminder</span>
              <span className="spec-value">{iv.reminder}</span>
            </div>
          </div>

          <SectionHeader title={iv.mode === 'Online' ? 'Meeting link' : 'Location'} />
          <button type="button" className="link-row" onClick={copy}>
            <span className="link-text">{iv.link}</span>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          </button>
          {copied ? <p className="field-hint">Copied to clipboard.</p> : null}

          <SectionHeader title="Interviewers" />
          <div className="stack-avatars stack-avatars--lg">
            {DOCTORS.slice(0, 3).map((d) => (
              <Avatar key={d.id} src={d.avatar} name={d.name} size={38} />
            ))}
            <span className="stack-more">+2</span>
          </div>
          <button type="button" className="settings-row" style={{ marginTop: 12 }}>
            <Users size={18} aria-hidden="true" />
            <span>Manage interviewers</span>
          </button>

          <SectionHeader title="Notes" />
          <p className="prose">{iv.notes}</p>
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }}>
          Reschedule
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ flex: 2 }}
          onClick={() => navigate('/hospital/interviews')}
        >
          Mark as Completed
        </button>
      </div>
    </>
  );
};

export default InterviewDetail;
