import { useEffect } from 'react';
import { titleFor } from '../lib/pageTitle';
import { useLang } from './usePrefs';

export const useTitle = (own: string) => {
  const { lang } = useLang();
  useEffect(() => { document.title = titleFor(`${own} | ${lang === 'bn' ? 'ডককানেক্ট' : 'DocConnect'}`, lang === 'en'); }, [own, lang]);
};
