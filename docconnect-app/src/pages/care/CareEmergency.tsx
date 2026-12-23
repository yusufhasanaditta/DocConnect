import { useMemo, useState } from 'react';
import { Ambulance, Bed, Clock3, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import AreaPicker from '../../components/care/AreaPicker';
import { EmergencyChip } from '../../components/care/CareBits';
import CareMap from '../../components/care/CareMap';
import { CARE_HOSPITALS } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { kmLabel, roadKm, travelMinutes } from '../../lib/geo';

/** Nearest place that can take someone. A closer hospital with no room comes
 *  after a farther one that has it. */
const CareEmergency = () => {
  const { t, p, n, ago } = useLang();
  const { view } = useCare();
  const here = useHere();
  const now = useNow();
  const [needIcu, setNeedIcu] = useState(true);

  const ranked = useMemo(() => {
    const canTake = (id: string) => view.beds[id].emergency !== 'full' && (needIcu ? view.beds[id].icuFree > 0 : view.beds[id].wardFree > 0);
    return CARE_HOSPITALS
      .map((h) => ({ hospital: h, km: roadKm(here, h), ok: canTake(h.id) }))
      .sort((a, b) => Number(b.ok) - Number(a.ok) || a.km - b.km);
  }, [view.beds, here, needIcu]);
  const best = ranked[0];

  return (
    <div className="sos-page">
      <div className="care-stage"><CareMap hospitals={CARE_HOSPITALS} routeTo={best.hospital.id} /></div>
      <div className="care-over">
        <div className="care-top-row care-top-row--sos"><AreaPicker /></div>
        <div className="care-panel">
          <h1 className="c-h1">{t('Emergency', 'জরুরি')}</h1>
          <a className="call-999" href="tel:999">
            <span className="call-999-icon"><Phone size={26} fill="currentColor" aria-hidden="true" /></span>
            <span><strong>{t('Call 999 for an ambulance', 'অ্যাম্বুলেন্সের জন্য ৯৯৯')}</strong>{t('National emergency line, day and night', 'জাতীয় জরুরি সেবা, দিন-রাত')}</span>
          </a>
          <p className="sample-note"><strong>{t('Sample data.', 'নমুনা তথ্য।')}</strong> {t('These hospitals and bed counts are invented. In a real emergency call 999.', 'এই হাসপাতাল ও বেডের সংখ্যা কাল্পনিক। সত্যিকারের জরুরি অবস্থায় ৯৯৯-এ কল করুন।')}</p>

          <div className="seg" role="group" aria-label={t('What is needed', 'কী দরকার')}>
            <button type="button" aria-pressed={needIcu} onClick={() => setNeedIcu(true)}>{t('ICU bed', 'আইসিইউ বেড')}</button>
            <button type="button" aria-pressed={!needIcu} onClick={() => setNeedIcu(false)}>{t('Any bed', 'যেকোনো বেড')}</button>
          </div>

          <ol className="sos-list">
            {ranked.map(({ hospital: h, km, ok }, i) => {
              const beds = view.beds[h.id];
              const isBest = i === 0 && ok;
              return (
                <li key={h.id}>
                  <Link to={`/care/hospital/${h.id}`} className={`sos-card${isBest ? ' is-best' : ''}${ok ? '' : ' is-out'}`}>
                    {isBest ? <span className="sos-best">{t('Go here first', 'আগে এখানে যান')}</span> : null}
                    <span className="sos-card-head">
                      <strong>{p(h.name)}</strong>
                      <span className="sos-eta">{n(travelMinutes(km))} <small>{t('min', 'মিনিট')}</small></span>
                    </span>
                    <span className="c-chips"><EmergencyChip state={beds.emergency} /></span>
                    <span className="bed-row">
                      <span><Bed size={17} aria-hidden="true" /> {t('ICU', 'আইসিইউ')} <b>{n(beds.icuFree)}</b>/{n(beds.icuTotal)}</span>
                      <span>{t('Ward', 'ওয়ার্ড')} <b>{n(beds.wardFree)}</b></span>
                      <span><Ambulance size={17} aria-hidden="true" /> <span className="sr-only">{t('Ambulances', 'অ্যাম্বুলেন্স')}</span><b>{n(beds.ambulances)}</b></span>
                    </span>
                    <small className="c-inline"><Clock3 size={13} aria-hidden="true" /> {n(kmLabel(km))} {t('km', 'কিমি')}, {t('updated', 'হালনাগাদ')} {ago(beds.updatedAt, Math.max(now, beds.updatedAt))}</small>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
};

export default CareEmergency;
