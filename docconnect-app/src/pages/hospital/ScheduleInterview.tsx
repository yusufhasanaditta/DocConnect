import { useState } from 'react';
import { Check, MapPin, UserX, Video } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { DOCTORS } from '../../data/doctorData';
import { toggleId } from '../../context/appState';
import { useInterviews } from '../../context/selectors';
import { APPLICANTS } from '../../data/hospitalData';
import { formatDate, toDateKey } from '../../lib/schedule';

const DURATIONS = ['30 mins', '45 mins', '1 hour'] as const;
const REMINDERS = ['15 minutes before', '1 hour before', '1 day before'] as const;
const MODES = ['Online', 'In person'] as const;

const ScheduleInterview = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [params] = useSearchParams();
  const { interviews, save } = useInterviews();
  const today = toDateKey(new Date());

  // Reschedule mode when we land on /interviews/:id/edit, otherwise a fresh schedule.
  const existing = id ? interviews.find((iv) => iv.id === id) : undefined;
  const applicantId = params.get('applicant') ?? existing?.applicantId ?? '';
  const applicant = APPLICANTS.find((a) => a.id === applicantId);
  const person = applicant
    ?? (existing ? { name: existing.name, avatar: existing.avatar, specialty: existing.role } : undefined);

  const [form, setForm] = useState({
    date: existing?.date ?? '',
    time: existing?.time ?? '11:00',
    duration: (existing?.duration as (typeof DURATIONS)[number]) ?? '45 mins',
    mode: (existing?.mode as (typeof MODES)[number]) ?? 'Online',
    place: existing && existing.mode === 'In person' ? existing.link : '',
    reminder: (existing?.reminder as (typeof REMINDERS)[number]) ?? '1 hour before',
    interviewers: existing?.interviewers ?? ['sadia', 'tahmid'],
    notes: existing?.notes ?? '',
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const toggleInterviewer = (docId: string) =>
    set('interviewers', toggleId(form.interviewers, docId));

  const dateLabel = form.date ? formatDate(form.date) : '';

  const canSave =
    form.date >= today &&
    form.time !== '' &&
    form.interviewers.length > 0 &&
    (form.mode === 'Online' || form.place.trim() !== '');

  if (!person) {
    return (
      <div className="screen">
        <TopBar title="Schedule Interview" />
        <EmptyState icon={<UserX size={26} />} title="Applicant not found" note="Open an applicant profile and schedule from there." />
      </div>
    );
  }

  const confirm = () => {
    const newId = existing?.id ?? crypto.randomUUID();
    save({
      id: newId, applicantId: existing?.applicantId ?? applicantId, name: person.name, avatar: person.avatar, role: person.specialty,
      date: form.date, time: form.time, duration: form.duration, mode: form.mode,
      link: form.mode === 'In person' ? form.place.trim()
        : existing?.mode === 'Online' ? existing.link : `https://meet.docconnect.example/${newId.slice(0, 8)}`,
      reminder: form.reminder, notes: form.notes.trim(), interviewers: form.interviewers, status: 'Scheduled',
    });
    navigate('/hospital/interviews', { state: { scheduled: person.name, date: dateLabel } });
  };

  return (
    <>
      <div className="screen">
        <TopBar title={existing ? 'Reschedule Interview' : 'Schedule Interview'} subtitle={person.name} />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <div className="applicant-strip">
            <Avatar src={person.avatar} name={person.name} size={46} />
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <p className="applicant-name">{person.name}</p>
              <p className="applicant-meta">{person.specialty}</p>
            </div>
          </div>

          <SectionHeader title="Date & time" />
          <div className="form-group">
            <label className="form-label" htmlFor="si-date">Interview date</label>
            <input
              id="si-date"
              type="date"
              className="form-input"
              min={today}
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
              required
            />
            {!form.date && <p className="field-hint">Pick a date to continue — the applicant is notified once you confirm.</p>}
            {dateLabel && <p className="field-hint">{dateLabel}</p>}
          </div>

          <div className="when-grid">
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="si-time">Start time</label>
              <input
                id="si-time"
                type="time"
                className="form-input"
                value={form.time}
                onChange={(e) => set('time', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="si-dur">Duration</label>
              <select id="si-dur" className="form-input" value={form.duration} onChange={(e) => set('duration', e.target.value as (typeof DURATIONS)[number])}>
                {DURATIONS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <SectionHeader title="Format" />
          <div className="seg-group" role="group" aria-label="Interview format">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                className={`seg-btn${form.mode === m ? ' is-on' : ''}`}
                onClick={() => set('mode', m)}
                aria-pressed={form.mode === m}
              >
                {m === 'Online' ? <Video size={15} aria-hidden="true" /> : <MapPin size={15} aria-hidden="true" />}
                {m}
              </button>
            ))}
          </div>

          {form.mode === 'Online' ? (
            <p className="field-hint" style={{ marginTop: 10 }}>
              A meeting link is generated automatically and sent to everyone invited.
            </p>
          ) : (
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label" htmlFor="si-place">Location</label>
              <input
                id="si-place"
                className="form-input"
                placeholder="e.g. Board Room, Level 4"
                value={form.place}
                onChange={(e) => set('place', e.target.value)}
              />
            </div>
          )}

          <SectionHeader title="Reminder" />
          <div className="form-group">
            <select className="form-input" value={form.reminder} onChange={(e) => set('reminder', e.target.value as (typeof REMINDERS)[number])} aria-label="Reminder">
              {REMINDERS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>

          <SectionHeader title={`Interviewers (${form.interviewers.length})`} />
          <div className="card-list">
            {DOCTORS.map((d) => {
              const on = form.interviewers.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  className={`conv-row${on ? ' is-selected' : ''}`}
                  onClick={() => toggleInterviewer(d.id)}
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
          </div>

          <SectionHeader title="Notes for the panel" />
          <textarea
            className="form-input"
            style={{ minHeight: 96 }}
            placeholder="Topics to cover, cases to discuss, documents to bring…"
            value={form.notes}
            maxLength={400}
            onChange={(e) => set('notes', e.target.value)}
            aria-label="Interview notes"
          />
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button
          type="button"
          className="btn-primary"
          disabled={!canSave}
          onClick={confirm}
        >
          {existing ? 'Save New Time' : 'Confirm & Send Invite'}
        </button>
      </div>
    </>
  );
};

export default ScheduleInterview;
