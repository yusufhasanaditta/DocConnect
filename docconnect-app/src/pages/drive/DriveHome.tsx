import { useEffect, useState } from 'react';
import { Navigation, Phone, Power } from 'lucide-react';
import TripMap from '../../components/ride/TripMap';
import { VEHICLES } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { locate, useHere } from '../../hooks/useHere';
import { useLang } from '../../hooks/usePrefs';
import type { Trip, TripStatus } from '../../lib/clinicTypes';
import { directionsUrl, kmLabel, roadKm, travelMinutes } from '../../lib/geo';
import { tripPosition } from '../../lib/tripPosition';

const Call = ({ trip, km, now, onSkip }: { trip: Trip; km: number; now: number; onSkip: () => void }) => {
  const { t, p, n, money } = useLang();
  const { act } = useCare();
  const wait = Math.max(0, Math.round((now - trip.at) / 1000));
  return (
    <section className="drive-call" aria-live="assertive">
      <div className="drive-call-top"><strong>{money(trip.fare)}</strong><span>{p(VEHICLES[trip.kind].name)}</span><small>{wait < 60 ? t(`${wait} s ago`, `${n(wait)} সে. আগে`) : t(`${Math.round(wait / 60)} min ago`, `${n(Math.round(wait / 60))} মি. আগে`)}</small></div>
      <ol className="drive-route"><li><small>{t(`Pickup, ${kmLabel(km)} km, ${travelMinutes(km)} min away`, `রোগী, ${n(kmLabel(km))} কিমি, ${n(travelMinutes(km))} মিনিট দূরে`)}</small>{trip.pickup}</li><li><small>{t('Take to', 'নিয়ে যাবেন')}</small>{trip.toName}</li></ol>
      <div className="drive-call-do"><button type="button" className="c-btn c-btn--quiet" onClick={onSkip}>{t('Skip', 'বাদ')}</button><button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'trip.take', id: trip.id })}>{t('Accept', 'গ্রহণ')}</button></div>
    </section>
  );
};

const DriveHome = () => {
  const { t, n, money } = useLang();
  const { view, act } = useCare();
  const here = useHere();
  const [skipped, setSkipped] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 2000); return () => window.clearInterval(timer); }, []);
  const org = view.orgs.find((o) => o.id === view.post?.orgId);
  const shift = view.shifts.find((x) => x.id === view.me.id);
  const vehicle = view.vehicles.find((v) => v.driverId === view.me.id && v.on);
  const trip = view.trips.find((x) => x.driverId === view.me.id && ['coming', 'arrived', 'riding'].includes(x.status));
  const base = shift ?? org ?? here;
  const calls = view.trips.filter((x) => x.status === 'asked' && !skipped.includes(x.id)).map((x) => ({ x, km: roadKm(base, x) })).sort((a, b) => a.km - b.km);

  const toggle = async () => {
    setBusy(true);
    // Refused or outside the country: the service's own address stands in.
    const spot = shift ?? await new Promise<{ lat: number; lng: number } | undefined>((done) => {
      locate(true).then((r) => (r === 'ok' ? navigator.geolocation.getCurrentPosition(({ coords }) => done({ lat: coords.latitude, lng: coords.longitude }), () => done(undefined), { maximumAge: 60_000 }) : done(undefined)));
    }) ?? org ?? here;
    await act({ type: 'drive.set', on: !shift, lat: spot.lat, lng: spot.lng });
    setBusy(false);
  };
  const next: Partial<Record<TripStatus, [TripStatus, string]>> = { coming: ['arrived', t('I am at the pickup', 'রোগীর কাছে পৌঁছেছি')], arrived: ['riding', t('Patient is in, start', 'রোগী উঠেছেন, রওনা')], riding: ['done', t('Finish, fare taken', 'শেষ, ভাড়া নিয়েছি')] };
  const step = trip && next[trip.status];
  const goal = trip && (trip.status === 'riding' ? { lat: trip.toLat, lng: trip.toLng } : trip);
  const live = trip ? tripPosition(trip, org, now, shift) : undefined;

  return (
    <div className="drive-home">
      <h1 className="sr-only">{t('Drive', 'চালান')}</h1>
      <div className="ride-map"><TripMap from={trip ?? calls[0]?.x ?? base} to={trip ? { lat: trip.toLat, lng: trip.toLng } : calls[0] && shift ? { lat: calls[0].x.toLat, lng: calls[0].x.toLng } : undefined} car={live?.spot ?? shift} /></div>
      <div className={`drive-status${shift ? ' is-on' : ''}`} role="status"><i aria-hidden="true" />{trip ? t('On a trip', 'ট্রিপে আছেন') : shift ? t('Online, waiting for calls', 'অনলাইন, কলের অপেক্ষায়') : t('Offline', 'অফলাইন')}<small>{vehicle?.plate ?? t('No vehicle given to you yet', 'আপনাকে এখনো গাড়ি দেওয়া হয়নি')}</small></div>
      <div className="drive-panel">
        {trip && goal ? (
          <section className="drive-trip">
            <div className="ride-now"><div><h2>{trip.status === 'riding' ? trip.toName : trip.pickup}</h2><p className="c-sub">{trip.patientName}, {money(trip.fare)}</p></div>{live?.minutesLeft ? <p className="ride-eta"><b>{n(live.minutesLeft)}</b><small>{t('min', 'মিনিট')}</small></p> : null}</div>
            <div className="two-col"><a className="c-btn c-btn--soft" href={`tel:${trip.phone}`}><Phone size={18} aria-hidden="true" /> {t('Call patient', 'রোগীকে কল')}</a><a className="c-btn c-btn--soft" href={directionsUrl(goal)} target="_blank" rel="noreferrer"><Navigation size={18} aria-hidden="true" /> {t('Navigate', 'পথ দেখান')}</a></div>
            {step ? <button type="button" className="c-btn c-btn--primary c-btn--block drive-big" onClick={() => act({ type: 'trip.step', id: trip.id, status: step[0] })}>{step[1]}</button> : null}
          </section>
        ) : shift && calls[0] ? <Call trip={calls[0].x} km={calls[0].km} now={now} onSkip={() => setSkipped([...skipped, calls[0].x.id])} /> : (
          <section className="drive-idle"><h2>{shift ? t('Looking for calls near you', 'কাছের কল খোঁজা হচ্ছে') : t('Go online to get calls', 'কল পেতে অনলাইন হোন')}</h2><p className="c-sub">{shift ? t('Keep this screen open. In the demo a sample call arrives within a minute.', 'এই স্ক্রিন খোলা রাখুন। ডেমোতে এক মিনিটের মধ্যে নমুনা কল আসে।') : t('Your position is shared only while you are online.', 'শুধু অনলাইন থাকলে আপনার অবস্থান দেখানো হয়।')}</p></section>
        )}
        {trip ? null : <button type="button" className={`drive-power${shift ? ' is-on' : ''}`} onClick={toggle} disabled={busy || !vehicle} aria-pressed={Boolean(shift)}><Power size={22} aria-hidden="true" /> {shift ? t('Go offline', 'অফলাইন হোন') : t('Go online', 'অনলাইন হোন')}</button>}
      </div>
    </div>
  );
};

export default DriveHome;
