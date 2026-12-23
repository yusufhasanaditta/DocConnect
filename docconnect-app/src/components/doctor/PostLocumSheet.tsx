import { useState, type FormEvent } from 'react';
import Sheet from './Sheet';
import { HOSPITAL_IMAGES } from '../../data/doctorData';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import { toDateKey } from '../../lib/schedule';

const CITIES = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna'];

/** A doctor asking peers to cover one of their own shifts. */
const PostLocumSheet = ({ onClose }: { onClose: () => void }) => {
  const { update } = useAppState();
  const toast = useToast();
  const today = toDateKey(new Date());
  const [form, setForm] = useState({
    role: '', hospital: Object.keys(HOSPITAL_IMAGES)[0], location: CITIES[0], date: today, start: '09:00', end: '17:00', pay: '', note: '',
  });
  const [urgent, setUrgent] = useState(false);
  const [error, setError] = useState('');

  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [key]: e.target.value });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.role.trim()) {
      setError('Say which role needs cover.');
      document.getElementById('lp-role')?.focus();
      return;
    }
    if (!form.date || form.date < today || !form.start || !form.end || form.start === form.end) {
      setError('Choose a date from today onwards, and different start and end times.');
      document.getElementById('lp-date')?.focus();
      return;
    }
    if (form.pay && !(Number(form.pay) > 0)) {
      setError('Enter the pay as a number, or leave it empty.');
      document.getElementById('lp-pay')?.focus();
      return;
    }
    update((s) => ({
      locumPosts: [
        { ...form, role: form.role.trim(), note: form.note.trim() || undefined, pay: Number(form.pay) || undefined, id: `mine-${crypto.randomUUID()}`, responses: 0, urgent, mine: true },
        ...s.locumPosts,
      ],
    }));
    toast('Locum request posted');
    onClose();
  };

  return (
    <Sheet
      title="Post locum need"
      onClose={onClose}
      footer={<button type="submit" form="locum-form" className="btn-primary">Post request</button>}
    >
      <form id="locum-form" className="sheet-form" onSubmit={submit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="lp-role">Role needed</label>
          <input id="lp-role" className="form-input" maxLength={60} placeholder="e.g. Medical Officer (Night)" value={form.role} onChange={set('role')} aria-describedby={error ? 'lp-error' : undefined} />
        </div>
        <div className="two-col">
          <div className="form-group">
            <label className="form-label" htmlFor="lp-hospital">Hospital</label>
            <select id="lp-hospital" className="form-input" value={form.hospital} onChange={set('hospital')}>
              {Object.keys(HOSPITAL_IMAGES).map((h) => <option key={h}>{h}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="lp-city">City</label>
            <select id="lp-city" className="form-input" value={form.location} onChange={set('location')}>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="lp-date">Date</label>
          <input id="lp-date" type="date" min={today} className="form-input" value={form.date} onChange={set('date')} aria-describedby={error ? 'lp-error' : undefined} />
        </div>
        <div className="two-col">
          <div className="form-group">
            <label className="form-label" htmlFor="lp-start">Start</label>
            <input id="lp-start" type="time" className="form-input" value={form.start} onChange={set('start')} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="lp-end">End</label>
            <input id="lp-end" type="time" className="form-input" value={form.end} onChange={set('end')} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="lp-pay">Pay for the shift, ৳ (optional)</label>
          <input id="lp-pay" type="number" inputMode="numeric" min={1} className="form-input" value={form.pay} onChange={set('pay')} aria-describedby={error ? 'lp-error' : undefined} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="lp-note">Notes (optional)</label>
          <textarea id="lp-note" className="form-input" maxLength={200} value={form.note} onChange={set('note')} />
          <p className="field-hint">Do not include patient details.</p>
        </div>
        <button type="button" className="settings-row" role="switch" aria-checked={urgent} onClick={() => setUrgent(!urgent)}>
          <span>Mark as urgent</span>
          <span className={`toggle${urgent ? ' is-on' : ''}`} aria-hidden="true" />
        </button>
        {error ? <p id="lp-error" className="field-error" role="alert">{error}</p> : null}
      </form>
    </Sheet>
  );
};

export default PostLocumSheet;
