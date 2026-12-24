import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';

const HOLD_MS = 1500;

/** Must be held, so a pocket or a stray tap cannot raise an alarm. */
const HoldButton = ({ label, onHeld }: { label: string; onHeld: () => void }) => {
  const { t } = useLang();
  const timer = useRef<number>(undefined);
  const [holding, setHolding] = useState(false);
  const stop = () => { window.clearTimeout(timer.current); setHolding(false); };
  const start = () => {
    window.clearTimeout(timer.current);
    setHolding(true);
    timer.current = window.setTimeout(() => { setHolding(false); navigator.vibrate?.(200); onHeld(); }, HOLD_MS);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const isKey = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter';

  return (
    <button
      type="button" className={`hold${holding ? ' is-holding' : ''}`}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) start(); } }}
      onKeyUp={(e) => { if (isKey(e)) stop(); }}
    >
      <span className="hold-fill" aria-hidden="true" />
      <span className="hold-text"><ShieldAlert size={44} aria-hidden="true" /><strong>{label}</strong><small>{t('Press and hold', 'চেপে ধরে রাখুন')}</small></span>
    </button>
  );
};

export default HoldButton;
