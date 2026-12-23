import { useEffect, useState, type FormEvent } from 'react';
import { Ambulance, ChevronLeft, MapPin, Phone, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PlacePicker, { type Goal } from '../../components/ride/PlacePicker';
import TripMap from '../../components/ride/TripMap';
import { AREAS } from '../../data/careData';
import { VEHICLES, fareFor } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useLang } from '../../hooks/usePrefs';
import { TRIP_STATUS } from '../../lib/clinicText';
import type { Trip, VehicleKind } from '../../lib/clinicTypes';
import { kmLabel, roadKm, travelMinutes } from '../../lib/geo';
import { tripPosition } from '../../lib/tripPosition';

const KINDS = Object.keys(VEHICLES) as VehicleKind[];
const STEPS = ['asked', 'coming', 'arrived', 'riding', 'done'] as const;

const Tracking = ({ trip, now }: { trip: Trip; now: number }) => {
  const { t, p, n, money } = useLang();
  const { view, act } = useCare();
  const org = view.orgs.find((o) => o.id === trip.orgId);
  const { minutesLeft } = tripPosition(trip, org, now);
  const names = [t('Asked', 'অনুরোধ'), t('Coming', 'আসছে'), t('Here', 'পৌঁছেছে'), t('Riding', 'যাত্রা')];
  const at = STEPS.indexOf(trip.status as (typeof STEPS)[number]);
  return (
    <>
      <div className="ride-now" aria-live="polite">
        <div><h1>{trip.status === 'asked' ? t('Finding an ambulance', 'অ্যাম্বুলেন্স খোঁজা হচ্ছে') : p(TRIP_STATUS[trip.status].label)}</h1><p className="c-sub">{trip.status === 'riding' ? trip.toName : trip.pickup}</p></div>
        {minutesLeft ? <p className="ride-eta"><b>{n(minutesLeft)}</b><small>{t('min', 'মিনিট')}</small></p> : null}
      </div>
      <ol className="ride-steps">{names.map((name, i) => <li key={name} className={i <= at ? 'is-done' : ''}>{name}</li>)}</ol>
      {trip.driver ? <div className="ride-driver"><span className="ride-face" aria-hidden="true">{trip.driver[0]}</span><div><strong>{trip.driver}</strong><small>{trip.plate}{org ? `, ${org.name}` : ''}</small></div><b>{money(trip.fare)}</b></div> : <p className="c-body">{t('Every driver on duty nearby can see your request. The fare will be ', 'কাছের সব চালক আপনার অনুরোধ দেখছেন। ভাড়া হবে ')}{money(trip.fare)}.</p>}
      <div className="two-col">
        <a className="c-btn c-btn--danger" href="tel:999"><Phone size={18} aria-hidden="true" /> {t('Call 999', '৯৯৯ কল')}</a>
        {trip.status === 'riding' ? <span className="c-btn c-btn--soft">{money(trip.fare)}</span> : <button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => act({ type: 'trip.step', id: trip.id, status: 'cancelled' })}>{t('Cancel', 'বাতিল')}</button>}
      </div>
      <p className="c-hint">{t('Demo trip. The position is worked out from distance and time, not from a tracker.', 'ডেমো যাত্রা। অবস্থান দূরত্ব ও সময় থেকে হিসাব করা, ট্র্যাকার থেকে নয়।')}</p>
    </>
  );
};

const Rate = ({ trip }: { trip: Trip }) => {
  const { t, n, money } = useLang();
  const { act } = useCare();
  return (
    <section className="ride-rate">
      <h1>{t('You have arrived', 'পৌঁছে গেছেন')}</h1>
      <p className="c-body">{trip.toName}, {money(trip.fare)}. {t(`How was ${trip.driver}?`, `${trip.driver} কেমন ছিলেন?`)}</p>
      <div className="ride-stars">{[1, 2, 3, 4, 5].map((s) => <button key={s} type="button" aria-label={t(`${s} of 5`, `৫-এ ${n(s)}`)} onClick={() => act({ type: 'trip.rate', id: trip.id, stars: s })}><Star size={30} aria-hidden="true" /></button>)}</div>
    </section>
  );
};

