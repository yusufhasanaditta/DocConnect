import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { plusDays, weekdayOf } from '../../lib/careSlots';
import { useAdmin } from './useAdmin';

const monthStart = (key: string) => `${key.slice(0, 7)}-01`;
const shift = (first: string, by: number) => monthStart(plusDays(first, by > 0 ? 32 : -1));

/** A month where each day carries its number of appointments. */
const MonthGrid = ({ counts, picked, onPick }: { counts: Map<string, number>; picked: string; onPick: (day: string) => void }) => {
  const { t, n, dateOf, today } = useAdmin();
  const [first, setFirst] = useState(() => monthStart(picked || today));
  const from = plusDays(first, -weekdayOf(first));
  const weeks = Math.ceil((weekdayOf(first) + Number(plusDays(shift(first, 1), -1).slice(8))) / 7);
  const days = Array.from({ length: weeks * 7 }, (_, i) => plusDays(from, i));
  const most = Math.max(1, ...days.map((d) => counts.get(d) ?? 0));
  return (
    <div className="mg">
      <div className="mg-head">
        <button type="button" className="ad-icon-btn" onClick={() => setFirst(shift(first, -1))} aria-label={t('Month before', 'আগের মাস')}><ChevronLeft size={18} /></button>
        <b aria-live="polite">{dateOf(first, { month: 'long', year: 'numeric' })}</b>
        <button type="button" className="ad-icon-btn" onClick={() => setFirst(shift(first, 1))} aria-label={t('Month after', 'পরের মাস')}><ChevronRight size={18} /></button>
      </div>
      <div className="mg-days">
        {days.slice(0, 7).map((d) => <span key={d} className="mg-name">{dateOf(d, { weekday: 'short' })}</span>)}
        {days.map((d) => {
          const count = counts.get(d) ?? 0;
          return (
            <button key={d} type="button" className={`mg-day${d.slice(0, 7) === first.slice(0, 7) ? '' : ' is-out'}${d === today ? ' is-today' : ''}`} style={{ '--heat': `${Math.round((count / most) * 55)}%` } as React.CSSProperties} aria-pressed={picked === d} aria-label={`${dateOf(d, { day: 'numeric', month: 'long' })}, ${t(`${count} appointments`, `${n(count)}টি অ্যাপয়েন্টমেন্ট`)}`} onClick={() => onPick(picked === d ? '' : d)}>
              <span>{n(Number(d.slice(8)))}</span>{count ? <b>{n(count)}</b> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MonthGrid;
