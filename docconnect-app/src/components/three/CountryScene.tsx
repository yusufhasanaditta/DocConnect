import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, InstancedMesh, LineBasicMaterial, MathUtils, MeshBasicMaterial, Object3D, type Group, type Mesh } from 'three';
import { MAP } from '../../data/mapOutline';
import type { Country } from '../../hooks/useCountry';
import type { Place } from '../../lib/places';

const SPREAD = 1.32;
const ZOOM = [1, 9, 30, 52];
const FOCUS = { x: -0.005, z: -0.03 };
const HEIGHT: Partial<Record<Place['kind'], number>> = { college: 0.95, special: 0.7, district: 0.62, general: 0.4, upazila: 0.3 };
const flat = (lng: number, lat: number) => ({ x: (lng - MAP.lng) * MAP.squeeze * SPREAD, z: -(lat - MAP.lat) * SPREAD });
const place = new Object3D();
const [BRIGHT, CALM] = [new Color('#7ff5dc'), new Color('#37917f')];

/** The value between two steps of a list, for a step like 1.4. */
const between = (list: number[], at: number) => {
  const i = Math.min(Math.floor(at), list.length - 2);
  return MathUtils.lerp(list[i], list[i + 1], MathUtils.smootherstep(at - i, 0, 1));
};

/** Every pillar is a real hospital, at its real spot; taller means bigger. */
const Pillars = ({ places, zoom }: { places: Place[]; zoom: RefObject<number> }) => {
  const [mesh, spots] = useMemo(() => {
    const shape = new CylinderGeometry(0.0135, 0.0135, 1, 6, 1).translate(0, 0.5, 0);
    const shade = new Float32Array(shape.attributes.position.count * 3);
    for (let i = 0; i < shape.attributes.position.count; i++) shade.fill(shape.attributes.position.getY(i) > 0.5 ? 1 : 0.16, i * 3, i * 3 + 3);
    shape.setAttribute('color', new BufferAttribute(shade, 3));
    const m = new InstancedMesh(shape, new MeshBasicMaterial({ vertexColors: true, toneMapped: false }), places.length);
    m.frustumCulled = false;
    const [orange, mint, pale] = [new Color('#ff8a3d'), new Color('#4fe0c4'), new Color('#cfeee7')];
    const list = places.map((x, i) => {
      m.setColorAt(i, x.kind === 'college' || x.kind === 'special' ? orange : x.isPublic ? mint : pale);
      const at = flat(x.lng, x.lat);
      return { ...at, h: HEIGHT[x.kind] ?? 0.2, far: Math.hypot(at.x, at.z) };
    });
    return [m, list] as const;
  }, [places]);
  useEffect(() => () => { mesh.geometry.dispose(); (mesh.material as MeshBasicMaterial).dispose(); mesh.dispose(); }, [mesh]);
  const drawn = useRef({ zoom: 0, grown: 0 });
  const body = useRef<InstancedMesh>(null);

  useFrame((_, delta) => {
    const [k, was, pillars] = [zoom.current, drawn.current, body.current];
    if (!pillars) return;
    if (was.grown >= 1 && Math.abs(k - was.zoom) < 0.001) return;
    was.grown = Math.min(1, was.grown + Math.min(delta, 0.05) / 2.2);
    was.zoom = k;
    const wide = 1 + Math.log2(k) * 0.42;
    spots.forEach((s, i) => {
      const [x, z] = [(s.x - FOCUS.x) * k, (s.z - FOCUS.z) * k];
      const up = MathUtils.smootherstep(was.grown * 6.6 - s.far * 1.15, 0, 1);
      // Far outside the view a pillar would only cost time.
      const seen = Math.hypot(x, z) < 8;
      place.position.set(x, 0, z);
      const across = seen ? wide : 0;
      place.scale.set(across, seen ? Math.max(0.001, s.h * up * (0.8 + wide * 0.2)) : 0, across);
      place.updateMatrix();
      pillars.setMatrixAt(i, place.matrix);
    });
    pillars.instanceMatrix.needsUpdate = true;
  });
  return <primitive ref={body} object={mesh} />;
};

