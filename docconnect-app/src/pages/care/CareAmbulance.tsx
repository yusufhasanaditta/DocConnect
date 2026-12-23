import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Ambulance, Phone } from 'lucide-react';
import { Chip } from '../../components/care/CareBits';
import CareMap from '../../components/care/CareMap';
import CareTop from '../../components/care/CareTop';
import { AREAS, careHospital } from '../../data/careData';
import { VEHICLES, fareFor } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useLang } from '../../hooks/usePrefs';
import { TRIP_STATUS } from '../../lib/clinicText';
import type { Trip, VehicleKind } from '../../lib/clinicTypes';
import { kmLabel, roadKm } from '../../lib/geo';
import { tripPosition } from '../../lib/tripPosition';

const KINDS = Object.keys(VEHICLES) as VehicleKind[];

const Tracking = ({ trip }: { trip: Trip }) => {
  const { t, p, n, money } = useLang();
  const { view, act } = useCare();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 4000); return () => window.clearInterval(timer); }, []);
  const org = view.orgs.find((o) => o.id === trip.orgId);
  const hospital = careHospital(trip.orgId);
  const shown = useMemo(() => (hospital ? [hospital] : []), [hospital]);
  if (!org) return null;
  const { spot, minutesLeft } = tripPosition(trip, org, now);
  const steps = ['asked', 'coming', 'arrived', 'riding', 'done'] as const;
  const names = [t('Asked', 'অনুরোধ'), t('Coming', 'আসছে'), t('Arrived', 'পৌঁছেছে'), t('Riding', 'যাত্রা')];
  const at = steps.indexOf(trip.status as (typeof steps)[number]);
  return (
    <div className="visit-grid">
      <div>
        <section className="track-card is-turn" aria-live="polite">
          <div className="track-serial"><small>{t('Minutes', 'মিনিট')}</small><b>{minutesLeft ? n(minutesLeft) : '-'}</b></div>
          <div className="track-main"><h2>{p(TRIP_STATUS[trip.status].label)}</h2><p>{org.name}</p></div>
          <ol className="track-steps">{names.map((name, i) => <li key={name} className={i <= at ? 'is-done' : ''}><i aria-hidden="true" />{name}</li>)}</ol>
        </section>
        <section className="c-card visit-info">
          <dl>
            {trip.plate ? <div><dt>{t('Ambulance', 'অ্যাম্বুলেন্স')}</dt><dd>{trip.plate}</dd></div> : null}
            {trip.driver ? <div><dt>{t('Driver', 'চালক')}</dt><dd>{trip.driver}</dd></div> : null}
            <div><dt>{t('Pickup', 'কোথা থেকে')}</dt><dd>{trip.pickup}</dd></div>
            <div><dt>{t('Fare', 'ভাড়া')}</dt><dd>{money(trip.fare)}</dd></div>
          </dl>
        </section>
        <div className="visit-actions">
          <a className="c-btn c-btn--danger" href="tel:999"><Phone size={17} aria-hidden="true" /> {t('Call 999', '৯৯৯ কল করুন')}</a>
          {trip.status === 'asked' ? <button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => act({ type: 'trip.step', id: trip.id, status: 'cancelled' })}>{t('Cancel', 'বাতিল')}</button> : null}
        </div>
        <p className="c-hint">{t('The position is estimated from distance and time. Ambulances here have no tracker, and this one is a demo.', 'অবস্থান দূরত্ব ও সময় থেকে অনুমান করা। গাড়িতে ট্র্যাকার নেই, আর এটি একটি ডেমো।')}</p>
      </div>
      <div className="track-map"><CareMap hospitals={shown} routeTo={org.id} car={trip.status === 'asked' ? undefined : spot} from={trip} /></div>
    </div>
  );
};

