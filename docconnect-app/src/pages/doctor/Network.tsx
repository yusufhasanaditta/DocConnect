import { Check, UserPlus, Users, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, TopBar, Verified } from '../../components/doctor/Primitives';
import { DoctorCard } from '../../components/doctor/Cards';
import { CONNECTION_REQUESTS, DOCTORS, NETWORK_STATS } from '../../data/doctorData';

const Network = () => {
  const navigate = useNavigate();

  return (
    <div className="screen">
      <TopBar
        title="My Network"
        onBack={() => navigate('/app')}
        right={
          <button type="button" className="icon-btn" onClick={() => navigate('/app/discover')} aria-label="Find doctors">
            <UserPlus size={20} />
          </button>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div className="profile-stats" style={{ gridTemplateColumns: 'repeat(3, 1fr)', margin: 0 }}>
          {NETWORK_STATS.map((s) => (
            <div key={s.label} className="profile-stat">
              <p className="profile-stat-value">{s.value}</p>
              <p className="profile-stat-label">{s.label}</p>
            </div>
          ))}
        </div>

        <SectionHeader title={`Invitations (${CONNECTION_REQUESTS.length})`} />
        <div className="card-list">
          {CONNECTION_REQUESTS.map((r) => (
            <div key={r.id} className="doctor-card">
              <button type="button" className="doctor-card-main" onClick={() => navigate(`/app/doctor/${r.id}`)}>
                <Avatar src={r.avatar} name={r.name} size={50} />
                <span className="doctor-card-body">
                  <span className="doctor-card-name">
                    {r.name}
                    <Verified />
                  </span>
                  <span className="doctor-card-meta">{r.specialty}</span>
                  <span className="doctor-card-meta">{r.mutual} mutual connections</span>
                </span>
              </button>
              <button type="button" className="icon-btn" aria-label={`Ignore ${r.name}`}><X size={19} /></button>
              <button type="button" className="icon-btn icon-btn--accent" aria-label={`Accept ${r.name}`}><Check size={19} /></button>
            </div>
          ))}
        </div>

        <SectionHeader title="People you may know" action="See all" onAction={() => navigate('/app/discover')} />
        <div className="card-list">
          {DOCTORS.slice(0, 4).map((d) => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </div>

        <SectionHeader title="Grow your reach" />
        <div className="promo-banner">
          <span className="benefit-icon" style={{ margin: 0 }}>
            <Users size={22} aria-hidden="true" />
          </span>
          <div style={{ flex: 1 }}>
            <p className="promo-title">Connect with peers in your specialty</p>
            <p className="promo-note">Doctors with 300+ connections get 3x more hospital views.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Network;