const Borders = ({ outline, zoom }: { outline: number[][]; zoom: RefObject<number> }) => {
  const group = useRef<Group>(null);
  const [geometry, material] = useMemo(() => {
    const points: number[] = [];
    for (const ring of outline) {
      for (let i = 0; i < ring.length - 2; i += 2) {
        const [a, b] = [flat(88 + ring[i] / 1000, 20 + ring[i + 1] / 1000), flat(88 + ring[i + 2] / 1000, 20 + ring[i + 3] / 1000)];
        points.push(a.x - FOCUS.x, 0, a.z - FOCUS.z, b.x - FOCUS.x, 0, b.z - FOCUS.z);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    return [g, new LineBasicMaterial({ color: '#2f7d70', transparent: true, opacity: 0.75, toneMapped: false })] as const;
  }, [outline]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  const drawn = useRef(0);
  useFrame((_, delta) => {
    group.current?.scale.set(zoom.current, 1, zoom.current);
    if (drawn.current >= 1) return;
    // The lines draw themselves bright, then settle.
    drawn.current = Math.min(1, drawn.current + Math.min(delta, 0.05) / 2.6);
    geometry.setDrawRange(0, Math.floor((geometry.attributes.position.count * MathUtils.smootherstep(drawn.current, 0, 1)) / 2) * 2);
    material.color.lerpColors(BRIGHT, CALM, drawn.current ** 3);
  });
  return <group ref={group}><lineSegments geometry={geometry} material={material} frustumCulled={false} /></group>;
};

/** The person the story follows, seen once the map is close enough. */
const You = ({ at }: { at: RefObject<number> }) => {
  const rings = useRef<Group>(null);
  useFrame(({ clock }) => {
    const seen = MathUtils.clamp(at.current - 0.7, 0, 1);
    rings.current?.children.forEach((child, i) => {
      const t = (clock.elapsedTime / 3 + i / 3) % 1;
      child.scale.setScalar((0.25 + t * 1.6) * seen + 0.0001);
      ((child as Mesh).material as MeshBasicMaterial).opacity = (1 - t) * seen;
    });
  });
  return (
    <group ref={rings} rotation-x={-Math.PI / 2} position-y={0.01}>
      {[0, 1, 2].map((i) => <mesh key={i}><ringGeometry args={[0.93, 1, 64]} /><meshBasicMaterial color="#ff6a13" transparent depthWrite={false} toneMapped={false} /></mesh>)}
    </group>
  );
};

const World = ({ country, progress }: { country: Country; progress: RefObject<number> }) => {
  const world = useRef<Group>(null);
  const zoom = useRef(1);
  const at = useRef(0);
  const lean = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => { lean.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }; };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  useFrame(({ clock, size, camera }, raw) => {
    const g = world.current;
    if (!g) return;
    const delta = Math.min(raw, 0.05);
    at.current = MathUtils.damp(at.current, progress.current, 5, delta);
    zoom.current = between(ZOOM, at.current);
    const tall = size.width < 900;
    // Beside the words on a wide screen, under them on a phone.
    g.position.x = MathUtils.damp(g.position.x, tall ? 0 : 2.35, 6, delta);
    g.position.y = MathUtils.damp(g.position.y, tall ? -2.1 : -0.35, 6, delta);
    g.scale.setScalar(tall ? MathUtils.lerp(0.62, 0.9, Math.min(1, at.current)) : 1);
    g.rotation.y = MathUtils.damp(g.rotation.y, Math.sin(clock.elapsedTime * 0.12) * 0.16 + lean.current.x * 0.14 + at.current * 0.35, 3, delta);
    g.rotation.x = MathUtils.damp(g.rotation.x, lean.current.y * 0.05, 3, delta);
    const back = tall ? 12.6 : 10.4;
    camera.position.set(0, back * 0.72, back * 0.7);
    camera.lookAt(0, 0, 0);
  });
  return (
    <group ref={world}>
      <Borders outline={country.outline} zoom={zoom} />
      <Pillars places={country.places} zoom={zoom} />
      <You at={at} />
    </group>
  );
};

const CountryScene = ({ active, country, progress }: { active: boolean; country: Country; progress: RefObject<number> }) => (
  <Canvas flat dpr={[1, 1.75]} frameloop={active ? 'always' : 'never'} camera={{ fov: 34, position: [0, 7.5, 7.3] }} aria-hidden="true">
    <World country={country} progress={progress} />
  </Canvas>
);

export default CountryScene;
