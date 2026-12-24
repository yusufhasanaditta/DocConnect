import { useEffect, useState } from 'react';
import { FileText, ZoomIn } from 'lucide-react';
import { useFile } from '../../hooks/useFile';
import { useLang } from '../../hooks/usePrefs';
import Viewer, { type Mark, type Shot } from './Viewer';

interface FileViewProps { id: string; label?: string; marks?: Mark[]; onMark?: (at: { x: number; y: number }) => void }

/** A stored picture or PDF, opened in the viewer. In the demo these live in
 *  memory, so one from an earlier visit can be gone; that is said, not hidden. */
const FileView = ({ id, label, marks, onMark }: FileViewProps) => {
  const { t, n } = useLang();
  const file = useFile(id);
  const [shots, setShots] = useState<Shot[]>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => () => shots?.forEach((s) => { if (s.save) URL.revokeObjectURL(s.url); }), [shots]);
  if (file === undefined) return <span className="skeleton skeleton--card" />;
  if (!file) return <p className="c-sub">{t('The original file is no longer on this device.', 'মূল ফাইলটি আর এই ডিভাইসে নেই।')}</p>;
  const name = label ?? file.name;
  const openPdf = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const { pdfPages } = await import('../../lib/pdfPages');
      const pages = await pdfPages(file.url);
      setShots(pages.map((url, i) => ({ url, save: file.url, name: `${name}, ${t(`page ${i + 1}`, `পৃষ্ঠা ${n(i + 1)}`)}` })));
    } catch { setFailed(true); } finally { setBusy(false); }
  };
  return (
    <div className="file-view">
      {file.isPdf
        ? <button type="button" className="c-btn c-btn--soft" disabled={busy} onClick={openPdf}><FileText size={18} aria-hidden="true" /> {busy ? t('Opening', 'খুলছে') : t('Open the PDF', 'পিডিএফ খুলুন')}</button>
        : <button type="button" className="file-photo" onClick={() => setShots([{ url: file.url, name }])}><img src={file.url} alt={name} loading="lazy" /><span><ZoomIn size={16} aria-hidden="true" /> {t('Open', 'খুলুন')}</span></button>}
      {failed ? <p className="field-error" role="alert">{t('This PDF would not open here.', 'পিডিএফটি এখানে খোলা যায়নি।')} <a href={file.url} target="_blank" rel="noreferrer">{t('Open it in the browser', 'ব্রাউজারে খুলুন')}</a></p> : null}
      {file.credit ? <p className="c-hint">{t('Sample picture for the demo, not this patient.', 'ডেমোর নমুনা ছবি, এই রোগীর নয়।')} {file.credit}</p> : null}
      {marks?.length ? <ol className="mark-list">{marks.map((m, i) => <li key={i}>{m.text}</li>)}</ol> : null}
      {shots?.length ? <Viewer shots={shots} credit={file.credit} marks={marks} onMark={onMark} onClose={() => setShots(undefined)} /> : null}
    </div>
  );
};

export default FileView;
