import { Bed, Building2, Check, ChevronLeft, Clock, MapPin, Stethoscope, Users } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, TopBar, Verified } from '../../components/doctor/Primitives';
import { JobCard } from '../../components/doctor/Cards';
import { DOCTORS, JOBS, hospitalSlug, resolveHospitalId } from '../../data/doctorData';
import { useAppState } from '../../context/AppStateContext';
import { toggleId } from '../../context/appState';
import { IMG } from '../../data/spotlightData';

const FACTS = [
  { value: '250+', label: 'Doctors', Icon: Stethoscope },
  { value: '15', label: 'Departments', Icon: Building2 },
  { value: '24/7', label: 'Emergency', Icon: Clock },
  { value: '500+', label: 'Beds', Icon: Bed },
];

const DEPARTMENTS = ['Cardiology', 'Medicine', 'Paediatrics', 'Orthopaedics', 'Neurology', 'Emergency'];

/** Every job posted by one hospital, plus who works there — the page a job
 *  card's hospital name should open. */
const HospitalProfile = () => {
  const { id: param } = useParams();
  const id = resolveHospitalId(param);
  const navigate = useNavigate();
  const { state, update } = useAppState();
  const following = state.followedHospitals.includes(id);

  const jobs = JOBS.filter((j) => hospitalSlug(j.hospital) === id);
  const name = jobs[0]?.hospital ?? 'Hospital';
  const location = jobs[0]?.location ?? 'Bangladesh';

  if (!jobs.length) {
    return (
      <div className="screen">
        <TopBar title="Hospital" />
        <EmptyState icon={<Building2 size={26} />} title="Hospital not found" note="This profile is no longer available." />
      </div>
    );
  }

  return (
    <>
      <div className="screen">
        <header className="profile-banner">
          <img className="profile-banner-img" src={IMG.hospitalExterior} alt="" aria-hidden="true" />
          <span className="profile-banner-scrim profile-banner-scrim--blue" aria-hidden="true" />
          <div className="profile-banner-bar">
            <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back">
              <ChevronLeft size={22} />
            </button>
          </div>
        </header>

        <div className="profile-identity">
          <span className="profile-photo-wrap">
            <span className="hospital-mark">
              <Building2 size={44} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="profile-photo-tick"><Verified size={21} /></span>
          </span>
          <h1 className="profile-name">{name}</h1>
          <p className="profile-line">
            <MapPin size={13} aria-hidden="true" /> {location}
          </p>
          <div className="profile-badges">
            <span className="tag tone-success">Verified Hospital</span>
            <span className="tag tone-info">{jobs.length} open position{jobs.length > 1 ? 's' : ''}</span>
          </div>

          <div className="stat-rail stat-rail--four">
            {FACTS.map((f) => (
              <div key={f.label} className="stat-tile">
                <span className="stat-tile-icon"><f.Icon size={15} aria-hidden="true" /></span>
                <span className="stat-tile-value">{f.value}</span>
                <span className="stat-tile-label">{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="screen-pad">
          <SectionHeader title="About" />
          <p className="prose">
            {name} is a multi-specialty hospital committed to providing advanced healthcare with
            compassion and excellence, serving patients across {location.split(',')[0]}.
          </p>

          <SectionHeader title="Departments" />
          <div className="chip-row">
            {DEPARTMENTS.map((d) => (
              <span key={d} className="info-chip">{d}</span>
            ))}
          </div>

          <SectionHeader title={`Open Positions (${jobs.length})`} />
          <div className="card-list">
            {jobs.map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>

          <SectionHeader title="Affiliated Doctors" action="See all" onAction={() => navigate('/app/discover')} />
          <div className="stack-avatars stack-avatars--lg">
            {DOCTORS.slice(0, 5).map((d) => (
              <Avatar key={d.id} src={d.avatar} name={d.name} size={38} />
            ))}
            <span className="stack-more">+120</span>
          </div>
        </div>
      </div>

      <div className="sticky-actions">
        <button
          type="button"
          className={`btn-outline-gray${following ? ' is-active' : ''}`}
          style={{ flex: 1 }}
          aria-pressed={following}
          onClick={() => update((s) => ({ followedHospitals: toggleId(s.followedHospitals, id) }))}
        >
          {following ? <Check size={17} aria-hidden="true" /> : <Users size={17} aria-hidden="true" />}
          {following ? 'Following' : 'Follow'}
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ flex: 1 }}
          onClick={() => navigate(`/app/chat/${param === 'nodi-general-hospital' ? 'greenlife' : param}`, { state: { name, role: 'HR Department' } })}
        >
          Message HR
        </button>
      </div>
    </>
  );
};

export default HospitalProfile;
