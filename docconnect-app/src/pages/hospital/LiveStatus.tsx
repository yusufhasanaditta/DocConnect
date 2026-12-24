import type { Module } from '../../lib/clinicTypes';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { Chip } from '../../components/care/CareBits';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { ALERT_STATUS, EMERGENCY_STATUS } from '../../lib/careStatus';
import type { Beds, EmergencyState } from '../../lib/careTypes';

type Counts = Omit<Beds, 'updatedAt'>;
const MAX_AMBULANCES = 100;

/** The desk's one job: keep these numbers true. Patients in an emergency
 *  choose where to go from them. */
const LiveStatus = () => {
  const { view, act } = useCare();
  const { p, ago } = useLang();
  const now = useNow();
  const toast = useToast();
  const { updatedAt, ...saved } = view.beds[view.me.id];
  const [edits, setEdits] = useState<Partial<Counts>>({});
  const beds: Counts = { ...saved, ...edits };
  const changed = Object.keys(edits).length > 0;

  const has = (part: Module) => view.orgs.find((o) => o.id === view.me.id)?.modules.includes(part) ?? true;
  // With wards set up, free beds are counted from the wards themselves.
  const counted = has('wards') && view.wards.some((w) => w.orgId === view.me.id);
  const rows = ([
    { key: 'icuFree', label: 'ICU beds free', max: beds.icuTotal, of: ` of ${beds.icuTotal}` },
    { key: 'wardFree', label: 'Ward beds free', max: beds.wardTotal, of: ` of ${beds.wardTotal}` },
    { key: 'ambulances', label: 'Ambulances ready', max: MAX_AMBULANCES, of: '' },
  ] as const).filter((r) => (r.key === 'ambulances' ? has('ambulance') : has('wards') && !counted));
  const set = (key: typeof rows[number]['key'], value: number, max: number) =>
    setEdits((e) => ({ ...e, [key]: Math.min(max, Math.max(0, Math.trunc(value) || 0)) }));
  const publish = async () => {
    if (await act({ type: 'beds.set', beds })) { setEdits({}); toast('Patients see the new numbers now'); }
  };

  return (
    <>
      <div className="screen">
        <TopBar title="Live status" subtitle={`Updated ${ago(updatedAt, Math.max(now, updatedAt))}`} />
        <div className="screen-pad work-page">
          <SectionHeader title="Emergency department" />
          <div className="seg" role="group" aria-label="Emergency department">
            {(Object.keys(EMERGENCY_STATUS) as EmergencyState[]).map((s) => <button key={s} type="button" aria-pressed={beds.emergency === s} onClick={() => setEdits((e) => ({ ...e, emergency: s }))}>{EMERGENCY_STATUS[s].label[0]}</button>)}
          </div>
          {rows.length ? <SectionHeader title={rows.length === 3 ? 'Beds and ambulances' : has('ambulance') ? 'Ambulances' : 'Beds'} /> : null}
          {counted ? <p className="c-sub">{beds.icuFree} of {beds.icuTotal} ICU beds and {beds.wardFree} of {beds.wardTotal} ward beds are free, counted from <Link to="/hospital/clinic/wards">Wards</Link>.</p> : null}
          <div className="steppers">
            {rows.map(({ key, label, max, of }) => (
              <div key={key} className="stepper-row">
                <label htmlFor={key}>{label}<small>{of}</small></label>
                <button type="button" aria-label={`One fewer, ${label}`} disabled={beds[key] <= 0} onClick={() => set(key, beds[key] - 1, max)}><Minus size={20} /></button>
                <input id={key} type="number" inputMode="numeric" min={0} max={max} value={beds[key]} onChange={(e) => set(key, Number(e.target.value), max)} />
                <button type="button" aria-label={`One more, ${label}`} disabled={beds[key] >= max} onClick={() => set(key, beds[key] + 1, max)}><Plus size={20} /></button>
              </div>
            ))}
          </div>
          <SectionHeader title="Staff safety alerts" />
          {view.alerts.length ? (
            <ul className="queue-list">
              {view.alerts.map((a) => (
                <li key={a.id}>
                  <span><strong>{p(careDoctor(a.doctorId)!.name)}</strong><small>{a.place}, {ago(a.at, Math.max(now, a.at))}</small></span>
                  {a.status === 'closed' ? <Chip tone={ALERT_STATUS.closed.tone} label={p(ALERT_STATUS.closed.label)} /> : <button type="button" className="c-btn c-btn--soft" onClick={() => act({ type: 'alert.set', id: a.id, status: a.status === 'open' ? 'coming' : 'closed' })}>{a.status === 'open' ? 'Send help' : 'Close alert'}</button>}
                </li>
              ))}
            </ul>
          ) : <p className="c-hint">When a doctor holds their safety button, a red banner appears on every screen here.</p>}
        </div>
      </div>
      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" disabled={!changed} onClick={() => setEdits({})}>Undo changes</button>
        <button type="button" className="btn-primary" disabled={!changed} onClick={publish}>Publish</button>
      </div>
    </>
  );
};

export default LiveStatus;
