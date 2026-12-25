import { BadgeCheck, MapPin, Navigation, Phone } from 'lucide-react';
import { createElement } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';
import { SOURCES, TYPE_NAME } from '../../lib/directory';
import { directionsUrl, kmLabel } from '../../lib/geo';
import { FOCUS_NAME, KIND_NAME, mapLink, takesEmergency, type Place } from '../../lib/places';
import { placeIcon, placeName } from './placeLook';
import { Chip } from '../care/CareBits';
import Sheet from '../doctor/Sheet';

/** A dental clinic says so, and a hospital says which kind it is. */
const kindName = (x: Place) => (x.type === 'hospital' || x.type === 'pharmacy' ? KIND_NAME[x.kind] : TYPE_NAME[x.type]);
const where = (x: Place) => x.address || [x.upazila, x.district].filter(Boolean).join(', ');

/** The icon itself, chosen by what the place is. */
const PlaceIcon = ({ place, size }: { place: Place; size: number }) => createElement(placeIcon(place), { size, 'aria-hidden': true });

export const PlaceCard = ({ place: x, km, isActive, onOpen }: { place: Place; km: number; isActive?: boolean; onOpen: (x: Place) => void }) => {
  const { t, p, n, lang } = useLang();
  return (
    <article className={`place${isActive ? ' is-active' : ''}`}>
      <button type="button" className="place-main" onClick={() => onOpen(x)}>
        <span className={`place-icon place-icon--${x.kind}`}><PlaceIcon place={x} size={22} /></span>
        <span className="place-text">
          <strong>{placeName(x, lang)}{x.isVerified ? <BadgeCheck className="place-ok" size={16} role="img" aria-label={t('Verified', 'যাচাই করা')} /> : null}</strong>
          <small>{p(kindName(x))}{x.isPublic ? `, ${t('government', 'সরকারি')}` : ''}</small>
          <small className="place-where"><MapPin size={13} aria-hidden="true" /> {n(kmLabel(km))} {t('km', 'কিমি')}{where(x) ? `, ${where(x)}` : ''}</small>
        </span>
      </button>
      {x.phones[0]
        ? <a className="place-call" href={`tel:${x.phones[0]}`} aria-label={t(`Call ${x.name}`, `${placeName(x, lang)} কল করুন`)}><Phone size={19} aria-hidden="true" /></a>
        : <a className="place-call place-call--go" href={directionsUrl(x)} target="_blank" rel="noreferrer" aria-label={t(`Directions to ${x.name}`, `${placeName(x, lang)} যাওয়ার পথ`)}><Navigation size={19} aria-hidden="true" /></a>}
    </article>
  );
};

export const PlaceSheet = ({ place: x, km, onClose }: { place: Place; km: number; onClose: () => void }) => {
  const { t, p, n, lang, dateOf } = useLang();
  return (
    <Sheet
      title={placeName(x, lang)} onClose={onClose}
      footer={
        <div className="two-col">
          <a className="c-btn c-btn--soft" href={directionsUrl(x)} target="_blank" rel="noreferrer"><Navigation size={18} aria-hidden="true" /> {t('Directions', 'পথ দেখুন')}</a>
          {x.phones[0] ? <a className="c-btn c-btn--primary" href={`tel:${x.phones[0]}`}><Phone size={18} aria-hidden="true" /> {t('Call', 'কল')} {n(x.phones[0])}</a> : <a className="c-btn c-btn--danger" href="tel:999"><Phone size={18} aria-hidden="true" /> {t('Emergency 999', 'জরুরি ৯৯৯')}</a>}
        </div>
      }
    >
      <div className="place-sheet">
        {lang === 'en' && x.nameBn ? <p className="c-sub" lang="bn">{x.nameBn}</p> : null}
        <div className="c-chips">
          <Chip tone="video" label={p(kindName(x))} />
          {x.isPublic ? <Chip tone="now" label={t('Government', 'সরকারি')} /> : null}
          {takesEmergency(x) ? <Chip tone="full" label={t('Emergency', 'জরুরি বিভাগ')} /> : null}
          {x.isOpenAlways ? <Chip tone="now" label={t('Open 24 hours', '২৪ ঘণ্টা খোলা')} /> : null}
          {x.isVerified ? <Chip tone="now" label={t('Verified', 'যাচাই করা')} /> : <Chip tone="busy" label={t('Not verified', 'যাচাই হয়নি')} />}
        </div>
        <dl className="place-facts">
          <div><dt>{t('Address', 'ঠিকানা')}</dt><dd>{where(x) || t('Not listed', 'তালিকায় নেই')}</dd></div>
          <div><dt>{t('Distance', 'দূরত্ব')}</dt><dd>{n(kmLabel(km))} {t('km by road, about', 'কিমি, আনুমানিক')}</dd></div>
          {x.kind === 'pharmacy' ? null : <div><dt>{t('Known for', 'যে বিষয়ে')}</dt><dd>{x.focus.length ? x.focus.map((f) => p(FOCUS_NAME[f])).join(', ') : t('Departments not listed. Call before you travel.', 'বিভাগের তালিকা নেই। যাওয়ার আগে কল করুন।')}</dd></div>}
          <div><dt>{t('Phone', 'ফোন')}</dt><dd>{x.phones.length ? x.phones.map((f) => <a key={f} href={`tel:${f}`}>{n(f)}</a>) : t('No public number found', 'কোনো প্রকাশ্য নম্বর পাওয়া যায়নি')}</dd></div>
        </dl>
        {x.slug ? <Link className="c-btn c-btn--soft" to={`/place/${x.slug}`}>{t('Open the full page', 'পুরো পাতা দেখুন')}</Link> : null}
        <p className="c-hint">
          {x.source === 'list' && x.from === 'osm' ? t('Number from the UK government list of hospitals in Bangladesh. ', 'নম্বরটি যুক্তরাজ্য সরকারের বাংলাদেশের হাসপাতাল তালিকা থেকে। ') : null}
          {t('Details from ', 'তথ্যসূত্র ')}<a href={mapLink(x)} target="_blank" rel="noreferrer">{SOURCES[x.from]?.name ?? 'OpenStreetMap'}</a>{t(`, as of ${dateOf(x.collected, { day: 'numeric', month: 'long', year: 'numeric' })}. ${x.isClaimed ? 'The owner keeps this page.' : 'This place has not joined DocConnect and we have not called to check.'}`, `, ${dateOf(x.collected, { day: 'numeric', month: 'long', year: 'numeric' })} পর্যন্ত। ${x.isClaimed ? 'মালিক নিজেই এই পাতা দেখাশোনা করেন।' : 'প্রতিষ্ঠানটি ডককানেক্টে যুক্ত নয়, আমরা ফোন করে যাচাই করিনি।'}`)}
        </p>
      </div>
    </Sheet>
  );
};
