import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';

/** Screen title. Back falls to the map when the page was opened directly. */
const CareTop = ({ title, right }: { title: string; right?: ReactNode }) => {
  const navigate = useNavigate();
  const { key } = useLocation();
  const { t } = useLang();
  return (
    <header className="topbar care-topbar">
      <button type="button" className="icon-btn" onClick={() => (key === 'default' ? navigate('/care') : navigate(-1))} aria-label={t('Go back', 'ফিরে যান')}>
        <ChevronLeft size={22} />
      </button>
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-right">{right}</div>
    </header>
  );
};

export default CareTop;
