import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import { formatShift, toDateKey } from '../../lib/schedule';
import { DEPARTMENTS } from '../../data/hospitalData';

const PostLocum = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { update } = useAppState();
  const [form, setForm] = useState({
    role: '',
    department: '',
    date: '',
    start: '',
    end: '',
    rate: '',
    notes: '',
  });
  const [urgent, setUrgent] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: string) => setForm({ ...form, [k]: v });
  const ready = form.role.trim() !== '' && form.department !== '' && form.date !== '' && form.start !== '' && form.end !== '' && form.start !== form.end;
  const post = () => {
    update((s) => ({
      hospitalLocums: [{
        id: crypto.randomUUID(), role: form.role.trim(), department: form.department,
        when: formatShift({ date: form.date, start: form.start, end: form.end }), rate: form.rate.trim() || 'Rate to be agreed',
        responses: 0, urgent, state: 'Active',
      }, ...s.hospitalLocums],
    }));
    toast('Locum request posted');
    navigate('/hospital/locum');
  };

  return (
    <>
      <div className="screen">
        <TopBar title="Post Locum Need" />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <p className="prose" style={{ marginBottom: 14 }}>
            Locum requests are pushed to doctors marked open to locum work in your city.
          </p>

          <div className="form-group">
            <label className="form-label" htmlFor="pl-role">Role needed</label>
            <input
              id="pl-role"
              className="form-input"
              placeholder="e.g. Cardiologist (On-call)"
              value={form.role}
              onChange={(e) => set('role', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pl-dept">Department</label>
            <select id="pl-dept" className="form-input" value={form.department} onChange={(e) => set('department', e.target.value)}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d.id}>{d.name}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pl-date">Date</label>
            <input id="pl-date" type="date" min={toDateKey(new Date())} className="form-input" value={form.date} onChange={(e) => set('date', e.target.value)} />
          </div>

          <div className="two-col">
            <div className="form-group">
              <label className="form-label" htmlFor="pl-start">Start</label>
              <input id="pl-start" type="time" className="form-input" value={form.start} onChange={(e) => set('start', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="pl-end">End</label>
              <input id="pl-end" type="time" className="form-input" value={form.end} onChange={(e) => set('end', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pl-rate">Rate per shift</label>
            <input
              id="pl-rate"
              className="form-input"
              placeholder="e.g. ৳ 6,000 / shift"
              value={form.rate}
              onChange={(e) => set('rate', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pl-notes">Notes for the doctor</label>
            <textarea
              id="pl-notes"
              className="form-input"
              style={{ minHeight: 100 }}
              placeholder="Transport, accommodation, ward details..."
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
            />
          </div>

          <SectionHeader title="Priority" />
          <button
            type="button"
            className={`option-card${urgent ? ' is-selected' : ''}`}
            onClick={() => setUrgent(!urgent)}
            aria-pressed={urgent}
          >
            <span className="option-row-icon" style={{ background: 'var(--tone-danger-bg)', color: 'var(--danger-color)' }}>
              <AlertTriangle size={18} aria-hidden="true" />
            </span>
            <span className="option-body">
              <span className="option-name">Mark as urgent</span>
              <span className="option-note">Pushes a notification immediately to matching doctors.</span>
            </span>
            <span className={`toggle${urgent ? ' is-on' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button
          type="button"
          className="btn-primary"
          disabled={!ready}
          onClick={post}
        >
          Post Request
        </button>
      </div>
    </>
  );
};

export default PostLocum;
