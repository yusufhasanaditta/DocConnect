import { Award, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Meter } from './Primitives';
import { useCme } from '../../context/selectors';

const CmeCard = () => {
  const navigate = useNavigate();
  const cme = useCme();
  return (
    <button type="button" className="cme-card" onClick={() => navigate('/app/cme')}>
      <span className="cme-icon"><Award size={20} aria-hidden="true" /></span>
      <span className="cme-body">
        <span className="cme-head">
          <span className="cme-title">CME Credits</span>
          <span className="cme-value">{cme.earned}<span className="cme-target"> / {cme.target}</span></span>
        </span>
        <Meter value={cme.percent} label="CME credits earned this year" />
        <span className="cme-note">{cme.remaining ? `${cme.remaining} credits to your annual target` : 'Annual target reached'}</span>
      </span>
      <ChevronRight size={18} aria-hidden="true" />
    </button>
  );
};

export default CmeCard;
