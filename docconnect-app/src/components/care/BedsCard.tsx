import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import type { Module } from '../../lib/clinicTypes';
import { EmergencyChip } from './CareBits';

/** The hospital's public numbers, on its own dashboard. */
const BedsCard = () => {
  const { view } = useCare();
  const { ago } = useLang();
  const now = useNow();
  const beds = view.beds[view.me.id];
  if (!beds) return null;
  const has = (part: Module) => view.orgs.find((o) => o.id === view.me.id)?.modules.includes(part) ?? true;
  return (
    <Link to="/hospital/live" className="beds-card">
      <span className="beds-card-head"><strong>What patients see now</strong><EmergencyChip state={beds.emergency} /><ChevronRight size={18} aria-hidden="true" /></span>
      <span className="beds-card-row">
        {has('wards') ? <><span><b>{beds.icuFree}</b>ICU beds free</span><span><b>{beds.wardFree}</b>ward beds free</span></> : null}{has('ambulance') ? <span><b>{beds.ambulances}</b>ambulances ready</span> : null}
      </span>
      <small>Updated {ago(beds.updatedAt, Math.max(now, beds.updatedAt))}</small>
    </Link>
  );
};

export default BedsCard;
