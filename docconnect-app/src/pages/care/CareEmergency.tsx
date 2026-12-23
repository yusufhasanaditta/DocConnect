import { useMemo, useState } from 'react';
import { Ambulance, Bed, Droplet, Hospital, Phone, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import AreaPicker from '../../components/care/AreaPicker';
import { EmergencyChip } from '../../components/care/CareBits';
import CareTop from '../../components/care/CareTop';
import SosSheet from '../../components/health/SosSheet';
import { PlaceCard, PlaceSheet } from '../../components/places/PlaceCard';
import { CARE_HOSPITALS } from '../../data/careData';
import { HELPLINES } from '../../data/helplines';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { usePlaces } from '../../hooks/usePlaces';
import { useLang } from '../../hooks/usePrefs';
import { kmLabel, roadKm, travelMinutes } from '../../lib/geo';
import { takesEmergency, type Place } from '../../lib/places';

const REAL = 6;

/** Four big ways to get help, then where to go: real hospitals by distance,
 *  and beds at the sample ones, where a closer full place comes last. */
const CareEmergency = () => {
  const { t, p, n, ago } = useLang();
  const { view } = useCare();
  const here = useHere();
  const now = useNow();
  const [needIcu, setNeedIcu] = useState(true);
  const [telling, setTelling] = useState(false);
  const [open, setOpen] = useState<Place>();
  const { list, failed, retry } = usePlaces('hospitals');
  const { lat, lng } = here;
  const real = useMemo(() => (list ?? []).filter(takesEmergency).map((place) => ({ place, km: roadKm({ lat, lng }, place) })).sort((a, b) => a.km - b.km).slice(0, REAL), [list, lat, lng]);
  const ranked = useMemo(() => {
    const canTake = (id: string) => view.beds[id].emergency !== 'full' && (needIcu ? view.beds[id].icuFree > 0 : view.beds[id].wardFree > 0);
    return CARE_HOSPITALS.map((h) => ({ hospital: h, km: roadKm({ lat, lng }, h), ok: canTake(h.id) })).sort((a, b) => Number(b.ok) - Number(a.ok) || a.km - b.km);
  }, [view.beds, lat, lng, needIcu]);

  return (
    <div className="screen care-screen">
      <CareTop title={t('Emergency', 'জরুরি')} right={<AreaPicker />} />
      <div className="care-pad sos-grid">
        <section>
          <a className="call-999" href="tel:999"><span className="call-999-icon"><Phone size={26} fill="currentColor" aria-hidden="true" /></span><span><strong>{t('Call 999', '৯৯৯-এ কল করুন')}</strong>{t('National emergency line, day and night', 'জাতীয় জরুরি সেবা, দিন-রাত')}</span></a>
          <div className="sos-quick">
            <button type="button" onClick={() => setTelling(true)}><UsersRound size={24} aria-hidden="true" />{t('Tell my family', 'পরিবারকে জানান')}</button>
            <Link to="/care/ambulance"><Ambulance size={24} aria-hidden="true" />{t('Ambulance', 'অ্যাম্বুলেন্স')}</Link>
            <Link to="/care/blood"><Droplet size={24} aria-hidden="true" />{t('Blood', 'রক্ত')}</Link>
          </div>
          <h2 className="c-h2">{t('Other helplines', 'অন্যান্য হেল্পলাইন')}</h2>
          <ul className="helplines">{HELPLINES.slice(1).map((h) => <li key={h.number}><a href={`tel:${h.number}`}><b>{n(h.number)}</b><span><strong>{p(h.name)}</strong><small>{p(h.note)}</small></span><Phone size={18} aria-hidden="true" /></a></li>)}</ul>
        </section>

        <section>
          <div className="c-head"><h2 className="c-inline"><Hospital size={20} aria-hidden="true" /> {t('Hospitals near you', 'কাছের হাসপাতাল')}</h2><Link to="/care/places">{t('See all', 'সব দেখুন')}</Link></div>
          {failed ? <button type="button" className="c-btn c-btn--soft" onClick={retry}>{t('The list did not load. Try again', 'তালিকা আসেনি। আবার চেষ্টা')}</button> : !list ? [1, 2, 3].map((i) => <span key={i} className="skeleton skeleton--card" />) : real.map(({ place, km }) => <PlaceCard key={place.id} place={place} km={km} onOpen={setOpen} />)}
          <p className="c-hint">{t('Real places from OpenStreetMap, not verified by us. Bed numbers are not known.', 'OpenStreetMap-এর আসল জায়গা, আমরা যাচাই করিনি। বেডের খবর জানা নেই।')}</p>
        </section>

        <section>
          <div className="c-head"><h2 className="c-inline"><Bed size={20} aria-hidden="true" /> {t('Live beds, sample hospitals', 'লাইভ বেড, নমুনা হাসপাতাল')}</h2></div>
          <div className="seg" role="group" aria-label={t('What is needed', 'কী দরকার')}>
            <button type="button" aria-pressed={needIcu} onClick={() => setNeedIcu(true)}>{t('ICU bed', 'আইসিইউ বেড')}</button>
            <button type="button" aria-pressed={!needIcu} onClick={() => setNeedIcu(false)}>{t('Any bed', 'যেকোনো বেড')}</button>
          </div>
          <ol className="sos-list">
            {ranked.map(({ hospital: h, km, ok }, i) => {
              const beds = view.beds[h.id];
              return (
                <li key={h.id}><Link to={`/care/hospital/${h.id}`} className={`sos-card${!i && ok ? ' is-best' : ''}${ok ? '' : ' is-out'}`}>
                  <span className="sos-card-head"><strong>{p(h.name)}</strong><span className="sos-eta">{n(travelMinutes(km))} <small>{t('min', 'মিনিট')}</small></span></span>
                  <span className="bed-row"><EmergencyChip state={beds.emergency} /><span>{t('ICU', 'আইসিইউ')} <b>{n(beds.icuFree)}</b>/{n(beds.icuTotal)}</span><span>{t('Ward', 'ওয়ার্ড')} <b>{n(beds.wardFree)}</b></span></span>
                  <small className="c-sub">{n(kmLabel(km))} {t('km', 'কিমি')}, {t('updated', 'হালনাগাদ')} {ago(beds.updatedAt, Math.max(now, beds.updatedAt))}</small>
                </Link></li>
              );
            })}
          </ol>
          <p className="c-hint">{t('These hospitals and bed counts are invented to show how live beds work.', 'লাইভ বেড কীভাবে কাজ করে দেখাতে এই হাসপাতাল ও সংখ্যা কাল্পনিক।')}</p>
        </section>
      </div>
      {telling ? <SosSheet kind="sos" onClose={() => setTelling(false)} /> : null}
      {open ? <PlaceSheet place={open} km={roadKm(here, open)} onClose={() => setOpen(undefined)} /> : null}
    </div>
  );
};

export default CareEmergency;
