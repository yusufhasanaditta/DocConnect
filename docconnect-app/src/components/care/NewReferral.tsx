import { useState } from 'react';
import { Copy, TriangleAlert } from 'lucide-react';
import { CARE_DOCTORS, SPECIALTIES, SPECIALTY_IDS, careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { findIdentifiers } from '../../lib/anonymize';
import { DOCTOR_STATUS } from '../../lib/careStatus';
import type { Urgency } from '../../lib/careTypes';
import Sheet from '../doctor/Sheet';

const URGENCY: [Urgency, string][] = [['ROUTINE', 'Routine'], ['URGENT', 'Urgent'], ['EMERGENCY', 'Emergency']];

/** The note goes to the other doctor. The code goes to the patient, who can
 *  book with it; nothing here says who the patient is. */
const NewReferral = ({ onClose }: { onClose: () => void }) => {
  const { view, act } = useCare();
  const { p } = useLang();
  const toast = useToast();
  const [toId, setToId] = useState('');
  const [urgency, setUrgency] = useState<Urgency>('ROUTINE');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const found = findIdentifiers(note);
  const to = careDoctor(toId);

  const send = async () => {
    const next = await act({ type: 'referral.send', toId, urgency, note });
    if (next) setCode(next.referrals.find((r) => r.fromId === next.me.id)?.code ?? '');
  };
  const copy = () => navigator.clipboard.writeText(code).then(() => toast('Code copied'), () => toast('Could not copy. Write the code down'));

  if (code) {
    return (
      <Sheet title="Referral sent" onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={onClose}>Done</button>}>
        <div className="ref-sent">
          <p className="c-body">Give this code to your patient. They enter it in the patient app and book {to ? p(to.name) : 'the doctor'} with your referral attached.</p>
          <button type="button" className="ref-code" onClick={copy}>{code}<Copy size={18} aria-label="Copy code" /></button>
        </div>
      </Sheet>
    );
  }
  return (
    <Sheet title="Refer a patient" onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" disabled={!toId || note.trim().length < 10 || found.length > 0} onClick={send}>Send referral</button>}>
      <div className="c-form">
        <label className="c-field">
          <span>To</span>
          <select className="form-input" value={toId} onChange={(e) => setToId(e.target.value)}>
            <option value="">Choose a doctor</option>
            {SPECIALTY_IDS.map((s) => {
              const list = CARE_DOCTORS.filter((d) => d.specialty === s && d.id !== view.me.id);
              return list.length ? <optgroup key={s} label={p(SPECIALTIES[s])}>{list.map((d) => <option key={d.id} value={d.id}>{p(d.name)}, {p(DOCTOR_STATUS[view.presence[d.id].status].label).toLowerCase()}</option>)}</optgroup> : null;
            })}
          </select>
        </label>
        <div className="seg" role="group" aria-label="Urgency">
          {URGENCY.map(([id, label]) => <button key={id} type="button" aria-pressed={urgency === id} onClick={() => setUrgency(id)}>{label}</button>)}
        </div>
        <label className="c-field">
          <span>Why you are referring</span>
          <textarea className="form-input" rows={5} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Findings so far, and what you would like them to do" />
        </label>
        {found.length ? <p className="field-error" role="alert"><TriangleAlert size={14} aria-hidden="true" /> Remove {found.join(' and ')}. A referral must not say who the patient is.</p>
          : <p className="c-hint">Leave out names, phone numbers and IDs. The code links the patient.</p>}
      </div>
    </Sheet>
  );
};

export default NewReferral;
