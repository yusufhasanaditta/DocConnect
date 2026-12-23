import { lazy } from 'react';
import SceneFrame from './SceneFrame';

const HeroScene = lazy(() => import('./HeroScene'));

const StaticEmblem = () => (
  <svg viewBox="0 0 240 240" className="scene-static" aria-hidden="true">
    <defs>
      <linearGradient id="emblem-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="1" stopColor="#ffd3b8" stopOpacity="0.75" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="92" fill="none" stroke="#ff6a13" strokeOpacity="0.28" strokeWidth="1.5" />
    <circle cx="120" cy="120" r="108" fill="none" stroke="#ff6a13" strokeOpacity="0.14" strokeWidth="1.5" />
    <rect x="55" y="55" width="130" height="130" rx="38" fill="url(#emblem-glass)" stroke="#fff" strokeWidth="2" />
    <path d="M107 80h26v27h27v26h-27v27h-26v-27H80v-26h27z" fill="#ff6a13" stroke="#ff6a13" strokeWidth="5" strokeLinejoin="round" />
  </svg>
);

/** Floating glass emblem on the welcome screen. Leans toward the pointer, or
 *  with the phone. */
const WelcomeHero3D = () => (
  <SceneFrame className="welcome-emblem" fallback={<StaticEmblem />}>
    {(active) => <HeroScene active={active} />}
  </SceneFrame>
);

export default WelcomeHero3D;
