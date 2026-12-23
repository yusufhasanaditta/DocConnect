import { useState } from 'react';
import { Play } from 'lucide-react';
import { TopBar } from '../../components/doctor/Primitives';
import StoryViewer from '../../components/doctor/StoryViewer';
import { SPOTLIGHTS } from '../../data/spotlightData';

const SpotlightsList = () => {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="screen screen--wide">
      <TopBar title="Doctor Spotlights" />
      <div className="screen-pad screen-top">
        <div className="poster-grid">
          {SPOTLIGHTS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`poster kind-${s.kind}`}
              onClick={() => setOpen(i)}
              aria-label={`Open ${s.title} spotlight`}
            >
              <span className="poster-inner">
                <img className="poster-img" src={s.cover} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                <span className="poster-scrim" aria-hidden="true" />
              </span>
              {s.authorAvatar ? (
                <img className="poster-face" src={s.authorAvatar} alt="" aria-hidden="true" loading="lazy" />
              ) : null}
              <span className="poster-play" aria-label={`${s.slides.length} frames`}>
                <Play size={10} fill="currentColor" />
              </span>
              <span className="poster-body">
                <span className="poster-badge">{s.badge}</span>
                <span className="poster-title">{s.title}</span>
                <span className="poster-sub">{s.subtitle}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {open !== null && (
        <StoryViewer items={SPOTLIGHTS} startIndex={open} onClose={() => setOpen(null)} />
      )}
    </div>
  );
};

export default SpotlightsList;
