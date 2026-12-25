import { useEffect, useMemo, useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';
import { fieldName } from '../../lib/directory';
import { roadKm, type Spot } from '../../lib/geo';
import { loadDirectory, type PublicDirectory } from '../../lib/places';
import { track } from '../../lib/track';

const STEP = 12;

/** Real doctors from official staff pages. They have not joined, so there is
 *  nothing to book here: only where they work. */
const DirectoryDoctors = ({ query, from }: { query: string; from: Spot }) => {
  const { t, p, n } = useLang();
  const [data, setData] = useState<PublicDirectory>();
  const [shown, setShown] = useState(STEP);
  useEffect(() => { let live = true; loadDirectory().then((d) => { if (live) setData(d); }, () => undefined); return () => { live = false; }; }, []);
  const { lat, lng } = from;
  const found = useMemo(() => {
    const places = new Map(data?.places.map((x) => [x.id, x]));
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return (data?.doctors ?? []).map((doctor) => { const place = places.get(doctor.places[0]); return { doctor, place, km: place ? roadKm({ lat, lng }, place) : Infinity }; })
      .filter(({ doctor: d, place }) => { const text = `${d.name} ${d.nameBn} ${d.department} ${d.post} ${fieldName(d.specialty).join(' ')} ${place?.name ?? ''} ${place?.district ?? ''}`.toLowerCase(); return words.every((w) => text.includes(w)); })
      .sort((a, b) => a.km - b.km);
  }, [data, query, lat, lng]);
  if (!found.length) return null;
  return (
    <>
      <p className="c-sub" role="status">{t(`${found.length} doctors from official hospital pages. They have not joined DocConnect, so ask the hospital about their hours.`, `হাসপাতালের সরকারি পাতা থেকে ${n(found.length)} জন ডাক্তার। তাঁরা ডককানেক্টে যুক্ত নন, সময় জানতে হাসপাতালে কথা বলুন।`)}</p>
      {found.slice(0, shown).map(({ doctor: d, place }) => (
        <article key={d.id} className="place">
          <Link className="place-main" to={`/doctor/${d.slug}`} onClick={() => track({ e: 'doctor', key: d.slug })}>
            <span className="place-icon"><Stethoscope size={22} aria-hidden="true" /></span>
            <span className="place-text"><strong>{d.name}</strong><small>{[d.post, d.department || p(fieldName(d.specialty))].filter(Boolean).join(', ')}</small>{place ? <small className="place-where">{place.name}</small> : null}</span>
          </Link>
        </article>
      ))}
      {found.length > shown ? <button type="button" className="c-btn c-btn--soft c-btn--block" onClick={() => setShown(shown + STEP * 2)}>{t('Show more', 'আরও দেখুন')}</button> : null}
      <h2 className="finder-h">{t('Sample doctors you can try booking with', 'বুকিং করে দেখার জন্য নমুনা ডাক্তার')}</h2>
    </>
  );
};

export default DirectoryDoctors;
