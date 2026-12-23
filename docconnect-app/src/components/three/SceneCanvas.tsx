import type { ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';

/** Canvas settings every scene shares: capped pixel ratio, brand lighting, and
 *  no drawing at all while off screen. The picture is decorative; whatever it
 *  shows is also in the page as text, so assistive tech skips it. */
const SceneCanvas = ({ active, animated = false, fov = 30, distance, children }: {
  active: boolean;
  /** Draws every frame. Otherwise a frame is drawn only when something moves. */
  animated?: boolean;
  fov?: number;
  distance: number;
  children: ReactNode;
}) => (
  <Canvas
    flat
    dpr={[1, 2]}
    frameloop={active ? (animated ? 'always' : 'demand') : 'never'}
    camera={{ fov, position: [0, 0, distance] }}
    aria-hidden="true"
  >
    <ambientLight intensity={0.7} />
    <directionalLight position={[2, 3, 5]} intensity={1.6} />
    <pointLight position={[-3, -2, 3]} intensity={14} color="#ff6a13" />
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} />
      <Lightformer form="rect" intensity={2} position={[-4, 0, 2]} rotation-y={Math.PI / 2} scale={[4, 1, 1]} color="#ffb184" />
      <Lightformer form="ring" intensity={1.5} position={[3, 1, 4]} scale={1.5} />
    </Environment>
    {children}
  </Canvas>
);

export default SceneCanvas;
