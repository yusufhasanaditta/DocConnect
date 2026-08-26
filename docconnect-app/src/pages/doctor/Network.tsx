import { useState } from 'react';
import { Check, Clock, UserCheck, UserPlus, Users, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, TopBar, Verified } from '../../components/doctor/Primitives';
import { DoctorCard } from '../../components/doctor/Cards';
import { CONNECTION_REQUESTS, DOCTORS } from '../../data/doctorData';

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

        <SectionHeader title="People you may know" action="See all" onAction={() => navigate('/app/connections')} />
        <div className="card-list">
          {DOCTORS.slice(0, 4).map((d) => (
            <DoctorCard key={d.id} doctor={d} />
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
