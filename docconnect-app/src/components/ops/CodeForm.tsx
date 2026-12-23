import { useState, type FormEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useToast } from '../../hooks/useToast';
import type { Rx } from '../../lib/clinicTypes';

/** Opens a prescription by its code. A USB scanner types into the same box. */
const CodeForm = ({ Icon, label, done, onOpen }: { Icon: LucideIcon; label: string; done?: string; onOpen?: (rx: Rx) => void }) => {
  const { t } = useLang();
  const { act } = useOps();
  const toast = useToast();
  const [code, setCode] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = code.trim();
    const next = await act({ type: 'rx.open', code: clean });
    if (!next) return;
    setCode('');
    if (done) toast(done);
    const rx = next.rxs.find((r) => r.code === clean);
    if (rx) onOpen?.(rx);
  };
  return (
    <form className="c-card claim" onSubmit={submit}>
      <label className="c-field"><span>{label}</span><input className="form-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="RX-XXXXXXXX" maxLength={20} required autoComplete="off" /></label>
      <button type="submit" className="c-btn c-btn--primary" disabled={!code.trim()}><Icon size={18} aria-hidden="true" /> {t('Open', 'খুলুন')}</button>
    </form>
  );
};

export default CodeForm;
