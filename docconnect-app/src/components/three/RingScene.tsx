import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, TubeGeometry, type Mesh } from 'three';
import SceneCanvas from './SceneCanvas';
import { DialCurve } from './shapes';

const STEPS = 180;
const SIDES = 20;
const TUBE = 0.17;
const dial = new DialCurve(1);

/** The full ring is built once and only as much of it as was earned is drawn,
 *  so filling it costs nothing per frame. */
const Ring = ({ value }: { value: number }) => {
  const tip = useRef<Mesh>(null);
  const shown = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  const fill = useMemo(() => {
    const tube = new TubeGeometry(dial, STEPS, TUBE, SIDES);
    tube.setDrawRange(0, 0);
    return tube;
  }, []);
  useEffect(() => () => fill.dispose(), [fill]);

  // A new total changes no three object by itself, so ask for a frame.
  useEffect(() => invalidate(), [value, invalidate]);

  useFrame((_, delta) => {
    // After an idle spell delta is large, which would skip the animation.
    const next = MathUtils.damp(shown.current, value, 3.2, Math.min(delta, 1 / 12));
    shown.current = Math.abs(next - value) < 0.001 ? value : next;
    fill.setDrawRange(0, Math.round(shown.current * STEPS) * SIDES * 6);
    if (tip.current) dial.getPoint(shown.current, tip.current.position);
    if (shown.current !== value) invalidate();
  });

  const orange = <meshPhysicalMaterial color="#ff6a13" roughness={0.32} clearcoat={1} emissive="#ff6a13" emissiveIntensity={0.18} />;
  return (
    <group rotation={[-0.42, 0.22, 0]}>
      <mesh>
        <torusGeometry args={[1, TUBE * 0.82, SIDES, 120]} />
        <meshStandardMaterial color="#efe4dc" roughness={0.7} />
      </mesh>
      <mesh geometry={fill}>{orange}</mesh>
      {value > 0 && (
        <>
          <mesh position={[0, 1, 0]}><sphereGeometry args={[TUBE, 20, 14]} />{orange}</mesh>
          <mesh ref={tip} position={[0, 1, 0]}><sphereGeometry args={[TUBE, 20, 14]} />{orange}</mesh>
        </>
      )}
    </group>
  );
};

const RingScene = ({ active, value }: { active: boolean; value: number }) => (
  <SceneCanvas active={active} distance={4.9}>
    <Ring value={value} />
  </SceneCanvas>
);

export default RingScene;
