import { FAQ } from '../../data/landing';
import { useLang } from '../../hooks/usePrefs';
import { useTitle } from '../../hooks/useTitle';

const FaqPage = () => {
  const { t, p } = useLang();
  useTitle(t('Questions about DocConnect', 'ডককানেক্ট নিয়ে প্রশ্ন'));
  return <><h1>{t('Questions', 'প্রশ্ন ও উত্তর')}</h1>{FAQ.map(({ q, a }) => <section key={q[0]}><h2>{p(q)}</h2><p>{p(a)}</p></section>)}</>;
};

export default FaqPage;
