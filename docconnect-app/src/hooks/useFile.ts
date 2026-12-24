import { useEffect, useState } from 'react';
import { useCare } from '../context/careContext';
import { SAMPLE_FILES } from '../lib/samples';
import { useLang } from './usePrefs';

export interface OpenFile { url: string; name: string; isPdf: boolean; credit: string }
/** A stored file ready to show: undefined while it loads, null when it is gone. */
export const useFile = (id: string): OpenFile | null | undefined => {
  const { view, fileUrl } = useCare();
  const { p, t } = useLang();
  const [url, setUrl] = useState<string | null>();
  const sample = SAMPLE_FILES[id];
  const meta = view.uploads.find((x) => x.id === id);
  useEffect(() => {
    if (sample || !id) return;
    let live = true;
    fileUrl(id).then((u) => { if (live) setUrl(u ?? null); }, () => { if (live) setUrl(null); });
    return () => { live = false; };
  }, [id, sample, fileUrl]);
  if (!id) return null;
  if (sample) return { url: sample.url, name: p(sample.name), isPdf: false, credit: sample.credit };
  return url ? { url, name: meta?.name ?? t('Attached file', 'যুক্ত ফাইল'), isPdf: meta?.mime === 'application/pdf', credit: '' } : url === undefined ? undefined : null;
};