/** One screen, like calling a car: the map behind, the choice in a sheet. */
const CareAmbulance = () => {
  const { t, p, n, money } = useLang();
  const { view, act, signedIn } = useCare();
  const navigate = useNavigate();
  const here = useHere();
  const [kind, setKind] = useState<VehicleKind>('basic');
  const [goal, setGoal] = useState<Goal>();
  const [isPicking, setPicking] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 3000); return () => window.clearInterval(timer); }, []);
  const mine = view.trips.filter((x) => x.patientId === view.me.id);
  const trip = mine.find((x) => x.status !== 'done' && x.status !== 'cancelled');
  const unrated = trip ? undefined : mine.find((x) => x.status === 'done' && !x.stars);
  const past = mine.filter((x) => x.status === 'done' && x.stars);
  const nearest = view.orgs.filter((o) => o.kind === 'hospital' && o.state === 'active').sort((a, b) => roadKm(here, a) - roadKm(here, b))[0];
  const to: Goal | undefined = goal ?? (nearest && { name: nearest.name, lat: nearest.lat, lng: nearest.lng });
  const km = to ? roadKm(here, to) : 0;
  const car = trip && trip.status !== 'asked' ? tripPosition(trip, view.orgs.find((o) => o.id === trip.orgId), now).spot : undefined;

  const ask = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!to) return;
    const f = new FormData(e.currentTarget);
    void act({ type: 'trip.ask', orgId: '', kind, pickup: String(f.get('pickup')), phone: String(f.get('phone')), lat: here.lat, lng: here.lng, to });
  };

  return (
    <div className="screen care-screen ride-screen">
      <div className="ride-map"><TripMap from={trip ?? here} to={trip ? { lat: trip.toLat, lng: trip.toLng } : to} car={car} others={trip ? undefined : view.shifts} /></div>
      <button type="button" className="ride-back" onClick={() => navigate('/care')} aria-label={t('Go back', 'ফিরে যান')}><ChevronLeft size={24} /></button>
      <div className="ride-panel">
        {trip ? <Tracking trip={trip} now={now} /> : unrated ? <Rate trip={unrated} /> : (
          <form className="c-form" onSubmit={ask}>
            <h1>{t('Ambulance', 'অ্যাম্বুলেন্স')}</h1>
            <p className="ride-999"><Phone size={18} aria-hidden="true" /><span>{t('Cannot breathe, heavy bleeding or will not wake up?', 'শ্বাস নিতে পারছেন না, খুব রক্তক্ষরণ বা জ্ঞান নেই?')}</span><a href="tel:999">{t('Call 999', '৯৯৯ কল')}</a></p>
            <div className="ride-route">
              <label><i className="ride-pin ride-pin--start" aria-hidden="true" /><span className="sr-only">{t('Pick up from', 'কোথা থেকে নেবে')}</span><input name="pickup" required maxLength={160} placeholder={t('House, road, landmark', 'বাসা, রোড, চেনা জায়গা')} defaultValue={here.isExact ? '' : p(AREAS[here.area].name)} /></label>
              <button type="button" onClick={() => setPicking(true)}><i className="ride-pin ride-pin--end" aria-hidden="true" /><span>{to?.name ?? t('Choose a hospital', 'হাসপাতাল বেছে নিন')}</span><small>{n(kmLabel(km))} {t('km', 'কিমি')}</small></button>
            </div>
            <fieldset className="rides">
              <legend className="sr-only">{t('Which ambulance?', 'কোন অ্যাম্বুলেন্স?')}</legend>
              {KINDS.map((k) => (
                <label key={k} className={`ride${kind === k ? ' is-on' : ''}`}><input type="radio" name="kind" className="sr-only" checked={kind === k} onChange={() => setKind(k)} />
                  <span className="ride-icon"><Ambulance size={24} aria-hidden="true" /></span><span className="ride-text"><strong>{p(VEHICLES[k].name)}</strong><small>{{ basic: t('Stretcher and oxygen', 'স্ট্রেচার ও অক্সিজেন'), ac: t('Cooled, for longer trips', 'এসি, দূরের পথের জন্য'), icu: t('Ventilator and a nurse', 'ভেন্টিলেটর ও নার্স') }[k]}</small></span><b>{money(fareFor(k, km))}</b></label>
              ))}
            </fieldset>
            <label className="c-field"><span>{t('Mobile number for the driver', 'চালকের জন্য মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" autoComplete="tel-national" /></label>
            <button type="submit" className="c-btn c-btn--primary c-btn--block" disabled={!signedIn || !to}>{t('Ask for an ambulance', 'অ্যাম্বুলেন্স ডাকুন')}, {money(fareFor(kind, km))}</button>
            <p className="c-hint">{t(`About ${travelMinutes(km)} minutes of driving. Demo: no real ambulance is sent.`, `গাড়িতে প্রায় ${n(travelMinutes(km))} মিনিট। ডেমো: আসল অ্যাম্বুলেন্স যাবে না।`)}</p>
            {past.length ? <section><h2 className="c-h2">{t('Earlier trips', 'আগের যাত্রা')}</h2>{past.slice(0, 5).map((x) => <div key={x.id} className="fare"><span><MapPin size={15} aria-hidden="true" /> {x.toName}</span><strong>{money(x.fare)}</strong></div>)}</section> : null}
          </form>
        )}
      </div>
      {isPicking ? <PlacePicker from={here} onClose={() => setPicking(false)} onPick={(x) => { setGoal(x); setPicking(false); }} /> : null}
    </div>
  );
};

export default CareAmbulance;
