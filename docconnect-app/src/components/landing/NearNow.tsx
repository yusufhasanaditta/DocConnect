import { Suspense, createElement, lazy, useMemo, useState } from 'react';
import { ArrowRight, LocateFixed, Navigation, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AREAS, type AreaId } from '../../data/careData';
import { locate, useHere } from '../../hooks/useHere';
import { useInView } from '../../hooks/useInView';
import { usePlaces } from '../../hooks/usePlaces';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { directionsUrl, kmLabel, roadKm } from '../../lib/geo';
import { KIND_NAME, type PlaceSet } from '../../lib/places';
import { setPrefs } from '../../lib/prefs';
import { placeIcon, placeName } from '../places/placeLook';

const PlacesMap = lazy(() => import('../places/PlacesMap'));
const SHOWN = 5;
const ON_MAP = 60;

/** The real finder in small, working before anyone signs up. */
const NearNow = () => {
  const { t, p, n, lang } = useLang();
  const toast = useToast();
  const here = useHere();
  const [ref, inView] = useInView<HTMLElement>(0.05);
  const [set, setSet] = useState<PlaceSet>('hospitals');
  const [active, setActive] = useState<string>();
  const { list } = usePlaces(set);
  const { lat, lng } = here;
  const near = useMemo(() => (list ?? []).map((place) => ({ place, km: roadKm({ lat, lng }, place) })).sort((a, b) => a.km - b.km).slice(0, ON_MAP), [list, lat, lng]);
  const spots = useMemo(() => near.map((x) => x.place), [near]);
  const spot = useMemo(() => ({ lat, lng }), [lat, lng]);
  const useMine = async () => {
    const result = await locate(true);
    if (result !== 'ok') toast(result === 'far' ? t('You seem to be outside Bangladesh', 'আপনি বাংলাদেশের বাইরে আছেন মনে হচ্ছে') : t('Location is off. Choose an area instead', 'লোকেশন বন্ধ। একটি এলাকা বেছে নিন'));
  };
  return (
    <section ref={ref} className="land-in land-sec near" id="near">
      <div className="near-list">
        <h2>{t('What is near you now', 'এখন আপনার কাছে কী আছে')}</h2>
        <div className="near-tools">
          <div className="near-seg" role="group" aria-label={t('What to show', 'কী দেখাবে')}>
            <button type="button" aria-pressed={set === 'hospitals'} onClick={() => setSet('hospitals')}>{t('Hospitals', 'হাসপাতাল')}</button>
            <button type="button" aria-pressed={set === 'pharmacies'} onClick={() => setSet('pharmacies')}>{t('Pharmacies', 'ফার্মেসি')}</button>
          </div>
          {here.isExact ? null : <select value={here.area} onChange={(e) => setPrefs({ area: e.target.value as AreaId })} aria-label={t('Area', 'এলাকা')}>{(Object.keys(AREAS) as AreaId[]).map((a) => <option key={a} value={a}>{p(AREAS[a].name)}</option>)}</select>}
          <button type="button" className="near-me" onClick={useMine} aria-pressed={here.isExact}><LocateFixed size={18} aria-hidden="true" /> {here.isExact ? t('Around you', 'আপনার চারপাশ') : t('Use my location', 'আমার লোকেশন')}</button>
        </div>
        <ul>
          {near.length ? near.slice(0, SHOWN).map(({ place: x, km }) => (
            <li key={x.id} className={x.id === active ? 'is-on' : ''} onPointerEnter={() => setActive(x.id)}>
              {createElement(placeIcon(x), { size: 22, 'aria-hidden': true })}
              <span><strong>{placeName(x, lang)}</strong><small>{p(KIND_NAME[x.kind])}, {n(kmLabel(km))} {t('km', 'কিমি')}</small></span>
              {x.phones[0]
                ? <a href={`tel:${x.phones[0]}`} aria-label={t(`Call ${x.name}`, `${placeName(x, lang)} কল করুন`)}><Phone size={19} aria-hidden="true" /></a>
                : <a href={directionsUrl(x)} target="_blank" rel="noreferrer" aria-label={t(`Directions to ${x.name}`, `${placeName(x, lang)} যাওয়ার পথ`)}><Navigation size={19} aria-hidden="true" /></a>}
            </li>
          )) : Array.from({ length: SHOWN }, (_, i) => <li key={i} className="skeleton" aria-hidden="true" />)}
        </ul>
        <Link to="/nearby" className="near-all">{t('See all, with filters', 'সব দেখুন, ফিল্টারসহ')} <ArrowRight size={18} aria-hidden="true" /></Link>
        <p className="land-note">{t('From OpenStreetMap. Numbers are not verified by us.', 'ওপেনস্ট্রিটম্যাপ থেকে। নম্বর আমরা যাচাই করিনি।')}</p>
      </div>
      <div className="near-map">{inView || active ? <Suspense fallback={<div className="skeleton" />}><PlacesMap places={spots} here={spot} active={active} onPick={(x) => setActive(x.id)} /></Suspense> : null}</div>
    </section>
  );
};

export default NearNow;
