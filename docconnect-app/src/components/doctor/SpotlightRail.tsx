import { useState } from 'react';
import { Play } from 'lucide-react';
import StoryViewer from './StoryViewer';
import { SPOTLIGHTS } from '../../data/spotlightData';

/** Horizontal rail of tall poster cards. Tapping one opens the full-screen
 *  player at that card, and the player runs on through the rest of the rail. */
const SpotlightRail = () => {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <div className="hscroll spotlight-rail">
        {SPOTLIGHTS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={`poster kind-${s.kind}`}
            onClick={() => setOpen(i)}
            aria-label={`Open ${s.title} spotlight`}
          >
            <img className="poster-img" src={s.cover} alt="" aria-hidden="true" loading="lazy" decoding="async" />
            <span className="poster-scrim" aria-hidden="true" />
            <span className="poster-badge">{s.badge}</span>
            <span className="poster-play" aria-hidden="true">
              <Play size={11} fill="currentColor" />
              {s.slides.length}
            </span>
            <span className="poster-body">
              <span className="poster-title">{s.title}</span>
              <span className="poster-sub">{s.subtitle}</span>
            </span>
          </button>
        ))}
      </div>

      {open !== null && (
        <StoryViewer items={SPOTLIGHTS} startIndex={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
};

export default SpotlightRail;
