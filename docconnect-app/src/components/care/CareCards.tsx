import { Bed, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SPECIALTIES, type CareDoctor, type CareHospital } from '../../data/careData';
import { useCare, useTaken } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { nextFree } from '../../lib/careSlots';
import { areaName } from '../../lib/careStatus';
import { kmLabel, roadKm } from '../../lib/geo';
import { Bmdc, DoctorChip, DoctorPhoto, DoctorRating, EmergencyChip, HospitalPhoto, VideoChip } from './CareBits';

/** One line that answers "how soon can I be seen?" */
export const Soonest = ({ doctor }: { doctor: CareDoctor }) => {
  const { view } = useCare();
  const { t, n, day, time } = useLang();
  const taken = useTaken();
  const now = useNow();
  const p = view.presence[doctor.id];
  if (p.status === 'leave') return <>{t('Not taking visits now', 'এখন রোগী দেখছেন না')}</>;
  if (p.status === 'chamber' && p.waiting) return <>{t(`${p.waiting} waiting now`, `এখন ${n(p.waiting)} জন অপেক্ষায়`)}</>;
  const next = nextFree(doctor, taken, now);
  return next ? <>{t('Next', 'পরের সময়')} {day(next.date)}, {time(next.time)}</> : <>{t('Fully booked', 'সব সময় বুকড')}</>;
};

export const DoctorCard = ({ doctor, onHover }: { doctor: CareDoctor; onHover?: (id: string | null) => void }) => {
  const { view } = useCare();
  const { t, p, n, money } = useLang();
  const here = useHere();
  const presence = view.presence[doctor.id];
  return (
    <Link
      to={`/care/doctor/${doctor.id}`} className="c-card c-row"
      onPointerEnter={onHover && (() => onHover(doctor.id))} onPointerLeave={onHover && (() => onHover(null))}
    >
      <DoctorPhoto doctor={doctor} live={presence.status === 'now'} />
      <div className="c-row-main">
        <h3>{p(doctor.name)} <Bmdc size={15} /></h3>
        <p>{p(SPECIALTIES[doctor.specialty])}, {t(`${doctor.years} years`, `${n(doctor.years)} বছর`)}</p>
        <div className="c-chips">
          <DoctorChip status={presence.status} />
          {doctor.videoFee && presence.video ? <VideoChip /> : null}
        </div>
        <p className="c-soon"><Soonest doctor={doctor} /></p>
      </div>
      <div className="c-row-side">
        <strong>{money(doctor.fee)}</strong>
        <DoctorRating doctor={doctor} withCount={false} />
        <span>{n(kmLabel(roadKm(here, doctor)))} {t('km', 'কিমি')}</span>
      </div>
    </Link>
  );
};

export const HospitalCard = ({ hospital, onHover }: { hospital: CareHospital; onHover?: (id: string | null) => void }) => {
  const { view } = useCare();
  const { t, p, n } = useLang();
  const here = useHere();
  const beds = view.beds[hospital.id];
  return (
    <Link
      to={`/care/hospital/${hospital.id}`} className="c-card c-row"
      onPointerEnter={onHover && (() => onHover(hospital.id))} onPointerLeave={onHover && (() => onHover(null))}
    >
      <HospitalPhoto hospital={hospital} />
      <div className="c-row-main">
        <h3>{p(hospital.name)}</h3>
        <p className="c-inline"><MapPin size={14} aria-hidden="true" /> {p(areaName(hospital))}</p>
        <div className="c-chips"><EmergencyChip state={beds.emergency} /></div>
      </div>
      <div className="c-row-side">
        <strong className={beds.icuFree ? '' : 'c-none'}>{n(beds.icuFree)}</strong>
        <span className="c-inline"><Bed size={14} aria-hidden="true" /> {t('ICU free', 'আইসিইউ খালি')}</span>
        <span>{n(kmLabel(roadKm(here, hospital)))} {t('km', 'কিমি')}</span>
      </div>
    </Link>
  );
};
