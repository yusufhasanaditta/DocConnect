import { ShieldAlert } from 'lucide-react';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';

/** Sits over every hospital screen until someone answers. */
const AlertBanner = () => {
  const { view, act } = useCare();
  const { p, ago } = useLang();
  const now = useNow();
  const alert = view.alerts.find((a) => a.status === 'open');
  if (!alert) return null;
  return (
    <div className="alert-banner" role="alert">
      <ShieldAlert size={26} aria-hidden="true" />
      <span><strong>{p(careDoctor(alert.doctorId)!.name)} needs help</strong>{alert.place}, {ago(alert.at, Math.max(now, alert.at))}</span>
      <button type="button" className="c-btn c-btn--white" onClick={() => act({ type: 'alert.set', id: alert.id, status: 'coming' })}>Send help</button>
    </div>
  );
};

export default AlertBanner;
