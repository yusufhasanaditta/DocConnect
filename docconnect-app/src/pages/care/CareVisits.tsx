import { CalendarPlus, ChevronRight, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Chip, DoctorPhoto } from '../../components/care/CareBits';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { VISIT_STATUS } from '../../lib/careStatus';
import type { Visit } from '../../lib/careTypes';

const CareVisits = () => {
  const { t, p, n, day, time } = useLang();
  const { view } = useCare();
  const byTime = (a: Visit, b: Visit) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);
  const isLive = (v: Visit) => v.status === 'booked' || v.status === 'serving';
  const coming = view.visits.filter(isLive).sort(byTime);
  const past = view.visits.filter((v) => !isLive(v)).sort((a, b) => byTime(b, a));

  const row = (v: Visit) => {
    const doctor = careDoctor(v.doctorId);
    if (!doctor) return null;
    const status = VISIT_STATUS[v.status];
    const canRate = v.status === 'done' && !view.reviews.some((r) => r.visitId === v.id);
    return (
      <Link key={v.id} to={`/care/visits/${v.id}`} className="c-card c-row">
        <DoctorPhoto doctor={doctor} />
        <div className="c-row-main">
          <h3>{p(doctor.name)}</h3>
          <p className="c-inline">{v.mode === 'video' ? <Video size={14} aria-hidden="true" /> : null}{day(v.date)}, {time(v.time)}</p>
          <div className="c-chips"><Chip tone={status.tone} label={canRate ? t('Rate this visit', 'রেটিং দিন') : p(status.label)} /></div>
        </div>
        <div className="c-row-side">
          <strong>{n(v.serial)}</strong><span>{t('Serial', 'সিরিয়াল')}</span>
        </div>
        <ChevronRight size={18} aria-hidden="true" className="c-row-arrow" />
      </Link>
    );
  };

  return (
    <div className="screen care-screen">
      <div className="care-pad care-narrow">
        <h1 className="c-h1">{t('Your visits', 'আপনার ভিজিট')}</h1>
        {coming.length ? <section><h2 className="c-h2">{t('Coming up', 'সামনে')}</h2><div className="c-list">{coming.map(row)}</div></section> : (
          <div className="c-empty">
            <CalendarPlus size={28} aria-hidden="true" />
            <h2>{t('Nothing booked', 'কোনো বুকিং নেই')}</h2>
            <p>{t('Book a doctor and your serial, the live queue and when to leave home show up here.', 'ডাক্তার বুক করলে আপনার সিরিয়াল, লাইভ লাইন আর কখন বের হবেন তা এখানে দেখবেন।')}</p>
            <Link to="/care/search" className="c-btn c-btn--primary">{t('Find a doctor', 'ডাক্তার খুঁজুন')}</Link>
          </div>
        )}
        {past.length ? <section><h2 className="c-h2">{t('Earlier', 'আগের')}</h2><div className="c-list">{past.map(row)}</div></section> : null}
      </div>
    </div>
  );
};

export default CareVisits;
