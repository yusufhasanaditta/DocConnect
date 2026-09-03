import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { QUICK_TILES } from '../../data/spotlightData';

const QuickActions = () => {
  const navigate = useNavigate();

  return (
    <div className="screen" style={{ backgroundColor: 'var(--bg-color)', minHeight: '100vh', paddingBottom: 80 }}>
      <header className="header" style={{ position: 'sticky', top: 0, zIndex: 10 }}>
        <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Go back">
          <ChevronLeft size={24} />
        </button>
        <h1 className="header-title">Quick Actions</h1>
        <div style={{ width: 40 }} />
      </header>

      <div style={{ padding: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {QUICK_TILES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`quick-tile tint-${t.tint}`}
              style={{ width: '100%', height: '140px', flex: 'none', margin: 0 }}
              onClick={() => navigate(t.to)}
            >
              <span className="quick-tile-body">
                <span className="quick-tile-label">
                  {t.badge ? <span className="quick-tile-badge">{t.badge}</span> : null}
                  {t.label}
                </span>
                <span className="quick-tile-title">
                  {t.title}
                  <ChevronRight size={15} aria-hidden="true" />
                </span>
                <span className="quick-tile-note">{t.note}</span>
              </span>
              <img className="quick-tile-img" src={t.image} alt="" aria-hidden="true" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuickActions;
