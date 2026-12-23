import { useState } from 'react';
import { EyeOff } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';

/** A doctor's own note on a person, prescription or report. The server gives
 *  it back to nobody else, the patient included. */
const PrivateNote = ({ about }: { about: string }) => {
  const { t } = useLang();
  const { view, act } = useCare();
  const toast = useToast();
  const saved = view.notes.find((x) => x.about === about)?.text ?? '';
  const [text, setText] = useState(saved);
  const save = async () => { if (await act({ type: 'note.save', about, text })) toast(t('Private note saved', 'ব্যক্তিগত নোট রাখা হয়েছে')); };
  return (
    <section className="private-note">
      <label className="c-field"><span className="c-inline"><EyeOff size={16} aria-hidden="true" /> {t('Private note, only you see it', 'ব্যক্তিগত নোট, শুধু আপনি দেখবেন')}</span><textarea className="form-input" rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} /></label>
      {text.trim() === saved ? null : <button type="button" className="c-btn c-btn--soft" onClick={save}>{t('Save note', 'নোট রাখুন')}</button>}
    </section>
  );
};

export default PrivateNote;
