import { useState, type ChangeEvent, type FormEvent } from 'react';
import Sheet from './Sheet';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import { taka } from '../../lib/money';
import { hourly } from '../../lib/pay';
import { addDays, fromDateKey, toDateKey, type ScheduleEntry } from '../../lib/schedule';

const USUAL_WAIT_DAYS = 14;
const MAX_AMOUNT = 1_000_000;

/** Records what a shift should pay. `shift` prefills it from the schedule. */
const PaySheet = ({ shift, onClose }: { shift?: ScheduleEntry; onClose: () => void }) => {
  const { update } = useAppState();
  const toast = useToast();
  const worked = shift?.date ?? toDateKey(new Date());
  const [form, setForm] = useState({
    title: shift?.title ?? '', place: shift?.place ?? '', date: worked, start: shift?.start ?? '09:00', end: shift?.end ?? '17:00',
    amount: '', due: toDateKey(addDays(fromDateKey(worked), USUAL_WAIT_DAYS)),
  });
  const [error, setError] = useState<{ field: string; text: string } | null>(null);

  const amount = Number(form.amount);
  const isTimed = Boolean(form.date && form.start && form.end) && form.start !== form.end;
  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  const problem = () => {
    if (!form.title.trim()) return { field: 'title', text: 'Enter the role you worked.' };
    if (!form.place.trim()) return { field: 'place', text: 'Enter the hospital or clinic.' };
    if (!isTimed) return { field: 'date', text: 'Choose a date, and different start and end times.' };
    if (!(amount > 0 && amount <= MAX_AMOUNT)) return { field: 'amount', text: `Enter an amount up to ${taka(MAX_AMOUNT)}.` };
    if (!form.due || form.due < form.date) return { field: 'due', text: 'The due date cannot be before the shift.' };
    return null;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = problem();
    setError(found);
    if (found) {
      document.getElementById(`pay-${found.field}`)?.focus();
      return;
    }
    update((s) => ({
      pay: [{ ...form, title: form.title.trim(), place: form.place.trim(), amount, id: crypto.randomUUID(), paidOn: '', shiftId: shift?.id }, ...s.pay],
    }));
    toast('Payment recorded');
    onClose();
  };

  const field = (key: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="form-group">
      <label className="form-label" htmlFor={`pay-${key}`}>{label}</label>
      <input
        id={`pay-${key}`}
        className="form-input"
        value={form[key]}
        onChange={set(key)}
        aria-invalid={error?.field === key}
        aria-describedby={error?.field === key ? 'pay-error' : undefined}
        {...props}
      />
      {error?.field === key ? <p id="pay-error" className="field-error" role="alert">{error.text}</p> : null}
    </div>
  );

  return (
    <Sheet title="Record shift pay" onClose={onClose} footer={<button type="submit" form="pay-form" className="btn-primary">Save</button>}>
      <form id="pay-form" className="sheet-form" onSubmit={submit} noValidate>
        {field('title', 'Role', { placeholder: 'e.g. Medical Officer (Night)', maxLength: 60 })}
        {field('place', 'Hospital or clinic', { maxLength: 80 })}
        {field('date', 'Worked on', { type: 'date' })}
        <div className="two-col">
          {field('start', 'Started', { type: 'time' })}
          {field('end', 'Ended', { type: 'time' })}
        </div>
        <div className="two-col">
          {field('amount', 'Amount (৳)', { type: 'number', inputMode: 'numeric', min: 1, max: MAX_AMOUNT })}
          {field('due', 'Pay is due by', { type: 'date' })}
        </div>
        <p className="field-hint" aria-live="polite">
          {isTimed && amount > 0 ? `That is ${taka(hourly({ ...form, amount }))} an hour.` : 'Only you can see this.'}
        </p>
      </form>
    </Sheet>
  );
};

export default PaySheet;
