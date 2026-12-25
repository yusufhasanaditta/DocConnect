import { BadgeCheck, MapPin } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { placeName } from '../../components/places/placeLook';
import { useDirectory } from '../../hooks/useDirectory';
import { useLang } from '../../hooks/usePrefs';
import { useTitle } from '../../hooks/useTitle';
import { SOURCES, districtName, fieldName, type PublicDoctor } from '../../lib/directory';
import type { PublicDirectory } from '../../lib/places';
import { track } from '../../lib/track';
import { Facts, Loading, Nothing, Trail, Unclaimed } from './Bits';

const DoctorView = ({ doctor: d, data }: { doctor: PublicDoctor; data: PublicDirectory }) => {
  const { t, p, lang, dateOf } = useLang();
  const places = data.places.filter((x) => d.places.includes(x.id));
  const name = lang === 'bn' && d.nameBn ? d.nameBn : d.name;
  useTitle([name, places[0] && placeName(places[0], lang)].filter(Boolean).join(', '));
  useEffect(() => { track({ e: 'doctor', key: d.slug }); if (d.specialty) track({ e: 'specialty', key: d.specialty }); }, [d.slug, d.specialty]);
  const none = t('Not published by the source', 'সূত্রে দেওয়া নেই');
  return (
    <>
      <Trail steps={[[t('Doctors', 'ডাক্তার'), '/nearby?show=doctors']]} name={name} />
      <h1>{name}{d.isVerified ? <BadgeCheck className="place-ok" size={24} role="img" aria-label={t('Verified', 'যাচাই করা')} /> : null}</h1>
      <p className="pub-other">{[d.post, d.department].filter(Boolean).join(', ')}</p>
      <Facts rows={[
        [t('Field', 'বিষয়'), d.specialty ? p(fieldName(d.specialty)) : none],
        [t('Degrees', 'ডিগ্রি'), d.degrees || none],
        [t('BMDC number', 'বিএমডিসি নম্বর'), d.bmdc || none],
        [t('Fee and hours', 'ফি ও সময়'), t('Not known. Ask the hospital.', 'জানা নেই। হাসপাতালে জিজ্ঞাসা করুন।')],
      ]} />
      {places.length ? (
        <section><h2>{t('Works at', 'যেখানে কাজ করেন')}</h2>
          <ul className="pub-links">{places.map((x) => <li key={x.id}><Link to={`/place/${x.slug}`}><strong>{placeName(x, lang)}</strong><small><MapPin size={13} aria-hidden="true" /> {[x.upazila, p(districtName(x.district))].filter(Boolean).join(', ')}</small></Link></li>)}</ul>
        </section>
      ) : null}
      {d.isClaimed ? <p className="c-hint">{t('The doctor keeps this page up to date.', 'ডাক্তার নিজেই এই পাতা ঠিক রাখেন।')}</p> : <Unclaimed to={`doctor=${d.slug}`} isDoctor />}
      <p className="c-hint">{t('Source: ', 'সূত্র: ')}{d.sourceUrl ? <a href={d.sourceUrl} target="_blank" rel="noreferrer">{SOURCES[d.source]?.name ?? d.source}</a> : SOURCES[d.source]?.name}, {dateOf(d.collected, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
    </>
  );
};

const DoctorPage = () => {
  const { slug = '' } = useParams();
  const { data, failed, isDone, retry } = useDirectory(`/doctor/${slug}`);
  const doctor = data?.doctors.find((x) => x.slug === slug);
  if (data && doctor) return <DoctorView doctor={doctor} data={data} />;
  return isDone ? <Nothing failed={failed} retry={retry} /> : <Loading />;
};

export default DoctorPage;
