import { useState } from 'react';
import { Award, Plus, Trash2 } from 'lucide-react';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import CmeRing3D from '../../components/three/CmeRing3D';
import LogCmeSheet from '../../components/doctor/LogCmeSheet';
import { useAppState } from '../../context/AppStateContext';
import { useCme } from '../../context/selectors';

const CmeTracker = () => {
  const { state, update } = useAppState();
  const { activities, earned, target, remaining } = useCme();
  const [logging, setLogging] = useState(false);
  const isMine = (id: string) => state.loggedCme.some((c) => c.id === id);

  return (
    <div className="screen">
      <TopBar title="CME Tracker" />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div className="card cme-summary">
          <CmeRing3D earned={earned} target={target} />
          <p className="cme-remaining" aria-live="polite">
            {remaining ? `${remaining} credits to reach your annual target.` : 'You have reached your annual target.'}
          </p>
        </div>

        <div style={{ marginTop: 12 }}>
          <button type="button" className="btn-primary" onClick={() => setLogging(true)}>
            <Plus size={17} aria-hidden="true" /> Log CME Activity
          </button>
        </div>

        <SectionHeader title="Completed Activities" />
        <div className="card-list">
          {activities.map((c) => (
            <div key={c.id} className="cert-row">
              <span className="cert-thumb"><Award size={20} aria-hidden="true" /></span>
              <span className="cert-body">
                <span className="cert-name">{c.name}</span>
                <span className="cert-org">{c.org} &middot; {c.date}</span>
              </span>
              <span className="tag tone-accent">{c.credits} cr</span>
              {isMine(c.id) ? (
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Remove ${c.name}`}
                  onClick={() => update((s) => ({ loggedCme: s.loggedCme.filter((x) => x.id !== c.id) }))}
                >
                  <Trash2 size={17} />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {logging && <LogCmeSheet onClose={() => setLogging(false)} />}
    </div>
  );
};

export default CmeTracker;
