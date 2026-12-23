import { Check, ChevronRight, Clock, Hospital, UserCheck, UserPlus, Users, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, TopBar, Verified } from '../../components/doctor/Primitives';
import { DoctorCard } from '../../components/doctor/Cards';
import { useInvitations, useMe } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';
import { DOCTORS } from '../../data/doctorData';

/** Each stat carries an icon and its own tint so the row reads as three
 *  distinct things rather than three loose numbers. */
const STATS = [
  { value: '342', label: 'Connections', Icon: UserCheck, tint: 'orange' },
  { value: '15', label: 'Following', Icon: Users, tint: 'green' },
];

const Network = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const me = useMe();
  const { pending, answer } = useInvitations();

  const resolve = (id: string, message: string) => {
    answer(id);
    toast(message);
  };

  const city = me.location.split(',')[0];
  const myYears = parseInt(me.yearsExp, 10) || 0;
  const recommended = DOCTORS
    .map((doctor) => {
      if (doctor.location.startsWith(city)) return { doctor, rank: 0, reason: `Also in ${city}` };
      if (Math.abs(doctor.years - myYears) <= 3) return { doctor, rank: 1, reason: 'Similar years of experience' };
      return { doctor, rank: 2, reason: 'From your wider network' };
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 4);

  return (
    <div className="screen screen--wide">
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
          {[STATS[0], { value: String(pending.length), label: 'Invitations', Icon: Clock, tint: 'blue' }, STATS[1]].map((s) => (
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
                    onClick={() => resolve(r.id, 'Invitation ignored')}
                  >
                    <X size={15} aria-hidden="true" /> Ignore
                  </button>
                  <button
                    type="button"
                    className="invite-btn invite-btn--solid"
                    onClick={() => resolve(r.id, `You are now connected with ${r.name}`)}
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
          {recommended.map(({ doctor, reason }) => (
            <div key={doctor.id}>
              <p className="rec-reason">{reason}</p>
              <DoctorCard doctor={doctor} />
            </div>
          ))}
        </div>

        <div className="promo-banner" style={{ marginTop: 18 }}>
          <span className="benefit-icon" style={{ margin: 0 }}>
            <Users size={22} aria-hidden="true" />
          </span>
          <div style={{ flex: 1 }}>
            <p className="promo-title">Know someone who should be here?</p>
            <p className="promo-note">Browse the directory and connect with colleagues by department.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Network;
