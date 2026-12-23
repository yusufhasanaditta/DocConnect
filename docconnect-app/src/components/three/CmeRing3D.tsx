import { lazy } from 'react';
import SceneFrame from './SceneFrame';

const RingScene = lazy(() => import('./RingScene'));
const R = 78;
const LENGTH = 2 * Math.PI * R;

const StaticRing = ({ value }: { value: number }) => (
  <svg viewBox="0 0 200 200" className="scene-static" aria-hidden="true">
    <g fill="none" strokeWidth="24" transform="rotate(-90 100 100)">
      <circle cx="100" cy="100" r={R} stroke="var(--border-color)" />
      {value > 0 && (
        <circle
          className="cme-ring-fill" cx="100" cy="100" r={R} stroke="#ff6a13" strokeLinecap="round"
          strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - value)}
        />
      )}
    </g>
  </svg>
);

/** Annual CME credits as a ring that fills when an activity is logged. */
const CmeRing3D = ({ earned, target }: { earned: number; target: number }) => {
  const value = target > 0 ? Math.min(1, earned / target) : 0;
  return (
    <div
      className="cme-ring"
      role="progressbar"
      aria-label="CME credits earned this year"
      aria-valuemin={0}
      aria-valuemax={target}
      aria-valuenow={Math.min(earned, target)}
      aria-valuetext={`${earned} of ${target} credits`}
    >
      <SceneFrame className="cme-ring-scene" fallback={<StaticRing value={value} />}>
        {(active) => <RingScene active={active} value={value} />}
      </SceneFrame>
      <p className="cme-ring-text" aria-hidden="true">
        <strong>{earned}</strong>
        <span>of {target} credits</span>
      </p>
    </div>
  );
};

export default CmeRing3D;
