import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, MathUtils, type Group, type Mesh, type MeshBasicMaterial } from 'three';
import SceneCanvas from './SceneCanvas';
import { cross, roundedRect } from './shapes';

const RING_SECONDS = 4;

/** Where the pointer is, or how the phone is held, each from -1 to 1. */
const useLean = () => {
  const lean = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      lean.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      lean.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      lean.current.x = MathUtils.clamp(e.gamma / 30, -1, 1);
      lean.current.y = MathUtils.clamp((e.beta - 45) / 30, -1, 1);
    };
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('deviceorientation', onTilt);
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('deviceorientation', onTilt);
    };
  }, []);
  return lean;
};

const PulseRing = ({ offset }: { offset: number }) => {
  const mesh = useRef<Mesh>(null);
  const material = useRef<MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime / RING_SECONDS + offset) % 1;
    mesh.current?.scale.setScalar(1 + t * 0.45);
    if (material.current) material.current.opacity = 0.55 * (1 - t);
  });
  return (
    <mesh ref={mesh} position-z={-0.5}>
      <torusGeometry args={[1.45, 0.014, 8, 96]} />
      <meshBasicMaterial ref={material} color="#ff6a13" transparent depthWrite={false} />
    </mesh>
  );
};

const Emblem = () => {
  const group = useRef<Group>(null);
  const lean = useLean();
  const [glass, mark] = useMemo(() => [
    new ExtrudeGeometry(roundedRect(2.1, 2.1, 0.62), { depth: 0.34, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 8, curveSegments: 24 }).center(),
    new ExtrudeGeometry(cross(0.66, 0.21), { depth: 0.16, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6 }).center(),
  ], []);
  useEffect(() => () => { glass.dispose(); mark.dispose(); }, [glass, mark]);

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    g.position.y = Math.sin(clock.elapsedTime * 1.1) * 0.07;
    g.rotation.y = MathUtils.damp(g.rotation.y, lean.current.x * 0.55 - 0.18, 4, delta);
    g.rotation.x = MathUtils.damp(g.rotation.x, lean.current.y * 0.4 + 0.08, 4, delta);
  });

  return (
    <group ref={group} rotation={[0.08, -0.18, 0]}>
      <mesh geometry={glass}>
        <meshPhysicalMaterial
          transmission={1} thickness={0.9} ior={1.3} roughness={0.22}
          color="#ffe9dd" attenuationColor="#ff9f80" attenuationDistance={2.2}
          clearcoat={1} clearcoatRoughness={0.05} iridescence={0.25} envMapIntensity={0.9}
        />
      </mesh>
      <mesh geometry={mark} position-z={0.02}>
        <meshPhysicalMaterial color="#ff6a13" roughness={0.3} clearcoat={1} emissive="#ff6a13" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
};

const HeroScene = ({ active }: { active: boolean }) => (
  <SceneCanvas active={active} animated distance={7.6}>
    <PulseRing offset={0} />
    <PulseRing offset={0.5} />
    {/* Something warm behind the glass for it to bend and blur. */}
    <mesh position={[0.92, 0.86, -1.1]}>
      <sphereGeometry args={[0.72, 48, 32]} />
      <meshStandardMaterial color="#ff9a5c" roughness={0.45} />
    </mesh>
    <Emblem />
  </SceneCanvas>
);

export default HeroScene;
