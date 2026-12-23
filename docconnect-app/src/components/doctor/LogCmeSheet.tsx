import { useState, type FormEvent } from 'react';
import Sheet from './Sheet';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import { toDateKey } from '../../lib/schedule';

const MAX_CREDITS = 50;

const LogCmeSheet = ({ onClose }: { onClose: () => void }) => {
  const { update } = useAppState();
  const toast = useToast();
  const thisMonth = toDateKey(new Date()).slice(0, 7);
  const [form, setForm] = useState({ name: '', org: '', credits: '', month: thisMonth });
  const [tried, setTried] = useState(false);

  const credits = Number(form.credits);
  const errors = {
    name: form.name.trim() ? '' : 'Enter the activity name.',
    org: form.org.trim() ? '' : 'Enter who ran it.',
    credits: credits > 0 && credits <= MAX_CREDITS ? '' : `Enter between 0.5 and ${MAX_CREDITS} credits.`,
    month: form.month && form.month <= thisMonth ? '' : 'Choose this month or an earlier one.',
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const firstBad = Object.entries(errors).find(([, message]) => message)?.[0];
    if (firstBad) {
      document.getElementById(`cme-${firstBad}`)?.focus();
      return;
    }
    const date = new Date(`${form.month}-01T00:00`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    update((s) => ({
      loggedCme: [{ id: crypto.randomUUID(), name: form.name.trim(), org: form.org.trim(), credits, date }, ...s.loggedCme],
    }));
    toast(`${credits} credits added`);
    onClose();
  };

  const field = (key: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="form-group">
      <label className="form-label" htmlFor={`cme-${key}`}>{label}</label>
      <input
        id={`cme-${key}`}
        className="form-input"
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        aria-invalid={tried && errors[key] !== ''}
        aria-describedby={tried && errors[key] ? `cme-${key}-error` : undefined}
        {...props}
      />
      {tried && errors[key] ? <p id={`cme-${key}-error`} className="field-error" role="alert">{errors[key]}</p> : null}
    </div>
  );

  return (
    <Sheet
      title="Log CME activity"
      onClose={onClose}
      footer={<button type="submit" form="cme-form" className="btn-primary">Add activity</button>}
    >
      <form id="cme-form" className="sheet-form" onSubmit={submit} noValidate>
        {field('name', 'Activity', { placeholder: 'e.g. Diabetes Update Symposium', maxLength: 80 })}
        {field('org', 'Organiser', { placeholder: 'e.g. BSMMU', maxLength: 60 })}
        <div className="two-col">
          {field('credits', 'Credits', { type: 'number', min: 0.5, max: MAX_CREDITS, step: 0.5, inputMode: 'decimal' })}
          {field('month', 'Completed', { type: 'month', max: thisMonth })}
        </div>
      </form>
    </Sheet>
  );
};

export default LogCmeSheet;
