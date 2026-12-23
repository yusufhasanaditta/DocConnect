import { useState, type FormEvent } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../hooks/useToast';
import type { Renewal } from '../../lib/renewals';
import UploadField from '../health/UploadField';
import Sheet from './Sheet';

const RenewalSheet = ({ item, onClose }: { item?: Renewal; onClose: () => void }) => {
  const { update } = useAppState();
  const toast = useToast();
  const [name, setName] = useState(item?.name ?? '');
  const [expires, setExpires] = useState(item?.expires ?? '');
  const [fileId, setFileId] = useState(item?.fileId ?? '');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !expires) {
      setError(name.trim() ? 'Choose the expiry date printed on the document.' : 'Enter the document name.');
      document.getElementById(name.trim() ? 'rn-date' : 'rn-name')?.focus();
      return;
    }
    const saved: Renewal = { id: item?.id ?? crypto.randomUUID(), name: name.trim(), expires, fileId };
    update((s) => ({ renewals: item ? s.renewals.map((r) => (r.id === item.id ? saved : r)) : [...s.renewals, saved] }));
    toast(item ? 'Document updated' : 'Document added');
    onClose();
  };

  return (
    <Sheet
      title={item ? 'Edit document' : 'Add a document'}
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
        <UploadField value={fileId} onChange={(id, file) => { setFileId(id); if (!name.trim()) setName(file.slice(0, 60)); }} />
        {error ? <p id="rn-error" className="field-error" role="alert">{error}</p> : null}
      </form>
    </Sheet>
  );
};

export default RenewalSheet;
