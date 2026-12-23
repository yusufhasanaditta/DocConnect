import { useEffect, useState } from 'react';
import { MicOff, PhoneOff, ShieldCheck, Volume2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useDialog } from '../../hooks/useDialog';
import { useLang } from '../../hooks/usePrefs';

/** A call through the app, so neither side learns the other's number. No voice
 *  service is connected: the screen shows how it goes and says so. */
const MaskedCall = ({ name, group, onClose }: { name: string; group: string; onClose: () => void }) => {
  const { t, n } = useLang();
  const ref = useDialog<HTMLDivElement>(onClose);
  const [seconds, setSeconds] = useState(-3);
  useEffect(() => { const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000); return () => window.clearInterval(timer); }, []);
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return createPortal(
    <div ref={ref} className="masked" role="dialog" aria-modal="true" aria-label={t(`Call with ${name}`, `${name}-এর সাথে কল`)} tabIndex={-1}>
      <p className="masked-note">{t('Demo: no voice service is connected, so nobody is on the line.', 'ডেমো: ভয়েস সেবা যুক্ত নেই, তাই লাইনে কেউ নেই।')}</p>
      <div className="masked-who"><span className={seconds < 0 ? 'is-ringing' : ''}>{group}</span><h2>{name}</h2><p aria-live="polite">{seconds < 0 ? t('Ringing', 'রিং হচ্ছে') : n(clock)}</p></div>
      <p className="masked-safe"><ShieldCheck size={18} aria-hidden="true" /> {t('Your numbers stay hidden from each other', 'দুজনের নম্বরই গোপন থাকে')}</p>
      <div className="masked-bar"><button type="button" aria-label={t('Mute', 'মিউট')} disabled><MicOff size={24} /></button><button type="button" className="is-end" onClick={onClose} aria-label={t('End call', 'কল শেষ')}><PhoneOff size={26} /></button><button type="button" aria-label={t('Speaker', 'স্পিকার')} disabled><Volume2 size={24} /></button></div>
    </div>, document.body);
};

export default MaskedCall;
