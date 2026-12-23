import { useState, type ChangeEvent, type FormEvent } from 'react';
import Sheet from './Sheet';
import { SHIFT_KIND } from '../../data/practiceData';
import { useAppState } from '../../context/AppStateContext';
import { useWeeklyShifts } from '../../hooks/useWeeklyShifts';
import { useToast } from '../../hooks/useToast';
import { findConflicts, formatShift, toDateKey, type ShiftKind } from '../../lib/schedule';

/** Adds a one-off shift. A clash blocks saving, so nothing is ever booked twice. */
const AddShiftSheet = ({ date, onClose }: { date: string; onClose: () => void }) => {
  const { state, update } = useAppState();
  const weekly = useWeeklyShifts();
  const toast = useToast();
  const [form, setForm] = useState({ title: '', place: '', date, start: '16:00', end: '20:00' });
  const [kind, setKind] = useState<ShiftKind>('CHAMBER');
  const [error, setError] = useState('');

  const isTimed = Boolean(form.date && form.start && form.end) && form.start !== form.end;
  const clashes = isTimed ? findConflicts(form, weekly, state.schedule) : [];
  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.place.trim()) {
      setError('Add a title and a place.');
      document.getElementById(form.title.trim() ? 'sh-place' : 'sh-title')?.focus();
      return;
    }
    if (!isTimed || form.date < toDateKey(new Date())) {
      setError('Choose a date from today onwards, and different start and end times.');
      document.getElementById('sh-date')?.focus();
      return;
    }
    if (clashes.length) return;
    update((s) => ({
      schedule: [...s.schedule, { ...form, title: form.title.trim(), place: form.place.trim(), kind, id: `own-${crypto.randomUUID()}` }],
    }));
    toast('Added to your schedule');
    onClose();
  };

  return (
    <Sheet
      title="Add to schedule"
      onClose={onClose}
      footer={<button type="submit" form="shift-form" className="btn-primary" disabled={clashes.length > 0}>Add shift</button>}
    >
      <form id="shift-form" className="sheet-form" onSubmit={submit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="sh-kind">Type</label>
          <select id="sh-kind" className="form-input" value={kind} onChange={(e) => setKind(e.target.value as ShiftKind)}>
            {(Object.keys(SHIFT_KIND) as ShiftKind[]).map((k) => <option key={k} value={k}>{SHIFT_KIND[k].label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="sh-title">Title</label>
          <input id="sh-title" className="form-input" maxLength={60} placeholder="e.g. Extra evening chamber" value={form.title} onChange={set('title')} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="sh-place">Place</label>
          <input id="sh-place" className="form-input" maxLength={80} placeholder="Hospital or chamber" value={form.place} onChange={set('place')} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="sh-date">Date</label>
          <input id="sh-date" type="date" className="form-input" min={toDateKey(new Date())} value={form.date} onChange={set('date')} />
        </div>
        <div className="two-col">
          <div className="form-group">
            <label className="form-label" htmlFor="sh-start">Starts</label>
            <input id="sh-start" type="time" className="form-input" value={form.start} onChange={set('start')} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="sh-end">Ends</label>
            <input id="sh-end" type="time" className="form-input" value={form.end} onChange={set('end')} />
          </div>
        </div>
        <div aria-live="polite">
          {clashes.map((c) => (
            <p key={c.id} className="field-error">Clashes with {c.title}: {formatShift(c)}</p>
          ))}
        </div>
        {error ? <p className="field-error" role="alert">{error}</p> : null}
      </form>
    </Sheet>
  );
};

export default AddShiftSheet;
