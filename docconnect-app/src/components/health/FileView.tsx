import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';

/** A stored picture or PDF. In the demo these live in memory, so one from an
 *  earlier visit can be gone; that is said rather than shown as broken. */
const FileView = ({ id }: { id: string }) => {
  const { t } = useLang();
  const { view, fileUrl } = useCare();
  const [url, setUrl] = useState<string | null>();
  const meta = view.uploads.find((x) => x.id === id);
  useEffect(() => {
    let live = true;
    fileUrl(id).then((u) => { if (live) setUrl(u ?? null); }, () => { if (live) setUrl(null); });
    return () => { live = false; };
  }, [id, fileUrl]);
  if (url === undefined) return <span className="skeleton skeleton--card" />;
  if (!url) return <p className="c-sub">{t('The original file is no longer on this device.', 'মূল ফাইলটি আর এই ডিভাইসে নেই।')}</p>;
  return meta?.mime === 'application/pdf'
    ? <a className="c-btn c-btn--soft" href={url} target="_blank" rel="noreferrer"><FileText size={18} aria-hidden="true" /> {t('Open the PDF', 'পিডিএফ খুলুন')}</a>
    : <a href={url} target="_blank" rel="noreferrer" className="file-photo"><img src={url} alt={meta?.name ?? t('Attached photo', 'যুক্ত ছবি')} /></a>;
};

export default FileView;
