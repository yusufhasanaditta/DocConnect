import { BriefcaseBusiness, Camera, ChevronLeft, ChevronRight, MapPin, Pencil, Stethoscope, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Verified } from '../../components/doctor/Primitives';
import ImagePicker from '../../components/shared/ImagePicker';
import JumpRail from '../../components/shared/JumpRail';
import { useAppState } from '../../context/AppStateContext';
import { useHospital } from '../../context/selectors';
import { DOCTORS } from '../../data/doctorData';
import { DEPARTMENTS } from '../../data/hospitalData';
import { useJumpRail } from '../../hooks/useJumpRail';
import { useHiring } from '../../hooks/useJobs';
import { useToast } from '../../hooks/useToast';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'departments', label: 'Departments' },
  { id: 'jobs', label: 'Open Jobs' },
  { id: 'doctors', label: 'Doctors' },
  { id: 'posts', label: 'Posts' },
];

/** One continuous page with a jump rail, matching the doctor profile. */
const Profile = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const hospital = useHospital();
  const { state, update } = useAppState();
  const { scrollRef, active, jump } = useJumpRail('about');
  const openJobs = useHiring().jobs.filter((j) => j.state === 'Active');
  const facts = hospital.facts.map((f) =>
    f.label === 'Beds' ? { ...f, value: `${hospital.beds}+` } : f.label === 'Doctors' ? { ...f, value: `${hospital.doctors}+` } : f);

  return (
    <div className="screen" ref={scrollRef}>
      <header className="profile-banner">
        <img className="profile-banner-img" src={hospital.cover} alt="" />
        <span className="profile-banner-scrim profile-banner-scrim--blue" aria-hidden="true" />
        <div className="profile-banner-bar">
          <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back"><ChevronLeft size={22} /></button>
          <div className="row">
            <ImagePicker
              label="Change cover photo"
              className="icon-btn"
              width={880}
              height={360}
              onPick={(cover) => {
                update((s) => ({ hospitalProfile: { ...s.hospitalProfile, cover } }));
                toast('Cover photo updated');
              }}
            >
              <Camera size={19} />
            </ImagePicker>
            <button type="button" className="icon-btn" onClick={() => navigate('/hospital/profile/edit')} aria-label="Edit profile"><Pencil size={19} /></button>
          </div>
        </div>
      </header>

      <div className="profile-identity">
        <span className="profile-photo-wrap">
          <img className="profile-photo profile-photo--square" src={hospital.logo} alt={hospital.name} width={104} height={104} />
          <span className="profile-photo-tick"><Verified size={21} /></span>
        </span>
        <h1 className="profile-name">{hospital.name}</h1>
        <p className="profile-line">Hospital ID: {hospital.id}</p>
        <p className="profile-line profile-line--dim"><MapPin size={13} aria-hidden="true" /> {hospital.address}</p>
        <div className="profile-badges">
          <span className="tag tone-success">Verified Hospital</span>
          <span className="tag tone-info">{openJobs.length} open positions</span>
        </div>
        <div className="stat-rail stat-rail--four">
          {facts.map((f) => (
            <div key={f.label} className="stat-tile">
              <span className="stat-tile-value">{f.value}</span>
              <span className="stat-tile-label">{f.label}</span>
            </div>
          ))}
        </div>
      </div>

      <JumpRail sections={SECTIONS} active={active} onJump={jump} />

      <div className="screen-pad">
        <section data-section="about">
          <SectionHeader title="About" action="Edit" onAction={() => navigate('/hospital/profile/edit')} />
          <p className="prose">{hospital.about}</p>
        </section>

        <section data-section="departments">
          <SectionHeader title="Departments" action="Manage" onAction={() => navigate('/hospital/departments')} />
          <div className="dept-grid">
            {DEPARTMENTS.slice(0, 6).map((d) => (
              <div key={d.id} className="dept-cell">
                <span className="dept-icon"><Stethoscope size={17} aria-hidden="true" /></span>
                <span className="dept-name">{d.name}</span>
                <span className="dept-meta">{d.doctors} doctors</span>
              </div>
            ))}
          </div>
        </section>

        <section data-section="jobs">
          <SectionHeader title={`Open Positions (${openJobs.length})`} action="All jobs" onAction={() => navigate('/hospital/jobs')} />
          <div className="card-list">
            {openJobs.map((j) => (
              <button key={j.id} type="button" className="applied-card" onClick={() => navigate(`/hospital/jobs/${j.id}`)}>
                <span className="option-row-icon"><BriefcaseBusiness size={18} aria-hidden="true" /></span>
                <span className="applied-body">
                  <span className="applied-title">{j.title}</span>
                  <span className="applied-meta">{j.department}, {j.type}</span>
                </span>
                <span className="tag tone-info">{Object.values(j.tally ?? {}).reduce((s, x) => s + x, 0)} applied</span>
              </button>
            ))}
          </div>
        </section>

        <section data-section="doctors">
          <SectionHeader title="Affiliated Doctors" action="See all" onAction={() => navigate('/hospital/directory')} />
          <div className="stack-avatars stack-avatars--lg">
            {DOCTORS.slice(0, 5).map((d) => <Avatar key={d.id} src={d.avatar} name={d.name} size={38} />)}
          </div>
          <button type="button" className="settings-row" onClick={() => navigate('/hospital/team')}>
            <Users size={18} aria-hidden="true" />
            <span>Team members</span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </section>

        <section data-section="posts">
          <SectionHeader title="Recent Posts" action="All posts" onAction={() => navigate('/hospital/posts')} />
          <div className="card-list">
            {state.hospitalPosts.filter((p) => p.state === 'Published').map((p) => (
              <button key={p.id} type="button" className="mini-post" onClick={() => navigate('/hospital/posts')}>
                {p.images[0] ? <img src={p.images[0]} alt="" loading="lazy" /> : null}
                <span className="mini-post-body">
                  <span className="mini-post-kind">{p.kind}</span>
                  <span className="mini-post-text">{p.body}</span>
                  <span className="mini-post-meta">{p.date}, {p.likes} reactions</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Profile;
