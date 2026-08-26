import { Award, Plus } from 'lucide-react';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { CME_ACTIVITIES, ME } from '../../data/doctorData';

const CmeTracker = () => {
  const percent = Math.min(100, Math.round((ME.cmeCredits / ME.cmeTarget) * 100));

  return (
    <div className="screen">
      <TopBar title="CME Tracker" />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div className="card" style={{ padding: 18, textAlign: 'left' }}>
          <p className="availability-label">This year</p>
          <p style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em', margin: '4px 0 2px' }}>
            {ME.cmeCredits}
            <span style={{ fontSize: 16, color: 'var(--text-secondary)', fontWeight: 600 }}>
              {' '}/ {ME.cmeTarget} credits
            </span>
          </p>
          <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 12 }}>
            {ME.cmeTarget - ME.cmeCredits} credits to reach your annual target.
          </p>
          <div className="meter">
            <div className="meter-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <button type="button" className="btn-primary">
            <Plus size={17} aria-hidden="true" /> Log CME Activity
          </button>
        </div>

        <SectionHeader title="Completed Activities" />
        <div className="card-list">
          {CME_ACTIVITIES.map((c) => (
            <div key={c.id} className="cert-row">
              <span className="cert-thumb"><Award size={20} aria-hidden="true" /></span>
              <span className="cert-body">
                <span className="cert-name">{c.name}</span>
                <span className="cert-org">{c.org} &middot; {c.date}</span>
              </span>
              <span className="tag tone-accent">{c.credits} cr</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CmeTracker;
