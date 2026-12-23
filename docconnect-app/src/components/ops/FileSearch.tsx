import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { PatientFile } from '../../lib/clinicTypes';
import FileForm from './FileForm';

/** Finds a patient card by phone, name or card code, or starts a new one. */
const FileSearch = ({ picked, onPick, canAdd = true }: { picked?: PatientFile; onPick: (file?: PatientFile) => void; canAdd?: boolean }) => {
  const { t, n } = useLang();
  const { view, org } = useOps();
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const q = query.trim().toLowerCase();
  const found = q.length < 2 ? [] : view.files.filter((f) => f.orgId === org.id && `${f.phone} ${f.name} ${f.code}`.toLowerCase().includes(q)).slice(0, 6);
  if (picked) return <div className="found"><button type="button" aria-pressed="true" onClick={() => onPick(undefined)}><span><strong>{picked.name}</strong><small>{n(picked.phone)}{picked.birthYear ? `, ${n(new Date().getFullYear() - picked.birthYear)} ${t('years', 'বছর')}` : ''}{picked.blood ? `, ${picked.blood}` : ''}</small></span><small>{t('Change', 'বদলান')}</small></button></div>;
  return (
    <div className="c-form">
      <label className="c-field"><span>{t('Find by phone, name or card', 'ফোন, নাম বা কার্ড দিয়ে খুঁজুন')}</span><input className="form-input" type="search" value={query} onChange={(e) => { setQuery(e.target.value); setAdding(false); }} placeholder="017..." autoComplete="off" /></label>
      {found.length ? <div className="found">{found.map((f) => <button key={f.id} type="button" onClick={() => onPick(f)}><span><strong>{f.name}</strong><small>{n(f.phone)}, {f.code}</small></span></button>)}</div> : null}
      {canAdd && q.length >= 2 && !adding ? <button type="button" className="c-btn c-btn--soft" onClick={() => setAdding(true)}><UserPlus size={17} aria-hidden="true" /> {found.length ? t('Someone else, new card', 'অন্য কেউ, নতুন কার্ড') : t('Not found. Register now', 'পাওয়া যায়নি। নিবন্ধন করুন')}</button> : null}
      {adding ? <FileForm phone={/^\d+$/.test(q) ? q : ''} onSaved={(f) => { setAdding(false); setQuery(''); onPick(f); }} /> : null}
    </div>
  );
};

export default FileSearch;
