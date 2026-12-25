import { useEffect, useMemo, useState } from 'react';
import { List, LocateFixed, Map as MapIcon, Phone, Search, X } from 'lucide-react';
import { DoctorCard } from '../care/CareCards';
import { CARE_DOCTORS, SPECIALTIES } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { locate, useHere } from '../../hooks/useHere';
import { useIsDesktop } from '../../hooks/useMediaQuery';
import { usePlaces } from '../../hooks/usePlaces';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { byAvailability } from '../../lib/careStatus';
import { roadKm } from '../../lib/geo';
import { DISTRICT_BN, LISTING_TYPES, TYPE_PLURAL, type ListingType } from '../../lib/directory';
import { track } from '../../lib/track';
import { FOCUS_NAME, KIND_NAME, matchesPlace, middleOf, takesEmergency, type Focus, type Place } from '../../lib/places';
import AreaPicker from '../care/AreaPicker';
import { PlaceCard, PlaceSheet } from './PlaceCard';
import { FINDER_TABS, type FinderTab } from './placeLook';
import PlacesMap from './PlacesMap';
import DirectoryDoctors from './DirectoryDoctors';

const STEP = 30;
const FOCI = Object.keys(FOCUS_NAME) as Focus[];

/** Real places around a person, no account needed. */
const PlacesFinder = ({ tab, onTab, focus: firstFocus = '' }: { tab: FinderTab; onTab: (tab: FinderTab) => void; focus?: Focus | '' }) => {
  const { t, p, n } = useLang();
  const { view } = useCare();
  const toast = useToast();
  const here = useHere();
  const isDesktop = useIsDesktop();
  const [query, setQuery] = useState('');
  const [district, setDistrict] = useState('');
  const [focus, setFocus] = useState<Focus | ''>(firstFocus);
  const [type, setType] = useState<ListingType | ''>('');
  const [only, setOnly] = useState({ isPublic: false, hasPhone: false, sos: false });
  const [shown, setShown] = useState(STEP);
  const [open, setOpen] = useState<Place>();
  const [onMap, setOnMap] = useState(false);
  const { list, failed, retry } = usePlaces(tab === 'pharmacies' ? 'pharmacies' : 'hospitals');

  const districts = useMemo(() => [...new Set(list?.map((x) => x.district))].sort(), [list]);
  const [lat, lng] = [here.lat, here.lng];
  const from = useMemo(() => {
    const inside = district ? list?.filter((x) => x.district === district) : undefined;
    return inside?.length ? middleOf(inside) : { lat, lng };
  }, [district, list, lat, lng]);
  const found = useMemo(() => (list ?? [])
    .filter((x) => (!type || x.type === type) && (!district || x.district === district) && (!focus || x.focus.includes(focus) || (focus && x.kind === 'college')) && (!only.isPublic || x.isPublic) && (!only.hasPhone || x.phones.length) && (!only.sos || takesEmergency(x)) && matchesPlace(x, query))
    .map((place) => ({ place, km: roadKm(from, place) }))
    .sort((a, b) => Number(Boolean(focus) && b.place.focus.includes(focus as Focus)) - Number(Boolean(focus) && a.place.focus.includes(focus as Focus)) || a.km - b.km),
  [list, type, district, focus, only, query, from]);
  const places = useMemo(() => found.map((x) => x.place), [found]);
  const doctors = useMemo(() => CARE_DOCTORS
    .filter((d) => !query || `${d.name.join(' ')} ${SPECIALTIES[d.specialty].join(' ')} ${d.chamber.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort(byAvailability(view.presence, { lat, lng })), [query, view.presence, lat, lng]);
  const names: Record<FinderTab, string> = { hospitals: t('Hospitals', 'হাসপাতাল'), doctors: t('Doctors', 'ডাক্তার'), pharmacies: t('Pharmacies', 'ফার্মেসি') };
  const find = async () => {
    const result = await locate(true);
    if (result === 'ok') setDistrict('');
    else toast(result === 'far' ? t('You seem to be outside Bangladesh. Pick a district instead', 'আপনি বাংলাদেশের বাইরে আছেন মনে হচ্ছে। একটি জেলা বেছে নিন') : t('Location is off. Pick a district instead', 'লোকেশন বন্ধ। একটি জেলা বেছে নিন'));
  };
  // One search is one count, not one for every letter typed.
  useEffect(() => {
    if (!query && !district && !type) return undefined;
    const wait = window.setTimeout(() => track({ e: 'map' }), 1500);
    return () => window.clearTimeout(wait);
  }, [query, district, type]);
  const openPlace = (x: Place) => { setOpen(x); if (x.slug) track({ e: 'place', key: x.slug }); };
  const toggle = (key: keyof typeof only, label: string) => <button type="button" className={`c-pill${only[key] ? ' is-on' : ''}`} aria-pressed={only[key]} onClick={() => setOnly({ ...only, [key]: !only[key] })}>{label}</button>;
  const isPlaces = tab !== 'doctors';

  return (
    <div className="finder">
      <div className={`finder-side${onMap && isPlaces && !isDesktop ? ' is-hidden' : ''}`}>
        <div className="finder-head">
          <div className="finder-seg" role="group" aria-label={t('What to find', 'কী খুঁজছেন')}>
            {FINDER_TABS.map((x) => <button key={x} type="button" aria-pressed={tab === x} onClick={() => { setShown(STEP); onTab(x); }}>{names[x]}</button>)}
          </div>
          <div className="care-searchbar">
            <Search size={20} aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(STEP); }} placeholder={isPlaces ? t('Name, area or district', 'নাম, এলাকা বা জেলা') : t('Name or specialty', 'নাম বা বিভাগ')} aria-label={t('Search', 'খুঁজুন')} />
            {query ? <button type="button" onClick={() => setQuery('')} aria-label={t('Clear', 'মুছুন')}><X size={18} /></button> : null}
          </div>
          <div className="finder-where">
            <button type="button" className="area-btn" onClick={find}><LocateFixed size={17} aria-hidden="true" /> {here.isExact ? t('Near me', 'আমার কাছে') : t('Use location', 'লোকেশন')}</button>
            {here.isExact ? null : <AreaPicker />}
            {tab === 'hospitals' && districts.length ? (
              <select className="area-btn finder-district" value={district} onChange={(e) => { setDistrict(e.target.value); setShown(STEP); }} aria-label={t('District', 'জেলা')}>
                <option value="">{t('All 64 districts', 'সব ৬৪ জেলা')}</option>{districts.map((d) => <option key={d} value={d}>{t(d, DISTRICT_BN[d] ?? d)}</option>)}
              </select>
            ) : null}
          </div>
          {tab === 'hospitals' ? (
            <div className="c-scroller" role="group" aria-label={t('Type of place', 'কী ধরনের জায়গা')}>
              {LISTING_TYPES.map((x) => <button key={x} type="button" className={`c-pill${type === x ? ' is-on' : ''}`} aria-pressed={type === x} onClick={() => { setType(type === x ? '' : x); setShown(STEP); }}>{p(TYPE_PLURAL[x])}</button>)}
            </div>
          ) : null}
          {tab === 'hospitals' ? (
            <div className="c-scroller">
              {toggle('sos', t('Emergency', 'জরুরি'))}{toggle('isPublic', t('Government', 'সরকারি'))}{toggle('hasPhone', t('Has a number', 'নম্বর আছে'))}
              {FOCI.map((f) => <button key={f} type="button" className={`c-pill${focus === f ? ' is-on' : ''}`} aria-pressed={focus === f} onClick={() => { setFocus(focus === f ? '' : f); setShown(STEP); }}>{p(FOCUS_NAME[f])}</button>)}
            </div>
          ) : tab === 'pharmacies' ? <div className="c-scroller">{toggle('hasPhone', t('Has a number', 'নম্বর আছে'))}</div> : null}
        </div>

        {isPlaces ? (
          <div className="finder-list" aria-busy={!list && !failed}>
            {failed ? <div className="c-empty"><h2>{t('The list did not load', 'তালিকা আসেনি')}</h2><p>{t('Check your connection and try again.', 'ইন্টারনেট দেখে আবার চেষ্টা করুন।')}</p><button type="button" className="c-btn c-btn--primary" onClick={retry}>{t('Try again', 'আবার চেষ্টা')}</button></div>
              : !list ? Array.from({ length: 6 }, (_, i) => <span key={i} className="skeleton skeleton--card" />)
                : (
                  <>
                    <p className="c-sub" role="status">{t(`${found.length} found, nearest first`, `${n(found.length)}টি পাওয়া গেছে, কাছেরটি আগে`)}</p>
                    {found.slice(0, shown).map(({ place, km }) => <PlaceCard key={place.id} place={place} km={km} isActive={open?.id === place.id} onOpen={openPlace} />)}
                    {found.length > shown ? <button type="button" className="c-btn c-btn--soft c-btn--block" onClick={() => setShown(shown + STEP)}>{t('Show more', 'আরও দেখুন')}</button> : null}
                    {found.length ? null : <div className="c-empty"><h2>{t('Nothing matches', 'কিছু মেলেনি')}</h2><p>{t('Try another district or fewer filters.', 'অন্য জেলা বা কম ফিল্টার দিয়ে দেখুন।')}</p></div>}
                    <p className="c-hint">{tab === 'hospitals'
                      ? t(`${KIND_NAME.general[0]}s, clinics and dentists in all 64 districts, but not all of them yet. Source: OpenStreetMap contributors and official pages. Mostly not verified, so call before you travel.`, '৬৪ জেলার হাসপাতাল, ক্লিনিক ও ডেন্টাল, তবে এখনো সবগুলো নয়। সূত্র: OpenStreetMap ও সরকারি পাতা। বেশির ভাগ যাচাই হয়নি, যাওয়ার আগে কল করুন।')
                      : t('Pharmacies in Dhaka city. Source: OpenStreetMap contributors. Not verified by us.', 'ঢাকা শহরের ফার্মেসি। সূত্র: OpenStreetMap। আমরা যাচাই করিনি।')}</p>
                  </>
                )}
          </div>
        ) : (
          <div className="finder-list">
            <DirectoryDoctors query={query} from={from} />
            <p className="c-sub">{t('Who is sitting now, nearest first. These doctors are samples.', 'এখন কে বসছেন, কাছেরজন আগে। এই ডাক্তাররা নমুনা।')}</p>
            {doctors.slice(0, shown).map((d) => <DoctorCard key={d.id} doctor={d} />)}
          </div>
        )}
      </div>
      {isPlaces && (isDesktop || onMap) ? <div className="finder-map"><PlacesMap places={places} here={from} active={open?.id} onPick={openPlace} /></div> : null}
      {isPlaces && !isDesktop ? <button type="button" className="finder-flip" onClick={() => setOnMap(!onMap)}>{onMap ? <List size={18} aria-hidden="true" /> : <MapIcon size={18} aria-hidden="true" />} {onMap ? t('List', 'তালিকা') : t('Map', 'মানচিত্র')}</button> : null}
      {tab === 'hospitals' && !isDesktop && !onMap ? <a className="finder-999" href="tel:999"><Phone size={18} aria-hidden="true" /> {t('999', '৯৯৯')}</a> : null}
      {open ? <PlaceSheet place={open} km={roadKm(from, open)} onClose={() => setOpen(undefined)} /> : null}
    </div>
  );
};

export default PlacesFinder;
