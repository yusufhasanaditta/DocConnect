import { useMemo, useState } from 'react';
import { Baby, Check, Siren, TriangleAlert, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DoctorCard } from '../../components/care/CareCards';
import CareTop from '../../components/care/CareTop';
import { CARE_DOCTORS, SPECIALTIES } from '../../data/careData';
import { BODY_AREAS, RED_FLAGS, findSymptoms, suggestSpecialties } from '../../data/symptomData';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useLang } from '../../hooks/usePrefs';
import { toggleId } from '../../context/appState';
import { byAvailability } from '../../lib/careStatus';

/** What is ticked here stays in memory and is gone when the screen closes. */
const CareSymptoms = () => {
  const { t, p } = useLang();
  const { view } = useCare();
  const here = useHere();
  const [area, setArea] = useState(BODY_AREAS[0].id);
  const [picked, setPicked] = useState<string[]>([]);
  const [flags, setFlags] = useState<string[]>([]);
  const [isChild, setIsChild] = useState(false);

  const suggested = useMemo(() => suggestSpecialties(picked, isChild), [picked, isChild]);
  const doctors = useMemo(() => CARE_DOCTORS
    .filter((d) => suggested.includes(d.specialty) && view.presence[d.id].status !== 'leave')
    .sort((a, b) => suggested.indexOf(a.specialty) - suggested.indexOf(b.specialty) || byAvailability(view.presence, here)(a, b))
    .slice(0, 4), [suggested, view.presence, here]);
  const isUrgent = flags.length > 0;

  return (
    <div className="screen care-screen">
      <CareTop title={t('Which doctor do I need?', 'কোন ডাক্তার দেখাব?')} />
      <div className="care-pad symptom-page">
        <div className="symptom-ask">
          <section>
            <h2 className="c-h2">{t('First, is any of this happening?', 'আগে দেখুন, এর কোনোটি হচ্ছে কি?')}</h2>
            <div className="flag-list">
              {RED_FLAGS.map((f) => (
                <button key={f.id} type="button" className={`flag${flags.includes(f.id) ? ' is-on' : ''}`} aria-pressed={flags.includes(f.id)} onClick={() => setFlags((x) => toggleId(x, f.id))}>
                  <TriangleAlert size={16} aria-hidden="true" /> {p(f.name)}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="c-h2">{t('Who is it for?', 'কার জন্য?')}</h2>
            <div className="seg" role="group">
              <button type="button" aria-pressed={!isChild} onClick={() => setIsChild(false)}><UserRound size={16} aria-hidden="true" /> {t('Adult', 'প্রাপ্তবয়স্ক')}</button>
              <button type="button" aria-pressed={isChild} onClick={() => setIsChild(true)}><Baby size={16} aria-hidden="true" /> {t('Child under 16', '১৬ বছরের কম')}</button>
            </div>
          </section>

          <section>
            <h2 className="c-h2">{t('What is bothering you?', 'কী সমস্যা হচ্ছে?')}</h2>
            <div className="c-scroller">
              {BODY_AREAS.map((a) => (
                <button key={a.id} type="button" className={`c-pill${area === a.id ? ' is-on' : ''}`} aria-pressed={area === a.id} onClick={() => setArea(a.id)}>{p(a.name)}</button>
              ))}
            </div>
            <div className="symptom-list">
              {BODY_AREAS.find((a) => a.id === area)!.symptoms.map((s) => {
                const on = picked.includes(s.id);
                return (
                  <button key={s.id} type="button" className={`symptom${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => setPicked((x) => toggleId(x, s.id))}>
                    {p(s.name)} <span aria-hidden="true">{on ? <Check size={16} /> : null}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="symptom-answer" aria-live="polite">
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
                <p>{t('Start with', 'প্রথমে দেখান')}</p>
                <h2>{p(SPECIALTIES[suggested[0]])}</h2>
                {suggested.length > 1 ? <p>{t('Could also be', 'আরও হতে পারে')}: {suggested.slice(1).map((id) => p(SPECIALTIES[id])).join(', ')}</p> : null}
                <p className="match-why">{t('Because you chose', 'কারণ আপনি বেছেছেন')}: {findSymptoms(picked).map((s) => p(s.name)).join(', ')}</p>
              </div>
              <h2 className="c-h2">{t('Nearby and free soonest', 'কাছে ও আগে সময় আছে')}</h2>
              <div className="c-list">{doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}</div>
            </>
          ) : (
            <div className="c-empty c-empty--soft">
              <h2>{t('Pick what you feel', 'যা অনুভব করছেন বেছে নিন')}</h2>
              <p>{t('We will suggest the right kind of doctor and who is free nearby.', 'আমরা সঠিক বিভাগের ডাক্তার ও কাছে কে ফাঁকা আছেন তা দেখাব।')}</p>
            </div>
          )}
          <p className="c-hint">{t('This points you to a kind of doctor. It is not a diagnosis. Your choices are not saved.', 'এটি শুধু কোন বিভাগের ডাক্তার দেখাবেন তা বলে, রোগ নির্ণয় নয়। আপনার উত্তর সংরক্ষণ করা হয় না।')}</p>
        </div>
      </div>
    </div>
  );
};

export default CareSymptoms;
