import { useState } from 'react';
import { Check, ChevronDown, Globe, Lock, Users } from 'lucide-react';
import type { ComposerDraft } from '../../../context/appState';

const AUDIENCES = [
  { id: 'public', label: 'Public', note: 'Anyone on DocConnect', Icon: Globe },
  { id: 'connections', label: 'Connections', note: 'Only doctors you are connected to', Icon: Users },
  { id: 'private', label: 'Only me', note: 'Visible to you alone', Icon: Lock },
] as const;

const AudiencePicker = ({ value, onChange }: {
  value: ComposerDraft['audience'];
  onChange: (v: ComposerDraft['audience']) => void;
}) => {
  const [open, setOpen] = useState(false);
  const current = AUDIENCES.find((a) => a.id === value) ?? AUDIENCES[0];
  return (
    <>
      <button type="button" className="audience-pill" onClick={() => setOpen(!open)} aria-expanded={open}>
        <current.Icon size={12} aria-hidden="true" />
        {current.label}
        <ChevronDown size={13} aria-hidden="true" />
      </button>
      {open && (
        <div className="audience-menu" role="group" aria-label="Who can see this post">
          {AUDIENCES.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`audience-opt${value === a.id ? ' is-on' : ''}`}
              aria-pressed={value === a.id}
              onClick={() => { onChange(a.id); setOpen(false); }}
            >
              <a.Icon size={17} aria-hidden="true" />
              <span>
                <span className="audience-opt-label">{a.label}</span>
                <span className="audience-opt-note">{a.note}</span>
              </span>
              {value === a.id ? <Check size={16} aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      )}
    </>
  );
};

export default AudiencePicker;
