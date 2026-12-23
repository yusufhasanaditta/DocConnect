import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, MathUtils, SRGBColorSpace, type Group } from 'three';
import SceneCanvas from './SceneCanvas';
import { CARD, type BadgeFace } from './badgeArt';
import { roundedRect } from './shapes';

const H = 2;
const W = (H * CARD.width) / CARD.height;
const R = (H * CARD.radius) / CARD.height;
const DEPTH = 0.045;
const SETTLED = 0.0005;

const useFaceTexture = (face: BadgeFace) => {
  const texture = useMemo(() => {
    const t = new CanvasTexture(face.canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [face]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
};

const Card = ({ front, back, flipped }: { front: BadgeFace; back: BadgeFace; flipped: boolean }) => {
  const group = useRef<Group>(null);
  const lean = useRef({ x: 0, y: 0 });
  const invalidate = useThree((s) => s.invalidate);
  const canvas = useThree((s) => s.gl.domElement);
  const [frontMap, backMap] = [useFaceTexture(front), useFaceTexture(back)];
  const body = useMemo(() => roundedRect(W, H, R), []);

  useEffect(() => {
    const target = canvas.closest('button');
    if (!target) return;
    const onMove = (e: PointerEvent) => {
      const box = target.getBoundingClientRect();
      lean.current = { x: ((e.clientX - box.left) / box.width) * 2 - 1, y: ((e.clientY - box.top) / box.height) * 2 - 1 };
      invalidate();
    };
    const onLeave = () => {
      lean.current = { x: 0, y: 0 };
      invalidate();
    };
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerleave', onLeave);
    target.addEventListener('pointercancel', onLeave);
    return () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerleave', onLeave);
      target.removeEventListener('pointercancel', onLeave);
    };
  }, [canvas, invalidate]);

  // Nothing three can see changes when the card is turned, so ask for a frame.
  useEffect(() => invalidate(), [flipped, invalidate]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const step = Math.min(delta, 1 / 12);
    const y = (flipped ? Math.PI : 0) + lean.current.x * 0.32;
    const x = lean.current.y * 0.24;
    g.rotation.y = MathUtils.damp(g.rotation.y, y, 7, step);
    g.rotation.x = MathUtils.damp(g.rotation.x, x, 7, step);
    if (Math.abs(g.rotation.y - y) + Math.abs(g.rotation.x - x) > SETTLED) invalidate();
  });

  return (
    <group ref={group}>
      <mesh position-z={-DEPTH / 2}>
        <extrudeGeometry args={[body, { depth: DEPTH, bevelEnabled: false, curveSegments: 16 }]} />
        <meshStandardMaterial color="#c9733f" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position-z={DEPTH / 2 + 0.002}>
        <planeGeometry args={[W, H]} />
        <meshPhysicalMaterial
          map={frontMap} alphaTest={0.5} roughness={0.3} metalness={0.25}
          clearcoat={1} clearcoatRoughness={0.12}
          iridescence={1} iridescenceIOR={1.6} iridescenceThicknessMinimum={180} iridescenceThicknessMaximum={520}
        />
      </mesh>
      {/* Unlit, so no reflection can stop the code from scanning. */}
      <mesh position-z={-DEPTH / 2 - 0.002} rotation-y={Math.PI}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={backMap} alphaTest={0.5} />
      </mesh>
    </group>
  );
};

const BadgeScene = ({ active, ...card }: { active: boolean; front: BadgeFace; back: BadgeFace; flipped: boolean }) => (
  <SceneCanvas active={active} distance={4.3}>
    <Card {...card} />
  </SceneCanvas>
);

export default BadgeScene;
