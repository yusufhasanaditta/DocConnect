import { useState } from 'react';
import type { BodyRegion } from '../../data/doctorData';
import SceneCanvas from './SceneCanvas';

type Vec3 = [number, number, number];
/** Capsules, each `[radius, length]`, that together read as a figure. */
const PARTS: { region: BodyRegion; size: [number, number]; at: Vec3; tilt?: number; scale?: Vec3 }[] = [
  { region: 'Head', size: [0.25, 0.1], at: [0, 1.62, 0] },
  { region: 'Neck', size: [0.1, 0.16], at: [0, 1.2, 0] },
  { region: 'Chest', size: [0.3, 0.22], at: [0, 0.78, 0], scale: [1.2, 1, 0.75] },
  { region: 'Abdomen', size: [0.27, 0.14], at: [0, 0.3, 0], scale: [1.1, 0.95, 0.72] },
  { region: 'Pelvis', size: [0.27, 0.08], at: [0, -0.1, 0], scale: [1.2, 0.85, 0.75] },
  { region: 'Arm', size: [0.09, 1.02], at: [-0.56, 0.4, 0], tilt: -0.2 },
  { region: 'Arm', size: [0.09, 1.02], at: [0.56, 0.4, 0], tilt: 0.2 },
  { region: 'Leg', size: [0.13, 1.16], at: [-0.19, -1.08, 0], tilt: -0.04 },
  { region: 'Leg', size: [0.13, 1.16], at: [0.19, -1.08, 0], tilt: 0.04 },
];

const Pin = ({ at }: { at: Vec3 }) => (
  <group position={[at[0], at[1], 0.36]} rotation-x={1.1}>
    <mesh position-y={0.24}><sphereGeometry args={[0.09, 20, 14]} /><meshStandardMaterial color="#1c0f06" roughness={0.3} /></mesh>
    <mesh position-y={0.09} rotation-x={Math.PI}><coneGeometry args={[0.045, 0.22, 14]} /><meshStandardMaterial color="#1c0f06" /></mesh>
  </group>
);

const AnatomyScene = ({ active, value, onPick }: {
  active: boolean; value: BodyRegion | ''; onPick: (r: BodyRegion) => void;
}) => {
  const [hover, setHover] = useState<BodyRegion | null>(null);
  const pinned = PARTS.find((p) => p.region === value);
  return (
    <SceneCanvas active={active} distance={8.2}>
      <group rotation-y={-0.25} position-y={0.02}>
        {PARTS.map(({ region, size, at, tilt = 0, scale }) => (
          <mesh
            key={`${region}${at[0]}`}
            position={at}
            rotation-z={tilt}
            scale={scale}
            onClick={(e) => { e.stopPropagation(); onPick(region); }}
            onPointerOver={(e) => { e.stopPropagation(); setHover(region); }}
            onPointerOut={() => setHover(null)}
          >
            <capsuleGeometry args={[...size, 8, 20]} />
            <meshStandardMaterial color={region === value ? '#ff6a13' : region === hover ? '#ffb184' : '#ead9cd'} roughness={0.6} />
          </mesh>
        ))}
        {pinned && <Pin at={pinned.at} />}
      </group>
    </SceneCanvas>
  );
};

export default AnatomyScene;
