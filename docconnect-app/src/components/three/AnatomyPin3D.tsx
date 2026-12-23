import { lazy } from 'react';
import type { BodyRegion } from '../../data/doctorData';
import { useCan3d } from '../../hooks/useCan3d';
import SceneFrame from './SceneFrame';

const AnatomyScene = lazy(() => import('./AnatomyScene'));

/** Tap a region on a plain figure to pin it. A pointer shortcut only: the
 *  region buttons beside it do the same for keyboard and screen reader users,
 *  and are all that shows when 3D is unavailable. */
const AnatomyPin3D = ({ value, onPick }: { value: BodyRegion | ''; onPick: (r: BodyRegion) => void }) => (
  useCan3d() ? (
    <SceneFrame className="anatomy-pin" fallback={null}>
      {(active) => <AnatomyScene active={active} value={value} onPick={onPick} />}
    </SceneFrame>
  ) : null
);

export default AnatomyPin3D;
