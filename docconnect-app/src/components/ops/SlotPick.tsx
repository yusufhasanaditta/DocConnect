import { useState } from 'react';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { BOOKING_DAYS, dhakaDate, freeSlots, plusDays } from '../../lib/careSlots';
import type { Chamber } from '../../lib/clinicTypes';

/** A day and a free time at one chamber. */
const SlotPick = ({ chamber, onPick, busy }: { chamber: Chamber; onPick: (date: string, time: string) => void; busy?: boolean }) => {
  const { t, day, time } = useLang();
  const { view } = useCare();
  const now = useNow();
  const taken = new Set(view.taken);
  const days = Array.from({ length: BOOKING_DAYS }, (_, i) => plusDays(dhakaDate(now), i)).map((date) => ({ date, slots: freeSlots(chamber, date, taken, now) })).filter((x) => x.slots.length);
  const [date, setDate] = useState('');
  const shown = days.find((x) => x.date === date) ?? days[0];
  if (!shown) return <p className="c-sub">{t('No free time in the next two weeks.', 'আগামী দুই সপ্তাহে খালি সময় নেই।')}</p>;
  return (
    <div className="c-form">
      <div className="c-scroller" role="group" aria-label={t('Day', 'দিন')}>{days.map((x) => <button key={x.date} type="button" className={`c-pill${x === shown ? ' is-on' : ''}`} aria-pressed={x === shown} onClick={() => setDate(x.date)}>{day(x.date)}</button>)}</div>
      <div className="pick-grid" role="group" aria-label={t('Time', 'সময়')}>{shown.slots.map((s) => <button key={s} type="button" className="pick" disabled={busy} onClick={() => onPick(shown.date, s)}>{time(s)}</button>)}</div>
    </div>
  );
};

export default SlotPick;
