import { useState, type FormEvent } from 'react';
import { FlaskConical, MapPin, Phone, Plus, Trash2, UsersRound } from 'lucide-react';
import { TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { Chip } from '../../components/care/CareBits';
import HoldButton from '../../components/care/HoldButton';
import SosPeople from '../../components/health/SosPeople';
import { careDoctor, careHospital, type Pair } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useCareWork } from '../../hooks/useCareWork';
import { locate, useHere } from '../../hooks/useHere';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { useToast } from '../../hooks/useToast';
import { ALERT_STATUS } from '../../lib/careStatus';

const PLACES: Pair[] = [['Emergency room', 'জরুরি বিভাগ'], ['Outpatient room', 'বহির্বিভাগ'], ['Ward', 'ওয়ার্ড'], ['Reception', 'রিসেপশন'], ['Car park', 'গাড়ি রাখার জায়গা'], ['My chamber', 'আমার চেম্বার'], ['On the way', 'রাস্তায়']];

/** For a doctor facing threats at work: one held press tells the hospital's
 *  desk who needs help and where, and has a message ready for the people the
 *  doctor trusts. */
const Safety = () => {
  const { view, act } = useCare();
  const { t, p, n, ago } = useLang();
  const stamp = useStamp();
  const now = useNow();
  const toast = useToast();
  const here = useHere();
  const { openAlert } = useCareWork();
  const hospitals = (careDoctor(view.me.id)?.hospitals ?? []).map((id) => careHospital(id)).filter((h) => h !== undefined);
  const [hospitalId, setHospitalId] = useState(hospitals[0]?.id ?? '');
  const [place, setPlace] = useState(PLACES[0][0]);
  const [withMap, setWithMap] = useState(false);
  const [adding, setAdding] = useState(false);
  const plan = view.safetyPlans[0] ?? { contacts: [], text: '' };
  const calls = view.sos.filter((x) => x.kind === 'duty' || x.kind === 'test').sort((a, b) => b.at - a.at);
  const live = calls.find((x) => !x.over);
  const placeName = (x: string) => p(PLACES.find((y) => y[0] === x) ?? [x, x]);
  const call = async (test: boolean) => {
    if (!test && hospitalId) await act({ type: 'alert.raise', hospitalId, place });
    if (plan.contacts.length) await act({ type: 'safety.sos', test, note: test ? '' : plan.text || `I need help. I am at: ${place}${hospitalId ? `, ${careHospital(hospitalId)!.name[0]}` : ''}.`, ...(withMap && here.isExact ? { lat: here.lat, lng: here.lng } : {}) });
  };
  const safe = async () => {
    if (openAlert) await act({ type: 'alert.set', id: openAlert.id, status: 'closed' });
    if (live) await act({ type: 'safety.over', id: live.id });
  };
  const map = async (on: boolean) => {
    if (!on) { setWithMap(false); return; }
    const got = await locate(true);
    setWithMap(got === 'ok');
    if (got !== 'ok') toast(t('The phone would not say where you are. Allow location and try again.', 'ফোন অবস্থান জানায়নি। লোকেশন অনুমতি দিয়ে আবার চেষ্টা করুন।'));
  };
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'safety.set', text: plan.text, contacts: [...plan.contacts, { name: String(f.get('name')), phone: String(f.get('phone')) }] })) setAdding(false);
  };

  return (
    <div className="screen">
      <TopBar title={t('Safety', 'নিরাপত্তা')} />
      <div className="screen-pad work-page safety">
        {openAlert || live ? (
          <>
            <section className={live?.kind === 'test' && !openAlert ? 'c-card c-form' : 'alert-live'} role="status">
              <h2>{live?.kind === 'test' && !openAlert ? t('This is a test', 'এটি পরীক্ষা') : openAlert?.status === 'coming' ? t('Help is on the way', 'সাহায্য আসছে') : openAlert ? t('The desk has been alerted', 'ডেস্ক জেনেছে') : t('Now tell your people', 'এখন আপনার লোকদের জানান')}</h2>
              {openAlert ? <p>{placeName(openAlert.place)}, {p(careHospital(openAlert.hospitalId)!.name)}, {ago(openAlert.at, Math.max(now, openAlert.at))}</p> : null}
              {openAlert?.status === 'open' ? <p>{t('Nobody has answered yet. If you are in danger, call 999.', 'এখনো কেউ সাড়া দেননি। বিপদে থাকলে ৯৯৯-এ কল করুন।')}</p> : null}
              <button type="button" className={`c-btn ${live?.kind === 'test' && !openAlert ? 'c-btn--soft' : 'c-btn--white'} c-btn--block`} onClick={safe}>{live?.kind === 'test' && !openAlert ? t('End the test', 'পরীক্ষা শেষ') : t('I am safe now', 'আমি এখন নিরাপদ')}</button>
            </section>
            {live ? <section className="c-card c-form"><h2 className="c-h2">{t('Tap to tell each one', 'প্রত্যেককে জানাতে চাপুন')}</h2><p className="c-sub">{live.text}</p><SosPeople sent={live} /></section> : null}
          </>
        ) : (
          <>
            <p className="c-body">{t('Threatened by a patient, relative or anyone else? One press alerts the hospital desk and gets a message ready for your people.', 'রোগী, স্বজন বা কেউ হুমকি দিচ্ছেন? একবার চেপে ধরলে হাসপাতালের ডেস্ক জানবে এবং আপনার লোকদের জন্য বার্তা তৈরি হবে।')}</p>
            <HoldButton label={t('Call for help', 'সাহায্য চাই')} onHeld={() => { void call(false); }} />
            <div className="two-col">
              {hospitals.length ? <label className="c-field"><span>{t('Hospital', 'হাসপাতাল')}</span><select className="form-input" value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>{hospitals.map((h) => <option key={h.id} value={h.id}>{p(h.name)}</option>)}<option value="">{t('Not at a hospital', 'হাসপাতালে নেই')}</option></select></label> : null}
              <label className="c-field"><span>{t('Where you are', 'আপনি কোথায়')}</span><select className="form-input" value={place} onChange={(e) => setPlace(e.target.value)}>{PLACES.map((x) => <option key={x[0]} value={x[0]}>{p(x)}</option>)}</select></label>
            </div>
            <label className="c-switch"><span><MapPin size={16} aria-hidden="true" /> {t('Put my place on the map in the message', 'বার্তায় ম্যাপে আমার অবস্থান দিন')}</span><input type="checkbox" checked={withMap && here.isExact} onChange={(e) => { void map(e.target.checked); }} /></label>
          </>
        )}
        <a href="tel:999" className="c-btn c-btn--danger c-btn--block"><Phone size={18} aria-hidden="true" /> {t('Call 999 for the police', 'পুলিশের জন্য ৯৯৯-এ কল')}</a>
        <section className="c-card c-form">
          <div className="c-head"><h2 className="c-h2">{t('People I trust', 'যাদের ওপর ভরসা করি')}</h2>{plan.contacts.length < 5 ? <button type="button" className="c-btn c-btn--soft" onClick={() => setAdding(true)}><Plus size={17} aria-hidden="true" /> {t('Add', 'যোগ')}</button> : null}</div>
          {plan.contacts.length ? (
            <ul className="queue-list">{plan.contacts.map((x) => <li key={x.phone}><span><strong>{x.name}</strong><small>{n(x.phone)}</small></span><button type="button" className="icon-btn" aria-label={t(`Remove ${x.name}`, `${x.name}-কে বাদ দিন`)} onClick={() => act({ type: 'safety.set', text: plan.text, contacts: plan.contacts.filter((y) => y !== x) })}><Trash2 size={18} /></button></li>)}</ul>
          ) : <p className="c-sub c-inline"><UsersRound size={18} aria-hidden="true" /> {t('Nobody yet. Add up to five people who should know at once.', 'এখনো কেউ নেই। সাথে সাথে জানা দরকার এমন সর্বোচ্চ পাঁচজন যোগ করুন।')}</p>}
          <label className="c-field"><span>{t('My own words for the message (optional)', 'বার্তায় নিজের কথা (ইচ্ছা হলে)')}</span><input key={plan.text} className="form-input" maxLength={200} defaultValue={plan.text} onBlur={(e) => { if (e.target.value.trim() !== plan.text) void act({ type: 'safety.set', contacts: plan.contacts, text: e.target.value }); }} /></label>
          {plan.contacts.length && !live ? <button type="button" className="c-btn c-btn--quiet" onClick={() => { void call(true); }}><FlaskConical size={17} aria-hidden="true" /> {t('Try it without alarming anyone', 'কাউকে ভয় না দিয়ে পরীক্ষা করুন')}</button> : null}
        </section>
        <p className="c-hint">{t('The desk sees the alert only while DocConnect is open there. It does not call the police, and it does not send SMS by itself.', 'ডেস্কে ডককানেক্ট খোলা থাকলেই তারা দেখবে। এটি নিজে পুলিশে কল বা এসএমএস করে না।')}</p>
        {view.alerts.length || calls.length ? (
          <section>
            <h2 className="c-h2">{t('Earlier', 'আগের')}</h2>
            <ul className="queue-list">
              {view.alerts.map((a) => <li key={a.id}><span><strong>{placeName(a.place)}</strong><small>{p(careHospital(a.hospitalId)!.name)}, {stamp(a.at)}</small></span><Chip tone={ALERT_STATUS[a.status].tone} label={p(ALERT_STATUS[a.status].label)} /></li>)}
              {calls.map((x) => <li key={x.id}><span><strong>{x.kind === 'test' ? t('Test message', 'পরীক্ষার বার্তা') : t('Message to my people', 'আমার লোকদের বার্তা')}</strong><small>{x.to.map((y) => y.name).join(', ')}, {stamp(x.at)}</small></span><Chip tone={x.over ? 'off' : 'busy'} label={x.over ? t('Ended', 'শেষ') : t('Open', 'চলছে')} /></li>)}
            </ul>
          </section>
        ) : null}
      </div>
      {adding ? (
        <Sheet title={t('Someone I trust', 'ভরসার মানুষ')} onClose={() => setAdding(false)} footer={<button type="submit" form="trusted" className="c-btn c-btn--primary c-btn--block">{t('Add', 'যোগ করুন')}</button>}>
          <form id="trusted" className="c-form" onSubmit={add}>
            <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={60} /></label>
            <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="tel" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" /></label>
          </form>
        </Sheet>
      ) : null}
    </div>
  );
};

export default Safety;
