import { Send, ShieldAlert, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCareWork } from '../../hooks/useCareWork';

/** The three care tools a doctor needs within one tap of Home. */
const CareStrip = () => {
  const { waiting, newReferrals, openAlert } = useCareWork();
  return (
    <nav className="care-strip" aria-label="Patients and safety">
      <Link to="/app/patients"><Users size={20} aria-hidden="true" /><span><strong>Patients</strong>{waiting.length} waiting</span></Link>
      <Link to="/app/referrals"><Send size={20} aria-hidden="true" /><span><strong>Referrals</strong>{newReferrals ? `${newReferrals} new` : 'None new'}</span></Link>
      <Link to="/app/safety" className="is-sos"><ShieldAlert size={20} aria-hidden="true" /><span><strong>Safety</strong>{openAlert ? 'Alert open' : 'Call for help'}</span></Link>
    </nav>
  );
};

export default CareStrip;
