import { useMemo } from 'react';
import { Building2, CalendarClock, MapPin, MessageCircle, Navigation, Star } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bmdc, DoctorChip, DoctorPhoto, DoctorRating, FollowButton, VideoChip } from '../../components/care/CareBits';
import { Soonest } from '../../components/care/CareCards';
import CareMap from '../../components/care/CareMap';
import CareTop from '../../components/care/CareTop';
import FeedCard from '../../components/care/FeedCard';
import { SPECIALTIES, careDoctor, careHospital } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useCareFeed } from '../../hooks/useCareFeed';
import { chamberName, useChambers } from '../../hooks/useChambers';
import { useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { areaName } from '../../lib/careStatus';
import { directionsUrl, kmLabel, roadKm, travelMinutes } from '../../lib/geo';
import NotFound from '../NotFound';

/** 3 Jan 2027 was a Sunday, which makes it a handy start for weekday names. */
const WEEK = Array.from({ length: 7 }, (_, i) => `2027-01-0${3 + i}`);

const CareDoctorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, p, n, money, time, dateOf, ago } = useLang();
  const { view } = useCare();
  const here = useHere();
  const now = useNow();
  const feed = useCareFeed();
  const doctor = careDoctor(id);
  const chambers = useChambers(id);
  const shown = useMemo(() => (doctor ? [doctor] : []), [doctor]);
  if (!doctor) return <NotFound home="/care" />;

  const presence = view.presence[doctor.id];
  const km = roadKm(here, doctor);
  const reviews = view.reviews.filter((r) => r.doctorId === doctor.id);
  const posts = feed.filter((f) => f.by === doctor.id).slice(0, 3);
  const onLeave = presence.status === 'leave';

  return (
    <>
      <div className="screen care-screen">
        <CareTop title={t('Doctor', 'ডাক্তার')} right={<FollowButton id={doctor.id} />} />
        <div className="care-pad profile-grid">
          <div className="profile-main">
            <section className="doc-hero">
              <DoctorPhoto doctor={doctor} size={96} live={presence.status === 'now'} />
              <div>
                <h2 className="c-h1">{p(doctor.name)} <Bmdc size={20} /></h2>
                <p>{p(doctor.title)}</p>
                <p className="c-sub">{doctor.degrees}</p>
                <div className="c-chips"><DoctorChip status={presence.status} />{doctor.videoFee && presence.video ? <VideoChip /> : null}</div>
              </div>
            </section>
            <dl className="doc-facts">
              <div><dt>{t('Rating', 'রেটিং')}</dt><dd><DoctorRating doctor={doctor} /></dd></div>
              <div><dt>{t('Experience', 'অভিজ্ঞতা')}</dt><dd>{t(`${doctor.years} years`, `${n(doctor.years)} বছর`)}</dd></div>
              <div><dt>{t('Followers', 'অনুসারী')}</dt><dd>{n(doctor.ratings * 4 + (view.followers[doctor.id] ?? 0))}</dd></div>
            </dl>
            {presence.status === 'chamber' ? (
              <p className="queue-now"><i aria-hidden="true" />{t(`Now seeing serial ${presence.serving}, ${presence.waiting} waiting`, `এখন সিরিয়াল ${n(presence.serving)}, অপেক্ষায় ${n(presence.waiting)} জন`)}{presence.delay ? t(`, running ${presence.delay} min late`, `, ${n(presence.delay)} মিনিট দেরি`) : ''}</p>
            ) : null}

            <section>
              <h2 className="c-h2">{t('About', 'পরিচিতি')}</h2>
              <p className="c-body">{p(doctor.about)}</p>
              <p className="c-sub">{p(SPECIALTIES[doctor.specialty])}. {t('Speaks', 'ভাষা')} {p(doctor.languages)}.</p>
            </section>

            <section>
              <h2 className="c-h2">{t('Checked by DocConnect', 'ডককানেক্ট যাচাই')}</h2>
              <ul className="trust">
                <li><Bmdc size={20} /><span><strong>{t('BMDC registration', 'বিএমডিসি নিবন্ধন')}</strong>{doctor.bmdc}</span></li>
                {doctor.hospitals.map((hid) => careHospital(hid)).filter((h) => h !== undefined).map((h) => (
                  <li key={h.id}><Building2 size={20} aria-hidden="true" /><span><strong>{t('Works at', 'কর্মস্থল')}</strong><Link to={`/care/hospital/${h.id}`}>{p(h.name)}</Link></span></li>
                ))}
              </ul>
              <p className="c-hint">{t('Sample badges on an invented doctor.', 'কাল্পনিক ডাক্তারের নমুনা ব্যাজ।')}</p>
            </section>

            {posts.length ? <section><h2 className="c-h2">{t('Posts', 'পোস্ট')}</h2><div className="c-list">{posts.map((f) => <FeedCard key={f.id} post={f} />)}</div></section> : null}

            <section>
              <h2 className="c-h2">{t('What patients say', 'রোগীরা যা বলেন')}</h2>
              {reviews.length ? (
                <ul className="reviews">
                  {reviews.map((r) => (
                    <li key={r.id}>
                      <span className="stars" role="img" aria-label={t(`${r.stars} of 5`, `৫-এ ${n(r.stars)}`)}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} fill={i < r.stars ? 'currentColor' : 'none'} aria-hidden="true" />)}</span>
                      {r.text ? <p>{r.text}</p> : null}
                      <small>{t('Seen patient', 'দেখানো রোগী')}, {ago(r.at, now)}</small>
                    </li>
                  ))}
                </ul>
              ) : <p className="c-sub">{t('No written reviews yet. Only patients who were seen can write one.', 'এখনো কোনো লেখা রিভিউ নেই। শুধু দেখানো রোগীরাই লিখতে পারেন।')}</p>}
            </section>
          </div>

          <aside className="profile-side">
            <section className="c-card place-card">
              <div className="place-map"><CareMap doctors={shown} routeTo={doctor.id} /></div>
              <h2>{p(doctor.chamber)}</h2>
              <p className="c-inline"><MapPin size={16} aria-hidden="true" /> {p(areaName(doctor))}, {n(kmLabel(km))} {t('km', 'কিমি')}, {t(`about ${travelMinutes(km)} min`, `প্রায় ${n(travelMinutes(km))} মিনিট`)}</p>
              <p className="c-inline"><CalendarClock size={16} aria-hidden="true" /> {time(doctor.start)} {t('to', 'থেকে')} {time(doctor.end)}</p>
              <ul className="week" aria-label={t('Open days', 'খোলা দিন')}>
                {WEEK.map((key, i) => <li key={key} className={doctor.days.includes(i) ? 'is-open' : ''}>{dateOf(key, { weekday: 'short' })}<span className="sr-only">{doctor.days.includes(i) ? t('open', 'খোলা') : t('closed', 'বন্ধ')}</span></li>)}
              </ul>
              <a className="c-btn c-btn--soft c-btn--block" href={directionsUrl(doctor)} target="_blank" rel="noreferrer"><Navigation size={16} aria-hidden="true" /> {t('Directions', 'পথ দেখুন')}</a>
            </section>
            {chambers.length > 1 ? (
              <section className="c-card">
                <h2 className="c-h2">{t('Also sits at', 'আরও বসেন')}</h2>
                {chambers.slice(1).map((c) => (
                  <Link key={c.id} to={`/care/book/${doctor.id}?at=${c.id}`} className="c-link-row">
                    <MapPin size={20} aria-hidden="true" />
                    <span><strong>{p(chamberName(c))}</strong><small>{c.days.map((d) => dateOf(WEEK[d], { weekday: 'short' })).join(', ')}, {time(c.start)} {t('to', 'থেকে')} {time(c.end)}</small></span>
                    <b>{money(c.fee)}</b>
                  </Link>
                ))}
              </section>
            ) : null}
          </aside>
        </div>
      </div>
      <div className="care-bar">
        <div className="care-bar-info"><strong>{money(doctor.fee)}</strong><span><Soonest doctor={doctor} /></span></div>
        <button type="button" className="c-btn c-btn--soft c-btn--icon" aria-label={t('Send a message', 'বার্তা পাঠান')} onClick={() => navigate(`/care/chat/${doctor.id}`)}><MessageCircle size={20} /></button>
        <button type="button" className="c-btn c-btn--primary" disabled={onLeave} onClick={() => navigate(`/care/book/${doctor.id}`)}>{onLeave ? t('On leave', 'ছুটিতে') : t('Book a visit', 'ভিজিট বুক করুন')}</button>
      </div>
    </>
  );
};

export default CareDoctorPage;
