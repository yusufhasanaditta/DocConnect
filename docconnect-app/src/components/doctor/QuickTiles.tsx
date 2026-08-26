import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { QUICK_TILES } from '../../data/spotlightData';

/** Wide promo tiles in a horizontal rail. Each names its destination, states
 *  the one number that makes it worth tapping, and carries its own tint. */
const QuickTiles = () => {
  const navigate = useNavigate();

  return (
    <div className="hscroll quick-rail">
      {QUICK_TILES.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`quick-tile tint-${t.tint}`}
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
  );
};

export default QuickTiles;
