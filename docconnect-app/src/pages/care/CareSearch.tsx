import { useMemo, useState } from 'react';
import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { DoctorCard, HospitalCard } from '../../components/care/CareCards';
import CareMap from '../../components/care/CareMap';
import SearchFilters from '../../components/care/SearchFilters';
import { AREAS, CARE_DOCTORS, CARE_HOSPITALS, SPECIALTIES, SPECIALTY_IDS, type SpecialtyId } from '../../data/careData';
import { useCare, useTaken } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useIsDesktop } from '../../hooks/useMediaQuery';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate, freeSlots } from '../../lib/careSlots';
import { byAvailability } from '../../lib/careStatus';
import { roadKm } from '../../lib/geo';

/** Filters live in the address, so Back and a shared link both keep them. */
const CareSearch = () => {
  const { t, p, n } = useLang();
  const { view } = useCare();
  const taken = useTaken();
  const here = useHere();
  const now = useNow();
  const isDesktop = useIsDesktop();
  const [params, setParams] = useSearchParams();
  const [filtering, setFiltering] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const query = params.get('q') ?? '';
  const onHospitals = params.get('tab') === 'hospitals';
  const set = (patch: Record<string, string>) => setParams((old) => {
    const next = new URLSearchParams(old);
    for (const [k, v] of Object.entries(patch)) if (v) next.set(k, v); else next.delete(k);
    return next;
  }, { replace: true });

  const [specialty, area, fee, today, video, free] = ['specialty', 'area', 'fee', 'today', 'video', 'now'].map((k) => params.get(k) ?? '');
  const filterCount = [area, fee, today, video, free].filter(Boolean).length;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (text: string) => words.every((w) => text.toLowerCase().includes(w));

  const doctors = useMemo(() => CARE_DOCTORS.filter((d) => {
    const presence = view.presence[d.id];
    const text = [...d.name, ...SPECIALTIES[d.specialty], ...d.title, ...d.chamber, ...AREAS[d.area].name, ...d.about, d.degrees,
      ...d.hospitals.flatMap((id) => CARE_HOSPITALS.find((h) => h.id === id)?.name ?? [])].join(' ');
    return matches(text)
      && (!specialty || d.specialty === specialty) && (!area || d.area === area) && (!fee || d.fee <= Number(fee))
      && (!video || Boolean(d.videoFee)) && (!free || presence.status === 'now')
      && (!today || (presence.status !== 'leave' && freeSlots(d, dhakaDate(now), taken, now).length > 0));
  }).sort(byAvailability(view.presence, here)),
  // `matches` only depends on the query.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [query, specialty, area, fee, video, free, today, view.presence, taken, here, now]);

  const hospitals = useMemo(() => CARE_HOSPITALS.filter((h) =>
    matches([...h.name, ...AREAS[h.area].name, ...h.about, ...h.departments.flatMap((id) => SPECIALTIES[id])].join(' '))
    && (!area || h.area === area) && (!specialty || h.departments.includes(specialty as SpecialtyId))
  ).sort((a, b) => roadKm(here, a) - roadKm(here, b)),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [query, area, specialty, here]);

  const shown = onHospitals ? hospitals.length : doctors.length;

  return (
    <div className="care-split">
      <div className="screen care-screen">
        <header className="search-head">
          <h1 className="sr-only">{t('Search', 'খুঁজুন')}</h1>
          <div className="care-searchbar">
            <Search size={20} aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => set({ q: e.target.value })} aria-label={t('Search doctor, specialty, hospital', 'ডাক্তার, বিভাগ, হাসপাতাল খুঁজুন')}
              placeholder={t('Search doctor, specialty, hospital', 'ডাক্তার, বিভাগ, হাসপাতাল খুঁজুন')} />
            {query ? <button type="button" onClick={() => set({ q: '' })} aria-label={t('Clear search', 'মুছুন')}><X size={18} /></button> : null}
          </div>
          <div className="seg" role="group" aria-label={t('Show', 'দেখান')}>
            <button type="button" aria-pressed={!onHospitals} onClick={() => set({ tab: '' })}>{t('Doctors', 'ডাক্তার')}</button>
            <button type="button" aria-pressed={onHospitals} onClick={() => set({ tab: 'hospitals' })}>{t('Hospitals', 'হাসপাতাল')}</button>
          </div>
          <div className="c-scroller">
            {onHospitals ? null : (
              <button type="button" className={`c-pill${filterCount ? ' is-on' : ''}`} onClick={() => setFiltering(true)}>
                <SlidersHorizontal size={16} aria-hidden="true" /> {t('Filters', 'ফিল্টার')}{filterCount ? ` ${n(filterCount)}` : ''}
              </button>
            )}
            {SPECIALTY_IDS.map((id) => (
              <button key={id} type="button" className={`c-pill${specialty === id ? ' is-on' : ''}`} aria-pressed={specialty === id} onClick={() => set({ specialty: specialty === id ? '' : id })}>
                {p(SPECIALTIES[id])}
              </button>
            ))}
          </div>
        </header>

        <p className="c-count" role="status">{onHospitals ? t(`${shown} hospitals, nearest first`, `${n(shown)}টি হাসপাতাল, কাছেরটি আগে`) : t(`${shown} doctors, free ones first`, `${n(shown)} জন ডাক্তার, ফাঁকা আছেন যাঁরা আগে`)}</p>
        <div className="c-list care-pad">
          {onHospitals
            ? hospitals.map((h) => <HospitalCard key={h.id} hospital={h} onHover={setActive} />)
            : doctors.map((d) => <DoctorCard key={d.id} doctor={d} onHover={setActive} />)}
        </div>
        {shown ? null : (
          <div className="c-empty">
            <SearchX size={28} aria-hidden="true" />
            <h2>{t('Nobody matches all of that', 'সবগুলো শর্তে কেউ মেলেনি')}</h2>
            <p>{t('Remove a filter or try a nearby area.', 'একটি ফিল্টার সরান বা কাছের এলাকা দেখুন।')}</p>
            <button type="button" className="c-btn c-btn--soft" onClick={() => setParams(onHospitals ? { tab: 'hospitals' } : {}, { replace: true })}>{t('Clear everything', 'সব মুছুন')}</button>
          </div>
        )}
      </div>
      {isDesktop && <div className="care-side-map"><CareMap doctors={onHospitals ? undefined : doctors} hospitals={onHospitals ? hospitals : undefined} active={active} zoom={13} /></div>}
      {filtering && <SearchFilters value={{ area, fee, today, video, now: free }} count={doctors.length} onChange={set} onClose={() => setFiltering(false)} />}
    </div>
  );
};

export default CareSearch;
