import { useState } from 'react';
import { ChevronLeft, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import StoryViewer from '../../components/doctor/StoryViewer';
import { SPOTLIGHTS } from '../../data/spotlightData';

const SpotlightsList = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="screen" style={{ backgroundColor: 'var(--bg-color)', minHeight: '100vh', paddingBottom: 80 }}>
      <header className="header" style={{ position: 'sticky', top: 0, zIndex: 10 }}>
        <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="header-title">Doctor Spotlights</h1>
        <div style={{ width: 40 }} />
      </header>

      <div style={{ padding: 16 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          gap: 12
        }}>
          {SPOTLIGHTS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`poster kind-${s.kind}`}
              style={{ width: '100%', height: 240, flex: 'none', margin: 0 }}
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
