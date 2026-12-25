import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { placeName } from '../../components/places/placeLook';
import { useDirectory } from '../../hooks/useDirectory';
import { useLang } from '../../hooks/usePrefs';
import { useTitle } from '../../hooks/useTitle';
import { DISTRICTS, LISTING_TYPES, TYPE_NAME, TYPE_PLURAL, districtName, slugify, type ListingType } from '../../lib/directory';
import { Loading, Nothing, Trail } from './Bits';

const STEP = 60;

const DistrictPage = () => {
  const { district: slug = '' } = useParams();
  const { t, p, n, lang } = useLang();
  const { data, failed, isDone, retry } = useDirectory();
  const [type, setType] = useState<ListingType | ''>('');
  const [shown, setShown] = useState(STEP);
  const district = DISTRICTS.find((d) => slugify(d) === slug);
  const name = district ? p(districtName(district)) : '';
  useTitle(t(`Hospitals and clinics in ${name}`, `${name} জেলার হাসপাতাল ও ক্লিনিক`));
  const all = useMemo(() => (data?.places ?? []).filter((x) => x.district === district).sort((a, b) => LISTING_TYPES.indexOf(a.type as ListingType) - LISTING_TYPES.indexOf(b.type as ListingType) || a.name.localeCompare(b.name)), [data, district]);
  if (!data || !district) return isDone || !district ? <Nothing failed={failed} retry={retry} /> : <Loading />;
  const list = type ? all.filter((x) => x.type === type) : all;
  return (
    <>
      <Trail steps={[[t('All districts', 'সব জেলা'), '/places']]} name={name} />
      <h1>{t(`Hospitals and clinics in ${name}`, `${name} জেলার হাসপাতাল ও ক্লিনিক`)}</h1>
      <p className="pub-lead">{t(`${all.length} places from open public sources. The list is not complete, and most are not verified, so call before you travel.`, `উন্মুক্ত সূত্র থেকে ${n(all.length)}টি জায়গা। তালিকা সম্পূর্ণ নয়, বেশির ভাগ যাচাই হয়নি, যাওয়ার আগে কল করুন।`)}</p>
      <div className="c-scroller" role="group" aria-label={t('Type of place', 'কী ধরনের জায়গা')}>
        {LISTING_TYPES.map((x) => { const count = all.filter((y) => y.type === x).length; return count ? <button key={x} type="button" className={`c-pill${type === x ? ' is-on' : ''}`} aria-pressed={type === x} onClick={() => { setType(type === x ? '' : x); setShown(STEP); }}>{p(TYPE_PLURAL[x])} {n(count)}</button> : null; })}
      </div>
      <ul className="pub-links">{list.slice(0, shown).map((x) => <li key={x.id}><Link to={`/place/${x.slug}`}><strong>{placeName(x, lang)}</strong><small>{[p(TYPE_NAME[x.type as ListingType]), x.upazila, x.phones[0] && n(x.phones[0])].filter(Boolean).join(', ')}</small></Link></li>)}</ul>
      {list.length > shown ? <button type="button" className="c-btn c-btn--soft c-btn--block" onClick={() => setShown(shown + STEP)}>{t('Show more', 'আরও দেখুন')}</button> : null}
    </>
  );
};

export default DistrictPage;
