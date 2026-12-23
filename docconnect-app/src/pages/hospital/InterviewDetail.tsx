import { useState } from 'react';
import {
  Bell, CalendarCheck, CalendarDays, Check, Clock, Copy, MapPin,
  MessageCircle, Video,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { DOCTORS } from '../../data/doctorData';
import { toggleId } from '../../context/appState';
import { useInterviews } from '../../context/selectors';
import { formatDate, formatTime } from '../../lib/schedule';

const InterviewDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const { interviews, save, complete } = useInterviews();
  const iv = interviews.find((i) => i.id === id);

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

  const { status, interviewers: panel } = iv;
  const togglePanel = (docId: string) => save({ ...iv, interviewers: toggleId(panel, docId) });

  const panelDoctors = DOCTORS.filter((d) => panel.includes(d.id));

  return (
    <>
      <div className="screen">
        <TopBar title="Interview Details" />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          {status === 'Completed' && (
            <div className="inline-note inline-note--ok">
              <Check size={16} aria-hidden="true" />
              <span>This interview is marked as completed.</span>
            </div>
          )}

          <div className="applicant-strip">
            <Avatar src={iv.avatar} name={iv.name} size={46} />
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <p className="applicant-name">{iv.name}</p>
              <p className="applicant-meta">{iv.role}</p>
            </div>
            <Tag tone={status === 'Completed' ? 'muted' : 'accent'}>{status}</Tag>
          </div>

          <div className="when-grid">
            <div className="when-cell">
              <CalendarDays size={17} aria-hidden="true" />
              <span className="when-value">{formatDate(iv.date)}</span>
              <span className="when-label">Date</span>
            </div>
            <div className="when-cell">
              <Clock size={17} aria-hidden="true" />
              <span className="when-value">{formatTime(iv.time)}</span>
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

          <SectionHeader title={`Interviewers (${panelDoctors.length})`} action="Manage" onAction={() => setPanelOpen(true)} />
          <div className="stack-avatars stack-avatars--lg">
            {panelDoctors.map((d) => (
              <Avatar key={d.id} src={d.avatar} name={d.name} size={38} />
            ))}
          </div>

          <button
            type="button"
            className="settings-row"
            style={{ marginTop: 12 }}
            onClick={() => navigate(`/hospital/chat/${iv.applicantId}`)}
          >
            <MessageCircle size={18} aria-hidden="true" />
            <span>Message {iv.name.split(' ').slice(0, 2).join(' ')}</span>
          </button>

          <SectionHeader title="Notes" />
          <p className="prose">{iv.notes || 'No notes for the panel.'}</p>
        </div>
      </div>

      <div className="sticky-actions">
        <button
          type="button"
          className="btn-outline-gray"
          onClick={() => navigate(`/hospital/interviews/${iv.id}/edit`)}
        >
          Reschedule
        </button>
        {status === 'Completed' ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate('/hospital/interviews')}
          >
            Back to Interviews
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary"
            onClick={() => complete([iv.id])}
          >
            Mark as Completed
          </button>
        )}
      </div>

      {panelOpen && (
        <Sheet
          title="Manage interviewers"
          onClose={() => setPanelOpen(false)}
          footer={
            <button type="button" className="btn-primary" onClick={() => setPanelOpen(false)}>
              Done ({panel.length})
            </button>
          }
        >
          {DOCTORS.map((d) => {
            const on = panel.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                className={`conv-row${on ? ' is-selected' : ''}`}
                onClick={() => togglePanel(d.id)}
              >
                <Avatar src={d.avatar} name={d.name} size={40} />
                <span className="conv-body">
                  <span className="conv-name">{d.name}</span>
                  <span className="conv-preview">{d.specialty}</span>
                </span>
                <span className={`pick-check${on ? ' is-on' : ''}`} aria-hidden="true">
                  {on ? <Check size={13} strokeWidth={3} /> : null}
                </span>
              </button>
            );
          })}
        </Sheet>
      )}
    </>
  );
};

export default InterviewDetail;
