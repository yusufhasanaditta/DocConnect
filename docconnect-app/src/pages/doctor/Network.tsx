import { useState, useMemo } from 'react';
import { Check, ChevronRight, Clock, Hospital, UserCheck, UserPlus, Users, X, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, TopBar, Verified } from '../../components/doctor/Primitives';
import { DoctorCard } from '../../components/doctor/Cards';
import { CONNECTION_REQUESTS, DOCTORS, ME } from '../../data/doctorData';

/** Each stat carries an icon and its own tint so the row reads as three
 *  distinct things rather than three loose numbers. */
const STATS = [
  { value: '342', label: 'Connections', Icon: UserCheck, tint: 'orange' },
  { value: '28', label: 'Invitations', Icon: Clock, tint: 'blue' },
  { value: '15', label: 'Following', Icon: Users, tint: 'green' },
];

const Network = () => {
  const navigate = useNavigate();
  const [handled, setHandled] = useState<string[]>([]);

  const pending = CONNECTION_REQUESTS.filter((r) => !handled.includes(r.id));
  const resolve = (id: string) => setHandled([...handled, id]);

  const recommendedDoctors = useMemo(() => {
    return DOCTORS.map(doc => {
      let score = 0;
      let reason = '';
      
      const isSameLocation = doc.location.includes('Dhaka'); // Assuming ME is based in Dhaka for algorithm demo
      const isSameAvailability = doc.availability === ME.availability;
      const isSimilarExperience = Math.abs(doc.years - parseInt(ME.yearsExp)) <= 3;
      
      if (isSameLocation) {
        score += 40;
        reason = '📍 Matches your location';
      } else if (isSameAvailability) {
        score += 30;
        reason = '🎯 Similar availability';
      } else if (isSimilarExperience) {
        score += 20;
        reason = '⭐ Similar experience level';
      } else {
        score += 10;
        reason = '🤝 Suggested connection';
      }
      
      if (isSameAvailability && isSameLocation) {
        score += 20;
      }

      return { doctor: doc, score, reason };
    }).sort((a, b) => b.score - a.score).slice(0, 4);
  }, []);

  return (
    <div className="screen">
      <TopBar
        title="My Network"
        
        right={
          <button type="button" className="icon-btn" onClick={() => navigate('/app/discover')} aria-label="Find doctors">
            <UserPlus size={20} />
          </button>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div className="stat-rail">
          {STATS.map((s) => (
            <div key={s.label} className={`stat-tile tint-${s.tint}`}>
              <span className="stat-tile-icon">
                <s.Icon size={16} aria-hidden="true" />
              </span>
              <span className="stat-tile-value">{s.value}</span>
              <span className="stat-tile-label">{s.label}</span>
            </div>
          ))}
        </div>

        <SectionHeader title={`Invitations${pending.length ? ` (${pending.length})` : ''}`} />
        {pending.length ? (
          <div className="card-list">
            {pending.map((r) => (
              <article key={r.id} className="invite-card">
                <button
                  type="button"
                  className="invite-main"
                  onClick={() => navigate(`/app/doctor/${r.id}`)}
                >
                  <Avatar src={r.avatar} name={r.name} size={46} />
                  <span className="invite-body">
                    <span className="invite-name">
                      {r.name}
                      <Verified size={13} />
                    </span>
                    <span className="invite-role">{r.specialty}</span>
                    <span className="invite-mutual">{r.mutual} mutual connections</span>
                  </span>
                </button>
                <div className="invite-actions">
                  <button
                    type="button"
                    className="invite-btn invite-btn--ghost"
                    onClick={() => resolve(r.id)}
                  >
                    <X size={15} aria-hidden="true" /> Ignore
                  </button>
                  <button
                    type="button"
                    className="invite-btn invite-btn--solid"
                    onClick={() => resolve(r.id)}
                  >
                    <Check size={15} aria-hidden="true" /> Accept
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="inline-empty">No pending invitations.</p>
        )}

        <button
          type="button"
          className="settings-row"
          style={{ marginTop: 6 }}
          onClick={() => navigate('/app/directory')}
        >
          <Hospital size={18} aria-hidden="true" />
          <span>Browse doctors by department</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>

        <SectionHeader title="Recommended for you" action="See all" onAction={() => navigate('/app/connections')} />
        <div className="card-list">
          {recommendedDoctors.map(({ doctor, score, reason }) => (
            <div key={doctor.id} style={{ display: 'flex', flexDirection: 'column', gap: 4, backgroundColor: 'var(--surface-color)', padding: 12, borderRadius: 12, border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: 'var(--primary-color)' }}>
                <Sparkles size={12} /> {score}% Match • <span style={{ color: 'var(--text-secondary)' }}>{reason}</span>
              </div>
              <DoctorCard doctor={doctor} />
            </div>
          ))}
        </div>

        <div className="promo-banner" style={{ marginTop: 18 }}>
          <span className="benefit-icon" style={{ margin: 0 }}>
            <Users size={22} aria-hidden="true" />
          </span>
          <div style={{ flex: 1 }}>
            <p className="promo-title">Grow your reach</p>
            <p className="promo-note">Doctors with 300+ connections get 3x more hospital views.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Network;
