import { useState } from 'react';
import { Clock, Plus, Stethoscope, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, FilterChips, Tag, TopBar } from '../../components/doctor/Primitives';
import { useHospitalLocums } from '../../context/selectors';

const STATES = ['Active', 'Filled', 'Completed'] as const;

const STATE_TONE = { Active: 'success', Filled: 'info', Completed: 'muted' } as const;

const LocumBoard = () => {
  const navigate = useNavigate();
  const locums = useHospitalLocums();
  const [state, setState] = useState<(typeof STATES)[number] | null>('Active');

  const results = locums.filter((l) => state === null || l.state === state);
  const counts = STATES.map((s) => locums.filter((l) => l.state === s).length);

  return (
    <>
      <div className="screen screen--wide">
        <TopBar title="Locum Board" subtitle={`${counts[0]} active requests`} />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <div className="promo-banner">
            <span className="benefit-icon" style={{ margin: 0 }}>
              <Stethoscope size={22} aria-hidden="true" />
            </span>
            <div style={{ flex: 1 }}>
              <p className="promo-title">Need a doctor urgently?</p>
              <p className="promo-note">Post your locum requirement and get responses within the hour.</p>
            </div>
          </div>

          <div style={{ margin: '14px 0' }}>
            <FilterChips options={STATES} active={state} onChange={setState} allLabel={`All (${locums.length})`} />
          </div>

          {results.length ? (
            <div className="card-list">
              {results.map((l) => (
                <article key={l.id} className="hjob-card">
                  <button type="button" className="hjob-main" onClick={() => navigate(`/hospital/locum/${l.id}`)}>
                    <span className="locum-mark" aria-hidden="true">
                      <Clock size={18} />
                    </span>
                    <div className="hjob-body">
                      <span className="hjob-title">{l.role}</span>
                      <span className="hjob-meta">{l.when}</span>
                      <span className="hjob-meta">{l.department}, {l.rate}</span>
                      {l.filledBy ? <span className="hjob-meta">Filled by {l.filledBy}</span> : null}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end' }}>
                      {l.urgent ? <Tag tone="danger">Urgent</Tag> : null}
                      <Tag tone={STATE_TONE[l.state]}>{l.state}</Tag>
                    </div>
                  </button>

                  <footer className="hjob-foot">
                    <span className="hjob-posted">
                      <Users size={12} aria-hidden="true" /> {l.responses} {l.responses === 1 ? 'response' : 'responses'}
                    </span>
                    <button type="button" className="btn-accent-sm" onClick={() => navigate(`/hospital/locum/${l.id}`)}>
                      {l.state === 'Active' ? 'View responses' : 'View details'}
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Clock size={26} />} title={`No ${state?.toLowerCase()} requests`} note="Post a locum need to fill a shift quickly." />
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-primary" onClick={() => navigate('/hospital/locum/new')}>
          <Plus size={18} aria-hidden="true" /> Post Locum Need
        </button>
      </div>
    </>
  );
};

export default LocumBoard;
