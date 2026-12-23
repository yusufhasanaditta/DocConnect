import { useState, type ChangeEvent } from 'react';
import { FileUp } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { errorText } from '../../lib/careErrors';
import { shrinkPhoto } from '../../lib/readPaper';
import FileView from './FileView';

/** One picture or PDF. Photos are made smaller before they are sent. */
const UploadField = ({ value, onChange, label }: { value: string; onChange: (id: string, name: string) => void; label?: string }) => {
  const { t, p } = useLang();
  const { upload } = useCare();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    const name = file.name.replace(/\.[^.]+$/, '');
    try {
      const isPhoto = file.type.startsWith('image/');
      onChange(await upload(isPhoto ? await shrinkPhoto(file) : file, `${name}${isPhoto ? '.jpg' : '.pdf'}`), name);
    } catch (x) { setError(p(errorText(x))); } finally { setBusy(false); }
  };
  return (
    <div className="c-form upload-field">
      {value ? <FileView key={value} id={value} /> : null}
      <label className="c-btn c-btn--soft c-btn--block upload-btn"><FileUp size={18} aria-hidden="true" /> {busy ? t('Uploading', 'আপলোড হচ্ছে') : value ? t('Replace the file', 'ফাইল বদলান') : label ?? t('Upload a PDF or photo', 'পিডিএফ বা ছবি দিন')}<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" disabled={busy} onChange={pick} /></label>
      <p className="c-hint">{t('PDF, JPG, PNG or WebP, up to 3 MB.', 'পিডিএফ, জেপিজি, পিএনজি বা ওয়েবপি, ৩ এমবি পর্যন্ত।')}</p>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
    </div>
  );
};

export default UploadField;
