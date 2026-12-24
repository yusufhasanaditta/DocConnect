import { useState, type FormEvent } from 'react';
import { Navigation, Phone, Plus } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import OpsPage from '../../components/ops/OpsPage';
import { VEHICLES } from '../../data/plans';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { TRIP_STATUS } from '../../lib/clinicText';
import type { TripStatus, Vehicle, VehicleKind } from '../../lib/clinicTypes';
import { directionsUrl, kmLabel, roadKm } from '../../lib/geo';
import { tripPosition } from '../../lib/tripPosition';

const MOVING: TripStatus[] = ['coming', 'arrived', 'riding'];

const Ambulances = () => {
  const { t, p, n, money, ago } = useLang();
  const { view, act, org, post } = useOps();
  const now = useNow();
  const [editing, setEditing] = useState<Vehicle | 'new'>();
  const isDriver = post.job === 'driver';
  const trips = view.trips.filter((x) => x.orgId === org.id).sort((a, b) => b.at - a.at);
  const live = trips.filter((x) => x.status === 'asked' || MOVING.includes(x.status));
  const done = trips.filter((x) => x.status === 'done');
  const busy = new Set(trips.filter((x) => MOVING.includes(x.status)).map((x) => x.vehicleId));
  const free = view.vehicles.filter((v) => v.on && !busy.has(v.id));
  const drivers = view.staff.filter((x) => x.job === 'driver' && x.active);
  const next: Partial<Record<TripStatus, [TripStatus, string]>> = { coming: ['arrived', t('I am at the pickup', 'পৌঁছে গেছি')], arrived: ['riding', t('Patient is in, go', 'রোগী উঠেছেন, রওনা')], riding: ['done', t('Finished, fare taken', 'শেষ, ভাড়া নেওয়া')] };

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'vehicle.save', vehicle: { id: editing === 'new' ? undefined : editing?.id, plate: String(f.get('plate')), kind: f.get('kind') as VehicleKind, driverId: String(f.get('driver')), on: f.has('on'), model: String(f.get('model')), gear: String(f.get('gear')), licence: String(f.get('licence')), phone: String(f.get('phone')) } })) setEditing(undefined);
  };
  const car = editing === 'new' ? undefined : editing;

  return (
    <OpsPage title={isDriver ? t('My trips', 'আমার ট্রিপ') : t('Ambulances', 'অ্যাম্বুলেন্স')} action={isDriver ? null : <button type="button" className="c-btn c-btn--soft" onClick={() => setEditing('new')}><Plus size={17} aria-hidden="true" /> {t('Add a vehicle', 'গাড়ি যোগ')}</button>}>
      {live.length ? (
        <div className="c-list">
          {live.map((x) => {
            const step = next[x.status];
            const { minutesLeft } = tripPosition(x, org, now);
            return (
              <article key={x.id} id={x.id} className="c-card trip-card">
                <div className="c-head"><h2>{x.patientName}</h2><Chip tone={TRIP_STATUS[x.status].tone} label={{ asked: t('Needs a vehicle', 'গাড়ি দরকার'), coming: t('Going to the patient', 'রোগীর দিকে যাচ্ছে'), arrived: p(TRIP_STATUS.arrived.label), riding: p(TRIP_STATUS.riding.label), done: '', cancelled: '' }[x.status]} /></div>
                <p>{x.pickup}<br /><span className="c-sub">{n(kmLabel(roadKm(x, org)))} {t('km', 'কিমি')}, {p(VEHICLES[x.kind].name)}, {money(x.fare)}, {ago(x.at, Math.max(now, x.at))}{minutesLeft ? `, ${t(`about ${minutesLeft} min left`, `আর প্রায় ${n(minutesLeft)} মিনিট`)}` : ''}</span></p>
                {x.plate ? <p className="c-sub">{x.plate}, {x.driver}</p> : null}
                <div className="doc-actions" style={{ marginInline: 0 }}>
                  <a className="c-btn c-btn--soft" href={`tel:${x.phone}`}><Phone size={17} aria-hidden="true" /> {t('Call', 'কল')}</a>
                  <a className="c-btn c-btn--soft" href={directionsUrl(x.status === 'riding' ? org : x)} target="_blank" rel="noreferrer"><Navigation size={17} aria-hidden="true" /> {t('Directions', 'পথ')}</a>
                  {step ? <button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'trip.step', id: x.id, status: step[0] })}>{step[1]}</button> : null}
                </div>
                {x.status === 'asked' && !isDriver ? (
                  <div className="found"><strong>{t('Send', 'পাঠান')}</strong>{free.map((v) => <button key={v.id} type="button" onClick={() => act({ type: 'trip.assign', id: x.id, vehicleId: v.id })}><span><strong>{v.plate}</strong><small>{p(VEHICLES[v.kind].name)}, {drivers.find((d) => d.id === v.driverId)?.name ?? t('no driver', 'চালক নেই')}</small></span></button>)}{free.length ? null : <p className="c-sub">{t('Every vehicle is out.', 'সব গাড়ি বাইরে।')}</p>}</div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : <p className="c-sub">{t('No calls right now.', 'এখন কোনো কল নেই।')}</p>}
      <section><h2 className="c-h2">{t('Fleet', 'গাড়ি')}</h2>
        <ul className="ops-list">{view.vehicles.map((v) => <li key={v.id}><div className="grow"><strong>{v.plate}</strong><small>{p(VEHICLES[v.kind].name)}{isDriver ? '' : `, ${drivers.find((d) => d.id === v.driverId)?.name ?? t('no driver', 'চালক নেই')}`}{v.model ? `, ${v.model}` : ''}</small>{v.gear ? <small>{v.gear}</small> : null}<small>{t(`${done.filter((x) => x.vehicleId === v.id).length} trips done`, `${n(done.filter((x) => x.vehicleId === v.id).length)}টি ট্রিপ শেষ`)}</small></div>{v.phone && !isDriver ? <a className="icon-btn" href={`tel:${v.phone}`} aria-label={t(`Call ${v.plate}`, `${v.plate}-এ কল`)}><Phone size={17} /></a> : null}<Chip tone={busy.has(v.id) ? 'busy' : v.on ? 'now' : 'off'} label={busy.has(v.id) ? t('On a trip', 'ট্রিপে') : v.on ? t('Ready', 'প্রস্তুত') : t('Off the road', 'বন্ধ')} />{isDriver ? null : <button type="button" className="c-btn c-btn--soft" onClick={() => setEditing(v)}>{t('Edit', 'বদলান')}</button>}</li>)}</ul></section>
      {done.length ? <section><h2 className="c-h2">{t('Finished', 'শেষ হওয়া')}</h2><ul className="ops-list">{done.slice(0, 15).map((x) => <li key={x.id}><div className="grow"><strong>{x.patientName}</strong><small>{x.pickup}, {x.plate}</small></div><span className="sum">{money(x.fare)}</span></li>)}</ul></section> : null}
      {editing ? (
        <Sheet title={car?.plate ?? t('Add a vehicle', 'গাড়ি যোগ')} onClose={() => setEditing(undefined)} footer={<button type="submit" form="car" className="c-btn c-btn--primary c-btn--block">{t('Save', 'রাখুন')}</button>}>
          <form id="car" className="c-form" onSubmit={save}>
            <label className="c-field"><span>{t('Number plate', 'নম্বর প্লেট')}</span><input className="form-input" name="plate" required maxLength={30} defaultValue={car?.plate} /></label>
            <label className="c-field"><span>{t('Kind', 'ধরন')}</span><select className="form-input" name="kind" defaultValue={car?.kind}>{(Object.keys(VEHICLES) as VehicleKind[]).map((k) => <option key={k} value={k}>{p(VEHICLES[k].name)}</option>)}</select></label>
            <label className="c-field"><span>{t('Model', 'মডেল')}</span><input className="form-input" name="model" maxLength={60} defaultValue={car?.model} /></label>
            <label className="c-field"><span>{t('On board: oxygen, stretcher and so on', 'ভেতরে যা আছে: অক্সিজেন, স্ট্রেচার ইত্যাদি')}</span><input className="form-input" name="gear" maxLength={200} defaultValue={car?.gear} /></label>
            <label className="c-field"><span>{t('Driver', 'চালক')}</span><select className="form-input" name="driver" defaultValue={car?.driverId}><option value="">{t('None', 'নেই')}</option>{drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
            <div className="two-col"><label className="c-field"><span>{t("Driver's licence", 'চালকের লাইসেন্স')}</span><input className="form-input" name="licence" maxLength={40} defaultValue={car?.licence} /></label><label className="c-field"><span>{t('Phone in the vehicle', 'গাড়ির ফোন')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" pattern="01[0-9]{9}" defaultValue={car?.phone} /></label></div>
            {drivers.length ? null : <p className="c-hint">{t('A driver gets a sign-in under People.', 'চালকের অ্যাকাউন্ট খুলুন কর্মী পাতা থেকে।')}</p>}
            <label className="c-switch"><span>{t('Ready for calls', 'কলের জন্য প্রস্তুত')}</span><input type="checkbox" name="on" defaultChecked={car?.on ?? true} /></label>
          </form>
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default Ambulances;