const CareAmbulance = () => {
  const { t, p, n, money } = useLang();
  const { view, act, signedIn } = useCare();
  const here = useHere();
  const [kind, setKind] = useState<VehicleKind>('basic');
  const [orgId, setOrg] = useState('');
  const trip = view.trips.find((x) => x.status !== 'done' && x.status !== 'cancelled' && x.patientId === view.me.id);
  const past = view.trips.filter((x) => x.status === 'done');
  const hospitals = view.orgs.filter((o) => o.modules.includes('ambulance') && o.state === 'active').sort((a, b) => roadKm(here, a) - roadKm(here, b)).slice(0, 4);
  const org = hospitals.find((o) => o.id === orgId) ?? hospitals[0];

  const ask = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const page = e.currentTarget.closest('.screen');
    act({ type: 'trip.ask', orgId: org.id, kind, pickup: String(f.get('pickup')), phone: String(f.get('phone')), lat: here.lat, lng: here.lng }).then((done) => { if (done) page?.scrollTo({ top: 0 }); });
  };

  return (
    <div className="screen care-screen">
      <CareTop title={t('Ambulance', 'অ্যাম্বুলেন্স')} right={<a className="c-btn c-btn--danger" href="tel:999"><Phone size={17} aria-hidden="true" /> {t('999', '৯৯৯')}</a>} />
      <div className={`care-pad${trip ? '' : ' book-page'}`}>
        {trip ? <Tracking trip={trip} /> : (
          <>
            <p className="c-body">{t('If someone cannot breathe, is bleeding badly or will not wake up, call 999 first.', 'শ্বাস নিতে না পারলে, খুব রক্তক্ষরণ হলে বা জ্ঞান না ফিরলে আগে ৯৯৯-এ কল করুন।')}</p>
            <form className="c-form" onSubmit={ask}>
              <fieldset className="rides">
                <legend>{t('Which ambulance?', 'কোন অ্যাম্বুলেন্স?')}</legend>
                {KINDS.map((k) => (
                  <label key={k} className={`ride${kind === k ? ' is-on' : ''}`}><input type="radio" name="kind" className="sr-only" checked={kind === k} onChange={() => setKind(k)} />
                    <span className="ride-icon"><Ambulance size={24} aria-hidden="true" /></span><span className="ride-text"><strong>{p(VEHICLES[k].name)}</strong><small>{{ basic: t('Stretcher and oxygen', 'স্ট্রেচার ও অক্সিজেন'), ac: t('Cooled, for longer trips', 'এসি, দূরের পথের জন্য'), icu: t('Ventilator and a nurse', 'ভেন্টিলেটর ও নার্স') }[k]}</small></span><b>{org ? money(fareFor(k, roadKm(here, org))) : ''}</b></label>
                ))}
              </fieldset>
              <fieldset>
                <legend>{t('Take me to', 'কোথায় যাবেন')}</legend>
                <div className="pick-grid">{hospitals.map((o) => <button key={o.id} type="button" className="pick" aria-pressed={org?.id === o.id} onClick={() => setOrg(o.id)}>{o.name}, {n(kmLabel(roadKm(here, o)))} {t('km', 'কিমি')}</button>)}</div>
              </fieldset>
              <label className="c-field"><span>{t('Pick up from', 'কোথা থেকে নেবে')}</span><input className="form-input" name="pickup" required maxLength={160} placeholder={t('House, road, landmark', 'বাসা, রোড, চেনা জায়গা')} defaultValue={here.isExact ? '' : p(AREAS[here.area].name)} /></label>
              <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" autoComplete="tel-national" /></label>
              <button type="submit" className="c-btn c-btn--primary c-btn--block" disabled={!signedIn || !org}>{t('Ask for an ambulance', 'অ্যাম্বুলেন্স ডাকুন')}</button>
              <p className="c-hint">{t('Demo: no real ambulance is sent.', 'ডেমো: আসল কোনো অ্যাম্বুলেন্স যাবে না।')}</p>
            </form>
            {past.length ? <section><h2 className="c-h2">{t('Earlier', 'আগের')}</h2>{past.map((x) => <div key={x.id} className="fare"><span>{x.pickup}<br /><Chip tone="off" label={p(TRIP_STATUS.done.label)} /></span><strong>{money(x.fare)}</strong></div>)}</section> : null}
          </>
        )}
      </div>
    </div>
  );
};

export default CareAmbulance;
