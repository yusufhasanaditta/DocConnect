import { useState, type FormEvent } from 'react';
import Sheet from './Sheet';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import type { Renewal } from '../../lib/renewals';

const RenewalSheet = ({ item, onClose }: { item?: Renewal; onClose: () => void }) => {
  const { update } = useAppState();
  const toast = useToast();
  const [name, setName] = useState(item?.name ?? '');
  const [expires, setExpires] = useState(item?.expires ?? '');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !expires) {
      setError(name.trim() ? 'Choose the expiry date printed on the document.' : 'Enter the document name.');
      document.getElementById(name.trim() ? 'rn-date' : 'rn-name')?.focus();
      return;
    }
    const saved = { id: item?.id ?? crypto.randomUUID(), name: name.trim(), expires };
    update((s) => ({ renewals: item ? s.renewals.map((r) => (r.id === item.id ? saved : r)) : [...s.renewals, saved] }));
    toast(item ? 'Expiry date updated' : 'Document added');
    onClose();
  };

  return (
    <Sheet
      title={item ? 'Edit expiry date' : 'Add a document'}
      onClose={onClose}
      footer={<button type="submit" form="renewal-form" className="btn-primary">Save</button>}
    >
      <form id="renewal-form" className="sheet-form" onSubmit={submit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="rn-name">Document</label>
          <input id="rn-name" className="form-input" maxLength={60} placeholder="e.g. BLS certificate" value={name} onChange={(e) => setName(e.target.value)} readOnly={item?.id === 'bmdc'} aria-describedby={error ? 'rn-error' : undefined} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="rn-date">Expires on</label>
          <input id="rn-date" type="date" className="form-input" value={expires} onChange={(e) => setExpires(e.target.value)} aria-describedby={error ? 'rn-error' : undefined} />
          <p className="field-hint">Copy the date from the document. We do not check it with the issuer.</p>
        </div>
        {error ? <p id="rn-error" className="field-error" role="alert">{error}</p> : null}
      </form>
    </Sheet>
  );
};

export default RenewalSheet;
