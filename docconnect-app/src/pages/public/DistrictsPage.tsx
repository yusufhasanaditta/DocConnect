import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDirectory } from '../../hooks/useDirectory';
import { useLang } from '../../hooks/usePrefs';
import { useTitle } from '../../hooks/useTitle';
import { DISTRICTS, districtName, slugify } from '../../lib/directory';
import { Loading, Nothing } from './Bits';

const DistrictsPage = () => {
  const { t, p, n } = useLang();
  const { data, failed, isDone, retry } = useDirectory();
  useTitle(t('Hospitals and clinics in Bangladesh by district', 'জেলা অনুযায়ী বাংলাদেশের হাসপাতাল ও ক্লিনিক'));
  const counts = useMemo(() => { const m = new Map<string, number>(); for (const x of data?.places ?? []) m.set(x.district, (m.get(x.district) ?? 0) + 1); return m; }, [data]);
  if (!data) return isDone ? <Nothing failed={failed} retry={retry} /> : <Loading />;
  return (
    <>
      <h1>{t('Hospitals and clinics by district', 'জেলা অনুযায়ী হাসপাতাল ও ক্লিনিক')}</h1>
      <p className="pub-lead">{t(`${data.places.length.toLocaleString('en-IN')} real places from open public sources, in all 64 districts. Many small clinics are still missing.`, `উন্মুক্ত সূত্র থেকে ৬৪ জেলার ${n(data.places.length.toLocaleString('en-IN'))}টি আসল জায়গা। অনেক ছোট ক্লিনিক এখনো বাকি।`)}</p>
      <ul className="pub-districts">{DISTRICTS.map((d) => <li key={d}><Link to={`/places/${slugify(d)}`}><strong>{p(districtName(d))}</strong><span>{n(counts.get(d) ?? 0)}</span></Link></li>)}</ul>
    </>
  );
};

export default DistrictsPage;
