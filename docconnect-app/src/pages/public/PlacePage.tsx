import { BadgeCheck, Navigation, Phone } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import PlacesMap from '../../components/places/PlacesMap';
import { placeName } from '../../components/places/placeLook';
import { useDirectory } from '../../hooks/useDirectory';
import { useLang } from '../../hooks/usePrefs';
import { useTitle } from '../../hooks/useTitle';
import { SOURCES, TYPE_NAME, districtName, fieldName, slugify } from '../../lib/directory';
import { directionsUrl } from '../../lib/geo';
import { FOCUS_NAME, KIND_NAME, mapLink, takesEmergency, type Place, type PublicDirectory } from '../../lib/places';
import { track } from '../../lib/track';
import { Facts, Loading, Nothing, Trail, Unclaimed } from './Bits';

const noop = () => undefined;

const PlaceView = ({ place: x, data }: { place: Place; data: PublicDirectory }) => {
  const { t, p, n, lang, dateOf } = useLang();
  const name = placeName(x, lang);
  const district = p(districtName(x.district));
  const doctors = data.doctors.filter((d) => d.places.includes(x.id));
  useTitle(`${name}, ${district}`);
  useEffect(() => { track({ e: 'place', key: x.slug }); }, [x.slug]);
  const kind = p(x.type === 'hospital' || x.type === 'pharmacy' ? KIND_NAME[x.kind] : TYPE_NAME[x.type]);
  return (
    <>
      <Trail steps={[[t('All districts', 'সব জেলা'), '/places'], [district, `/places/${slugify(x.district)}`]]} name={name} />
      <div className="pub-split">
        <div>
          <h1>{name}{x.isVerified ? <BadgeCheck className="place-ok" size={24} role="img" aria-label={t('Verified', 'যাচাই করা')} /> : null}</h1>
          {x.nameBn && x.nameBn !== x.name ? <p className="pub-other" lang={lang === 'bn' ? 'en' : 'bn'}>{lang === 'bn' ? x.name : x.nameBn}</p> : null}
          <div className="c-chips">
            <Chip tone="video" label={kind} />
            {x.isPublic ? <Chip tone="now" label={t('Government', 'সরকারি')} /> : null}
            {takesEmergency(x) ? <Chip tone="full" label={t('Emergency', 'জরুরি বিভাগ')} /> : null}
            {x.isVerified ? <Chip tone="now" label={t('Verified', 'যাচাই করা')} /> : <Chip tone="busy" label={t('Not verified', 'যাচাই হয়নি')} />}
          </div>
          <div className="pub-acts">
            {x.phones[0] ? <a className="c-btn c-btn--primary" href={`tel:${x.phones[0]}`}><Phone size={18} aria-hidden="true" /> {t('Call', 'কল')} {n(x.phones[0])}</a> : null}
            <a className="c-btn c-btn--soft" href={directionsUrl(x)} target="_blank" rel="noreferrer"><Navigation size={18} aria-hidden="true" /> {t('Directions', 'পথ দেখুন')}</a>
          </div>
          <Facts rows={[
            [t('Address', 'ঠিকানা'), [x.address, x.upazila, district].filter(Boolean).join(', ')],
            [t('Phone', 'ফোন'), x.phones.length ? x.phones.map((f) => <a key={f} href={`tel:${f}`}>{n(f)}</a>) : t('No public number found', 'কোনো প্রকাশ্য নম্বর পাওয়া যায়নি')],
            ...(x.hours ? [[t('Hours', 'সময়'), x.hours] as [string, string]] : []),
            ...(x.website ? [[t('Website', 'ওয়েবসাইট'), <a key="w" href={x.website} target="_blank" rel="noreferrer nofollow">{x.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>] as [string, ReactNode]] : []),
            [t('Known for', 'যে বিষয়ে'), x.focus.length ? x.focus.map((f) => p(FOCUS_NAME[f])).join(', ') : t('Departments not listed', 'বিভাগের তালিকা নেই')],
          ]} />
        </div>
        <div className="pub-map"><PlacesMap places={[x]} here={x} active={x.id} onPick={noop} /></div>
      </div>
      {x.isClaimed ? <p className="c-hint">{t('The owner keeps this page up to date.', 'মালিক নিজেই এই পাতা ঠিক রাখেন।')}</p> : <Unclaimed to={`place=${x.slug}`} />}
      {doctors.length ? (
        <section>
          <h2>{t(`Doctors listed here (${doctors.length})`, `এখানকার ডাক্তার (${n(doctors.length)})`)}</h2>
          <p className="c-sub">{t('From the hospital’s own public pages. Ask the hospital who sits when.', 'হাসপাতালের নিজের পাতা থেকে নেওয়া। কে কখন বসেন, হাসপাতালে জেনে নিন।')}</p>
          <ul className="pub-links">{doctors.map((d) => <li key={d.id}><Link to={`/doctor/${d.slug}`}><strong>{d.name}</strong><small>{[d.post, d.department || p(fieldName(d.specialty))].filter(Boolean).join(', ')}</small></Link></li>)}</ul>
        </section>
      ) : null}
      <p className="c-hint">{t('Source: ', 'সূত্র: ')}<a href={mapLink(x)} target="_blank" rel="noreferrer">{SOURCES[x.from]?.name ?? 'DocConnect'}</a>, {dateOf(x.collected, { day: 'numeric', month: 'long', year: 'numeric' })}. {x.isClaimed ? null : t('We have not called to check. Call before you travel.', 'আমরা ফোন করে যাচাই করিনি। যাওয়ার আগে কল করুন।')}</p>
    </>
  );
};

const PlacePage = () => {
  const { slug = '' } = useParams();
  const { data, failed, isDone, retry } = useDirectory(`/place/${slug}`);
  const place = data?.places.find((x) => x.slug === slug);
  if (data && place) return <PlaceView place={place} data={data} />;
  return isDone ? <Nothing failed={failed} retry={retry} /> : <Loading />;
};

export default PlacePage;
