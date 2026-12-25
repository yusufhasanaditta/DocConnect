import { useMemo } from 'react';
import { CARE_DOCTORS, careHospital } from '../../data/careData';
import { VEHICLES } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { DOCTOR_STATUS } from '../../lib/careStatus';
import { tripPosition } from '../../lib/tripPosition';
import type { MapPoint } from './LiveMap';
import { isRunning } from './stats';
import { TRIP_STEP } from './tripSteps';
import { useAdmin } from './useAdmin';

/** What is on the map right now. New rows from the server move the pins. */
export const useMapPoints = (only?: 'ambulance') => {
  const { view } = useCare();
  const { t, p, n, now, platform: x, tenants, orgName } = useAdmin();
  const { presence } = view;
  return useMemo<MapPoint[]>(() => {
    const cars = x.trips.filter(isRunning).map((q): MapPoint => {
      const { spot, minutesLeft } = tripPosition(q, x.places.find((o) => o.id === q.orgId), now);
      return { id: q.id, kind: 'ambulance', ...spot, isLive: true, title: q.plate || t('Waiting for an ambulance', 'অ্যাম্বুলেন্সের অপেক্ষায়'), lines: [p(TRIP_STEP[q.status].name), p(VEHICLES[q.kind].name), ...(minutesLeft ? [t(`About ${minutesLeft} min left`, `আনুমানিক ${n(minutesLeft)} মিনিট বাকি`)] : []), ...(q.toName ? [`${t('To', 'গন্তব্য')}: ${q.toName}`] : [])], to: '/admin/emergency', toLabel: t('Open emergency', 'জরুরি পাতা খুলুন') };
    });
    const hospitals = x.places.filter((o) => o.isPartner && (!only || o.modules.includes('ambulance'))).map((o): MapPoint => {
      const beds = x.beds[o.id];
      const kind = tenants.find((q) => q.id === o.id)?.kind;
      return { id: `o-${o.id}`, kind: 'hospital', lat: o.lat, lng: o.lng, isLive: beds ? beds.emergency === 'open' : false, mark: kind === 'pharmacy' ? 'P' : 'H', title: orgName(o.id), lines: beds ? [t(`${beds.icuFree} of ${beds.icuTotal} ICU beds free`, `${n(beds.icuTotal)}টি আইসিইউর ${n(beds.icuFree)}টি খালি`), t(`${beds.wardFree} of ${beds.wardTotal} ward beds free`, `${n(beds.wardTotal)}টি ওয়ার্ড বেডের ${n(beds.wardFree)}টি খালি`)] : careHospital(o.id) ? [] : [t('No beds listed', 'বেডের তালিকা নেই')], to: `/admin/hospitals?open=${o.id}`, toLabel: t('Open details', 'বিস্তারিত দেখুন') };
    });
    const doctors = only ? [] : CARE_DOCTORS.map((d): MapPoint => {
      const { status } = presence[d.id];
      return { id: `d-${d.id}`, kind: 'doctor', lat: d.lat, lng: d.lng, isLive: status === 'now' || status === 'chamber', title: p(d.name), lines: [p(DOCTOR_STATUS[status].label), p(d.chamber)], to: `/admin/doctors?open=${d.id}`, toLabel: t('Open details', 'বিস্তারিত দেখুন') };
    });
    return [...doctors, ...hospitals, ...cars];
  }, [x, tenants, presence, now, only, orgName, t, p, n]);
};
