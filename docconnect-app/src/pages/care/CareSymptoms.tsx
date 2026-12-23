import { useMemo, useState } from 'react';
import { Baby, Check, Search, Siren, TriangleAlert, UserRound, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DoctorCard } from '../../components/care/CareCards';
import CareTop from '../../components/care/CareTop';
import { PlaceCard, PlaceSheet } from '../../components/places/PlaceCard';
import { CARE_DOCTORS, SPECIALTIES } from '../../data/careData';
import { BODY_AREAS, RED_FLAGS, findSymptoms, searchSymptoms, suggestSpecialties } from '../../data/symptomData';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { usePlaces } from '../../hooks/usePlaces';
import { useLang } from '../../hooks/usePrefs';
import { toggleId } from '../../context/appState';
import { byAvailability } from '../../lib/careStatus';
import { roadKm } from '../../lib/geo';
import { FOCUS_FOR, type Place } from '../../lib/places';

/** Problem, then the kind of doctor, then who is near. The answer follows
 *  the choices down the page, so a phone never hides it. Nothing is saved. */
const CareSymptoms = () => {
  const { t, p, n } = useLang();
  const { view } = useCare();
  const here = useHere();
  const [query, setQuery] = useState('');
  const [area, setArea] = useState(BODY_AREAS[0].id);
  const [picked, setPicked] = useState<string[]>([]);
  const [flags, setFlags] = useState<string[]>([]);
  const [isChild, setIsChild] = useState(false);
  const [open, setOpen] = useState<Place>();

  const suggested = useMemo(() => suggestSpecialties(picked, isChild), [picked, isChild]);
  const doctors = useMemo(() => CARE_DOCTORS
    .filter((d) => suggested.includes(d.specialty) && view.presence[d.id].status !== 'leave')
    .sort((a, b) => suggested.indexOf(a.specialty) - suggested.indexOf(b.specialty) || byAvailability(view.presence, here)(a, b))
    .slice(0, 5), [suggested, view.presence, here]);
  const focus = suggested.map((x) => FOCUS_FOR[x]).find(Boolean);
  const { list } = usePlaces(focus ? 'hospitals' : undefined);
  const { lat, lng } = here;
  const places = useMemo(() => (focus && list ? list.filter((x) => x.focus.includes(focus)).map((place) => ({ place, km: roadKm({ lat, lng }, place) })).sort((a, b) => a.km - b.km).slice(0, 3) : []), [list, focus, lat, lng]);
  const isUrgent = flags.length > 0;
  const options = query.trim() ? searchSymptoms(query) : BODY_AREAS.find((a) => a.id === area)!.symptoms;
  const show = () => document.getElementById('answer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="screen care-screen">
      <CareTop title={t('Which doctor?', 'কোন ডাক্তার?')} />
      <div className="care-pad symptom-page">
        <div className="symptom-ask">
          <section>
            <h2 className="symptom-h">{t('What is the problem?', 'কী সমস্যা?')}</h2>
            <div className="care-searchbar"><Search size={20} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Type it: cough, back pain, sugar', 'লিখুন: কাশি, কোমর ব্যথা, সুগার')} aria-label={t('Type your problem', 'সমস্যা লিখুন')} />{query ? <button type="button" onClick={() => setQuery('')} aria-label={t('Clear', 'মুছুন')}><X size={18} /></button> : null}</div>
            {query.trim() ? null : <div className="c-scroller symptom-areas">{BODY_AREAS.map((a) => <button key={a.id} type="button" className={`c-pill${area === a.id ? ' is-on' : ''}`} aria-pressed={area === a.id} onClick={() => setArea(a.id)}>{p(a.name)}</button>)}</div>}
            <div className="symptom-list">
              {options.map((s) => { const on = picked.includes(s.id); return <button key={s.id} type="button" className={`symptom${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => setPicked((x) => toggleId(x, s.id))}>{on ? <Check size={16} aria-hidden="true" /> : null}{p(s.name)}</button>; })}
              {options.length ? null : <p className="c-body">{t('No match for those words. Try a simpler one, or see a medicine specialist, who can send you on.', 'এই শব্দে কিছু মেলেনি। সহজ শব্দ দিন, অথবা মেডিসিন বিশেষজ্ঞ দেখান।')} <Link className="c-link" to="/care/search?specialty=medicine">{t('Medicine doctors', 'মেডিসিন ডাক্তার')}</Link></p>}
            </div>
          </section>
          <section>
            <div className="seg" role="group" aria-label={t('Who is it for?', 'কার জন্য?')}>
              <button type="button" aria-pressed={!isChild} onClick={() => setIsChild(false)}><UserRound size={16} aria-hidden="true" /> {t('Adult', 'প্রাপ্তবয়স্ক')}</button>
              <button type="button" aria-pressed={isChild} onClick={() => setIsChild(true)}><Baby size={16} aria-hidden="true" /> {t('Child under 16', '১৬ বছরের কম')}</button>
            </div>
          </section>
          <details className="flag-box" open={isUrgent || undefined}>
            <summary><TriangleAlert size={18} aria-hidden="true" /> {t('Danger signs, check these', 'বিপদের লক্ষণ, মিলিয়ে নিন')}</summary>
            <div className="flag-list">{RED_FLAGS.map((f) => <button key={f.id} type="button" className={`flag${flags.includes(f.id) ? ' is-on' : ''}`} aria-pressed={flags.includes(f.id)} onClick={() => setFlags((x) => toggleId(x, f.id))}>{p(f.name)}</button>)}</div>
          </details>
        </div>

        <div className="symptom-answer" id="answer" aria-live="polite">
          {isUrgent ? (
            <div className="urgent-card">
              <Siren size={28} aria-hidden="true" />
              <h2>{t('Get help now', 'এখনই সাহায্য নিন')}</h2>
              <p>{t('Do not wait for an appointment. Call 999 or go to the nearest emergency department.', 'অ্যাপয়েন্টমেন্টের অপেক্ষা করবেন না। ৯৯৯-এ কল করুন বা কাছের জরুরি বিভাগে যান।')}</p>
              <a className="c-btn c-btn--white c-btn--block" href="tel:999">{t('Call 999', '৯৯৯-এ কল করুন')}</a>
              <Link className="c-btn c-btn--ghost c-btn--block" to="/care/emergency">{t('Nearest hospital', 'কাছের হাসপাতাল')}</Link>
            </div>
          ) : suggested.length ? (
            <>
              <div className="match-card">
                <p>{t('See this kind of doctor', 'এই বিভাগের ডাক্তার দেখান')}</p>
                <h2>{p(SPECIALTIES[suggested[0]])}</h2>
                {suggested.length > 1 ? <p>{t('Could also be', 'আরও হতে পারে')}: {suggested.slice(1).map((id) => p(SPECIALTIES[id])).join(', ')}</p> : null}
                <p className="match-why">{t('Because of', 'কারণ')}: {findSymptoms(picked).map((s) => p(s.name)).join(', ')}</p>
              </div>
              <h2 className="c-h2">{t('Near you, free soonest', 'কাছে, আগে সময় আছে')}</h2>
              <div className="c-list">{doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
              {doctors.length ? null : <p className="c-body">{t('No sample doctor of this kind is sitting today.', 'এই বিভাগের কোনো নমুনা ডাক্তার আজ বসছেন না।')}</p>}
              {places.length ? <><h2 className="c-h2">{t('Hospitals known for this', 'এই বিষয়ে পরিচিত হাসপাতাল')}</h2><div className="c-list">{places.map(({ place, km }) => <PlaceCard key={place.id} place={place} km={km} onOpen={setOpen} />)}</div></> : null}
            </>
          ) : null}
          <p className="c-hint">{t('This points you to a kind of doctor. It is not a diagnosis. Your choices are not saved.', 'এটি শুধু কোন বিভাগের ডাক্তার দেখাবেন তা বলে, রোগ নির্ণয় নয়। আপনার উত্তর সংরক্ষণ করা হয় না।')}</p>
        </div>
      </div>
      {suggested.length && !isUrgent ? <button type="button" className="symptom-jump" onClick={show}><span>{p(SPECIALTIES[suggested[0]])}</span><b>{t(`${doctors.length} doctors near you`, `কাছে ${n(doctors.length)} জন ডাক্তার`)}</b></button> : null}
      {open ? <PlaceSheet place={open} km={roadKm(here, open)} onClose={() => setOpen(undefined)} /> : null}
    </div>
  );
};

export default CareSymptoms;
