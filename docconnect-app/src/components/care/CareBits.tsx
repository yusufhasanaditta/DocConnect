import { useState } from 'react';
import { BadgeCheck, Building2, Check, Plus, Star, Video } from 'lucide-react';
import { careDoctor, type CareDoctor, type CareHospital } from '../../data/careData';
import { AVATARS } from '../../data/doctorData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { carePhoto } from '../../lib/carePhotos';
import { DOCTOR_STATUS, EMERGENCY_STATUS } from '../../lib/careStatus';
import type { DoctorStatus, EmergencyState } from '../../lib/careTypes';
import { Avatar } from '../doctor/Primitives';
import './Bits.css';

/** Status in words with a mark beside it, so colour never carries it alone. */
export const Chip = ({ tone, label }: { tone: string; label: string }) => (
  <span className={`c-chip c-chip--${tone}`}><i aria-hidden="true" />{label}</span>
);
export const DoctorChip = ({ status }: { status: DoctorStatus }) => {
  const { p } = useLang();
  return <Chip tone={DOCTOR_STATUS[status].tone} label={p(DOCTOR_STATUS[status].label)} />;
};
export const EmergencyChip = ({ state }: { state: EmergencyState }) => {
  const { p } = useLang();
  return <Chip tone={EMERGENCY_STATUS[state].tone} label={p(EMERGENCY_STATUS[state].label)} />;
};
export const VideoChip = () => {
  const { t } = useLang();
  return <span className="c-chip c-chip--video"><Video size={13} aria-hidden="true" />{t('Video', 'ভিডিও')}</span>;
};

export const Rating = ({ value, count }: { value: number; count?: number }) => {
  const { t, n } = useLang();
  return (
    <span className="c-rating">
      <Star size={14} fill="currentColor" aria-hidden="true" />
      <span className="sr-only">{t('Rated', 'রেটিং')}</span>
      <b>{n(value.toFixed(1))}</b>{count === undefined ? null : <span>({n(count)})</span>}
    </span>
  );
};

/** The doctor's published rating with any new reviews folded in. */
export const DoctorRating = ({ doctor, withCount = true }: { doctor: CareDoctor; withCount?: boolean }) => {
  const { view } = useCare();
  const fresh = view.reviews.filter((r) => r.doctorId === doctor.id && !r.id.startsWith('seed-'));
  const count = doctor.ratings + fresh.length;
  const value = (doctor.rating * doctor.ratings + fresh.reduce((sum, r) => sum + r.stars, 0)) / count;
  return <Rating value={value} count={withCount ? count : undefined} />;
};

export const Bmdc = ({ size = 16 }: { size?: number }) => {
  const { t } = useLang();
  return <BadgeCheck size={size} className="c-tick" aria-label={t('BMDC verified', 'বিএমডিসি যাচাইকৃত')} />;
};

export const DoctorPhoto = ({ doctor, size = 56, live = false }: { doctor: CareDoctor; size?: number; live?: boolean }) => {
  const src = doctor.avatar ? AVATARS[doctor.avatar as keyof typeof AVATARS] : undefined;
  const initials = doctor.name[0].replace('Dr. ', '').split(' ').slice(0, 2).map((w) => w[0]).join('');
  return (
    <span className={`c-photo${live ? ' is-live' : ''}`} style={{ width: size, height: size }}>
      {src ? <Avatar src={src} name={doctor.name[0]} size={size} />
        : <span className="c-initials" style={{ fontSize: size * 0.34 }} aria-hidden="true">{initials}</span>}
    </span>
  );
};

export const HospitalPhoto = ({ hospital, size = 56 }: { hospital: CareHospital; size?: number }) => {
  const [failed, setFailed] = useState(false);
  return (
    <span className="c-photo c-photo--square" style={{ width: size, height: size }}>
      {failed ? <span className="c-initials"><Building2 size={size * 0.42} aria-hidden="true" /></span>
        : <img src={carePhoto(hospital.photo, 200, 200)} alt="" width={size} height={size} loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
};

export const FollowButton = ({ id }: { id: string }) => {
  const { view, act } = useCare();
  const { t } = useLang();
  const following = view.following.includes(id);
  const connects = Boolean(careDoctor(id));
  return (
    <button type="button" className={`c-btn c-btn--soft${following ? ' is-on' : ''}`} aria-pressed={following} onClick={() => act({ type: 'follow.toggle', targetId: id })}>
      {following ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
      {following ? t('Following', 'অনুসরণ করছেন') : connects ? t('Follow', 'অনুসরণ') : t('Follow hospital', 'হাসপাতাল অনুসরণ')}
    </button>
  );
};
