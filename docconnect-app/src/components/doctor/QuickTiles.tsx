import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuickTiles } from '../../hooks/useQuickTiles';

/** Promo tiles: a swipeable rail on Home, a grid on their own page. */
const QuickTiles = ({ grid }: { grid?: boolean }) => {
  const navigate = useNavigate();
  const tiles = useQuickTiles();

  return (
    <div className={grid ? 'quick-tiles-grid' : 'hscroll quick-rail'}>
      {tiles.map((t) => (
        <button key={t.id} type="button" className={`quick-tile tint-${t.tint}`} onClick={() => navigate(t.to)}>
          <span className="quick-tile-body">
            <span className="quick-tile-label">{t.label}</span>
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
