import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useCan3d } from '../../hooks/useCan3d';
import './Three.css';

/** A scene that fails to load or draw leaves the static picture in place. */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Holds one 3D scene. Nothing here imports three, so the library is fetched
 *  only once the frame is on screen, WebGL works and motion is welcome.
 *  `children` receives whether the scene is visible, to stop its loop when not. */
const SceneFrame = ({ className, fallback, children }: {
  className: string;
  fallback: ReactNode;
  children: (active: boolean) => ReactNode;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const [active, setActive] = useState(false);
  const enabled = useCan3d();

  useEffect(() => {
    if (!enabled || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
      if (entry.isIntersecting) setSeen(true);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [enabled]);

  return (
    <span ref={ref} className={`scene-frame ${className}`}>
      {enabled && seen ? (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={fallback}>{children(active)}</Suspense>
        </SceneBoundary>
      ) : fallback}
    </span>
  );
};

export default SceneFrame;
