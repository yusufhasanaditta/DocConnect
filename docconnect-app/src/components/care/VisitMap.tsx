import { useMemo } from 'react';
import { Navigation } from 'lucide-react';
import type { CareDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { directionsUrl } from '../../lib/geo';
import CareMap from './CareMap';

/** The way to the chamber this visit is in, which may not be the main one. */
const VisitMap = ({ doctor, lat, lng }: { doctor: CareDoctor; lat: number; lng: number }) => {
  const { t } = useLang();
  const pins = useMemo(() => [{ ...doctor, lat, lng }], [doctor, lat, lng]);
  return (
    <>
      <CareMap doctors={pins} routeTo={doctor.id} />
      <a className="c-btn c-btn--primary" href={directionsUrl(pins[0])} target="_blank" rel="noreferrer"><Navigation size={16} aria-hidden="true" /> {t('Directions', 'পথ দেখুন')}</a>
    </>
  );
};

export default VisitMap;
