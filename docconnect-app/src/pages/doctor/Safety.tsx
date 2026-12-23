import { useState } from 'react';
import { Phone } from 'lucide-react';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { Chip } from '../../components/care/CareBits';
import HoldButton from '../../components/care/HoldButton';
import { careDoctor, careHospital } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useCareWork } from '../../hooks/useCareWork';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { ALERT_STATUS } from '../../lib/careStatus';

const PLACES = ['Emergency room', 'Outpatient room', 'Ward', 'Reception', 'Car park'];

/** For a doctor facing threats at work: one held press tells the hospital's
 *  desk who needs help and where. */
const Safety = () => {
  const { view, act } = useCare();
  const { p, ago } = useLang();
  const now = useNow();
  const { openAlert } = useCareWork();
  const hospitals = (careDoctor(view.me.id)?.hospitals ?? []).map((id) => careHospital(id)).filter((h) => h !== undefined);
  const [hospitalId, setHospitalId] = useState(hospitals[0]?.id ?? '');
  const [place, setPlace] = useState(PLACES[0]);

  return (
    <div className="screen">
      <TopBar title="Safety" />
      <div className="screen-pad work-page safety">
        {openAlert ? (
          <section className="alert-live" role="status">
            <h2>{openAlert.status === 'coming' ? 'Help is on the way' : 'The desk has been alerted'}</h2>
            <p>{openAlert.place}, {p(careHospital(openAlert.hospitalId)!.name)}. Sent {ago(openAlert.at, Math.max(now, openAlert.at))}.</p>
            {openAlert.status === 'open' ? <p>Nobody has answered yet. If you are in danger, call 999.</p> : null}
            <button type="button" className="c-btn c-btn--white c-btn--block" onClick={() => act({ type: 'alert.set', id: openAlert.id, status: 'closed' })}>I am safe now</button>
          </section>
        ) : (
          <>
            <p className="c-body">Threatened by a patient, relative or anyone else? This alerts the hospital desk with your name and location.</p>
            <HoldButton label="Call for help" onHeld={() => act({ type: 'alert.raise', hospitalId, place })} />
            <div className="two-col">
              <label className="c-field"><span>Hospital</span><select className="form-input" value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>{hospitals.map((h) => <option key={h.id} value={h.id}>{p(h.name)}</option>)}</select></label>
              <label className="c-field"><span>Where you are</span><select className="form-input" value={place} onChange={(e) => setPlace(e.target.value)}>{PLACES.map((x) => <option key={x}>{x}</option>)}</select></label>
            </div>
          </>
        )}
        <a href="tel:999" className="c-btn c-btn--danger c-btn--block"><Phone size={18} aria-hidden="true" /> Call 999 for the police</a>
        <p className="c-hint">The alert reaches a hospital only while its desk has DocConnect open. It does not call the police.</p>
        {view.alerts.length ? (
          <>
            <SectionHeader title="Your alerts" />
            <ul className="queue-list">{view.alerts.map((a) => <li key={a.id}><span><strong>{a.place}</strong><small>{p(careHospital(a.hospitalId)!.name)}, {ago(a.at, Math.max(now, a.at))}</small></span><Chip tone={ALERT_STATUS[a.status].tone} label={ALERT_STATUS[a.status].label} /></li>)}</ul>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default Safety;
