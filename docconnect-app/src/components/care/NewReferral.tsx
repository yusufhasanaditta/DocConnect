import { useState } from 'react';
import { Copy, Search, TriangleAlert } from 'lucide-react';
import { CARE_DOCTORS, SPECIALTIES, careDoctor, type CareDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNetwork } from '../../hooks/useNetwork';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { findIdentifiers } from '../../lib/anonymize';
import type { Urgency } from '../../lib/careTypes';
import Sheet from '../doctor/Sheet';
import { DoctorChip } from './CareBits';

const URGENCY: [Urgency, string][] = [['ROUTINE', 'Routine'], ['URGENT', 'Urgent'], ['EMERGENCY', 'Emergency']];

/** Pick who by typing a name: people you know first, then everyone else.
 *  The note goes to them, the code goes to the patient, and nothing here says
 *  who the patient is. */
const NewReferral = ({ onClose }: { onClose: () => void }) => {
  const { view, act } = useCare();
  const { p } = useLang();
  const net = useNetwork();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [toId, setToId] = useState('');
  const [urgency, setUrgency] = useState<Urgency>('ROUTINE');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const found = findIdentifiers(note);
  const to = careDoctor(toId);
  const q = query.trim().toLowerCase();
  const hits = CARE_DOCTORS.filter((d) => d.id !== view.me.id && (!q || `${d.name.join(' ')} ${SPECIALTIES[d.specialty].join(' ')} ${d.title.join(' ')}`.toLowerCase().includes(q)));
  const groups: [string, CareDoctor[]][] = [
    ['Connected', hits.filter((d) => net.isConnected(d.id))],
    ['Following', hits.filter((d) => net.isFollowing(d.id) && !net.isConnected(d.id))],
    ['Outside your network', hits.filter((d) => !net.isFollowing(d.id) && !net.isConnected(d.id)).slice(0, q ? 20 : 6)],
  ];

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
    <Sheet title="Refer a patient" onClose={onClose} footer={to ? <button type="button" className="c-btn c-btn--primary c-btn--block" disabled={note.trim().length < 10 || found.length > 0} onClick={send}>Send to {p(to.name)}</button> : undefined}>
      {to ? (
        <div className="c-form">
          <div className="c-card c-head"><span><strong>{p(to.name)}</strong><br /><small className="c-sub">{p(to.title)}</small></span><button type="button" className="c-btn c-btn--soft" onClick={() => setToId('')}>Change</button></div>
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
      ) : (
        <div className="c-form">
          <div className="care-searchbar"><Search size={20} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Doctor's name or specialty" aria-label="Search doctors by name or specialty" /></div>
          {groups.map(([title, list]) => (list.length ? (
            <section key={title}>
              <h3 className="c-h2">{title}</h3>
              <ul className="ref-pick">{list.map((d) => <li key={d.id}><button type="button" onClick={() => setToId(d.id)}><span><strong>{p(d.name)}</strong><small>{p(d.title)}</small></span><DoctorChip status={view.presence[d.id].status} /></button></li>)}</ul>
            </section>
          ) : null))}
          {hits.length ? null : <p className="c-body">No doctor matches. Try part of the name, or a specialty such as heart.</p>}
        </div>
      )}
    </Sheet>
  );
};

export default NewReferral;
