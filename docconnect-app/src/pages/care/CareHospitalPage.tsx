import type { Module } from '../../lib/clinicTypes';
import { useMemo } from 'react';
import { Ambulance, Bed, ChevronDown, Clock3, MapPin, Navigation, Phone } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { EmergencyChip, FollowButton } from '../../components/care/CareBits';
import { DoctorCard } from '../../components/care/CareCards';
import CareMap from '../../components/care/CareMap';
import CareTop from '../../components/care/CareTop';
import FeedCard from '../../components/care/FeedCard';
import { CARE_DOCTORS, SPECIALTIES, careHospital } from '../../data/careData';
import { CARE_FEED } from '../../data/careFeedData';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { carePhoto } from '../../lib/carePhotos';
import { areaName } from '../../lib/careStatus';
import { directionsUrl, kmLabel, roadKm, travelMinutes } from '../../lib/geo';
import NotFound from '../NotFound';

const CareHospitalPage = () => {
  const { id } = useParams();
  const { t, p, n, ago } = useLang();
  const { view } = useCare();
  const here = useHere();
  const now = useNow();
  const hospital = careHospital(id);
  const shown = useMemo(() => (hospital ? [hospital] : []), [hospital]);
  if (!hospital) return <NotFound home="/care" />;

  const beds = view.beds[hospital.id];
  // A hospital that runs here shows only the parts it has.
  const org = view.orgs.find((o) => o.id === hospital.id);
  const has = (part: Module) => !org || org.modules.includes(part);
  const km = roadKm(here, hospital);
  const roster = CARE_DOCTORS.filter((d) => d.hospitals.includes(hospital.id));
  const departments = [...new Set([...roster.map((d) => d.specialty), ...hospital.departments])]
    .map((key) => ({ key, doctors: roster.filter((d) => d.specialty === key) }))
    .sort((a, b) => b.doctors.length - a.doctors.length);
  const posts = CARE_FEED.filter((f) => f.by === hospital.id);
  const meter = (free: number, total: number) => <span className="bed-meter" aria-hidden="true"><i style={{ transform: `scaleX(${total ? free / total : 0})` }} /></span>;

  return (
    <div className="screen care-screen">
      <CareTop title={t('Hospital', 'হাসপাতাল')} right={<FollowButton id={hospital.id} />} />
      <img className="hosp-cover" src={carePhoto(hospital.photo, 1400, 500)} alt="" onError={(e) => { e.currentTarget.hidden = true; }} />
      <div className="care-pad profile-grid">
        <div className="profile-main">
          <section>
            <h2 className="c-h1">{p(hospital.name)}</h2>
            <p className="c-inline"><MapPin size={16} aria-hidden="true" /> {p(areaName(hospital))}, {t(`since ${hospital.founded}`, `${n(hospital.founded)} সাল থেকে`)}</p>
            <p className="c-body">{p(hospital.about)}</p>
          </section>
          <section className="c-card bed-board">
            <div className="c-head"><h2>{t('Beds right now', 'এখন বেডের অবস্থা')}</h2><EmergencyChip state={beds.emergency} /></div>
            <dl>
              {has('wards') ? <><div><dt><Bed size={17} aria-hidden="true" /> {t('ICU free', 'আইসিইউ খালি')}</dt><dd><b>{n(beds.icuFree)}</b> / {n(beds.icuTotal)}</dd>{meter(beds.icuFree, beds.icuTotal)}</div>
              <div><dt>{t('Ward beds free', 'ওয়ার্ড বেড খালি')}</dt><dd><b>{n(beds.wardFree)}</b> / {n(beds.wardTotal)}</dd>{meter(beds.wardFree, beds.wardTotal)}</div></> : null}
              {has('ambulance') ? <div><dt><Ambulance size={17} aria-hidden="true" /> {t('Ambulances ready', 'অ্যাম্বুলেন্স প্রস্তুত')}</dt><dd><b>{n(beds.ambulances)}</b></dd></div> : null}
            </dl>
            <p className="c-inline c-sub"><Clock3 size={14} aria-hidden="true" /> {t('Updated', 'হালনাগাদ')} {ago(beds.updatedAt, Math.max(now, beds.updatedAt))}. {t('Sample numbers.', 'নমুনা সংখ্যা।')}</p>
            <a className="c-btn c-btn--danger c-btn--block" href="tel:999"><Phone size={18} aria-hidden="true" /> {t('Emergency? Call 999', 'জরুরি? ৯৯৯-এ কল করুন')}</a>
          </section>

          <section>
            <h2 className="c-h2">{t('Departments and doctors', 'বিভাগ ও ডাক্তার')}</h2>
            <div className="depts">
              {departments.map(({ key, doctors }, i) => (
                <details key={key} open={i === 0 && doctors.length > 0}>
                  <summary>{p(SPECIALTIES[key])} <span>{doctors.length ? t(`${doctors.length} listed`, `${n(doctors.length)} জন`) : t('Ask at reception', 'রিসেপশনে জিজ্ঞাসা করুন')}</span><ChevronDown size={18} aria-hidden="true" /></summary>
                  {doctors.length ? <div className="c-list">{doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}</div> : <p className="c-sub">{t('No doctor from this department is on DocConnect yet.', 'এই বিভাগের কোনো ডাক্তার এখনো ডককানেক্টে নেই।')}</p>}
                </details>
              ))}
            </div>
          </section>
          {posts.length ? <section><h2 className="c-h2">{t('Updates', 'খবর')}</h2><div className="c-list">{posts.map((f) => <FeedCard key={f.id} post={f} />)}</div></section> : null}
        </div>
        <aside className="profile-side">
          <section className="c-card place-card">
            <div className="place-map"><CareMap hospitals={shown} routeTo={hospital.id} /></div>
            <p className="c-inline"><MapPin size={16} aria-hidden="true" /> {n(kmLabel(km))} {t('km', 'কিমি')}, {t(`about ${travelMinutes(km)} min`, `প্রায় ${n(travelMinutes(km))} মিনিট`)}</p>
            <a className="c-btn c-btn--soft c-btn--block" href={directionsUrl(hospital)} target="_blank" rel="noreferrer"><Navigation size={16} aria-hidden="true" /> {t('Directions', 'পথ দেখুন')}</a>
            <h2>{t('Services', 'সেবা')}</h2>
            <ul className="service-list">{hospital.services.filter((s) => (s[0] !== 'Pharmacy' || has('pharmacy')) && (s[0] !== 'Lab and X-ray' || has('lab'))).map((s) => <li key={s[0]}>{p(s)}</li>)}</ul>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default CareHospitalPage;
