import { useState, type FormEvent } from 'react';
import { CalendarPlus, ChevronRight, FlaskConical, Phone, ScrollText, Send, Stethoscope } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { DoctorPhoto } from '../../components/care/CareBits';
import ReferralPath from '../../components/care/ReferralPath';
import { Tag, TopBar } from '../../components/doctor/Primitives';
import TryAsDoctor from '../../components/doctor/TryAsDoctor';
import Sheet from '../../components/doctor/Sheet';
import ReportPaper from '../../components/health/ReportPaper';
import RxPaper from '../../components/health/RxPaper';
import SlotPick from '../../components/ops/SlotPick';
import { SPECIALTIES, careDoctor } from '../../data/careData';
import { ALLERGIES } from '../../data/drugs';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import { URGENCY } from '../../lib/careStatus';
import { SEX } from '../../lib/clinicText';
import type { LabJob, Rx } from '../../lib/clinicTypes';
import { testOf } from '../../lib/labRules';
import NotFound from '../NotFound';

/** One referral in full, for the two doctors it is between. */
const ReferralPage = () => {
  const { id } = useParams();
  const { t, p, n, day, time } = useLang();
  const { view, act } = useCare();
  const stamp = useStamp();
  const toast = useToast();
  const [reading, setReading] = useState<{ rx?: Rx; job?: LabJob }>();
  const [booking, setBooking] = useState(false);
  const [placeId, setPlaceId] = useState('');
  const [words, setWords] = useState('');
  const [reply, setReply] = useState('');
  const r = view.referrals.find((x) => x.id === id);
  const received = r?.toId === view.me.id;
  const other = r && careDoctor(received ? r.fromId : r.toId);
  if (!r || !other) return <NotFound home="/app/referrals" />;
  const last = r.steps.at(-1)!.step;
  const { about, records } = r;
  const chambers = view.chambers.filter((x) => x.doctorId === view.me.id);
  const place = chambers.find((x) => x.id === placeId) ?? chambers[0];
  const visit = view.visits.find((v) => v.id === r.visitId);
  const say = async (e: FormEvent) => { e.preventDefault(); if (await act({ type: 'referral.say', id: r.id, text: words })) setWords(''); };
  const book = async (date: string, at: string) => { if (await act({ type: 'referral.book', id: r.id, chamberId: place.id, date, time: at })) { setBooking(false); toast(t('Visit booked. The patient sees it now', 'ভিজিট বুক হয়েছে। রোগী এখনই দেখছেন')); } };
  const facts: [string, string][] = about ? [
    [t('Age', 'বয়স'), about.age ? `${n(about.age)} ${t('years', 'বছর')}` : ''],
    [t('Sex', 'লিঙ্গ'), about.sex in SEX ? p(SEX[about.sex as keyof typeof SEX]) : ''],
    [t('Blood group', 'রক্তের গ্রুপ'), about.blood],
    [t('Allergies', 'অ্যালার্জি'), about.allergies.map((a) => (a in ALLERGIES ? p(ALLERGIES[a as keyof typeof ALLERGIES].name) : a)).join(', ')],
    [t('Illness', 'রোগ'), about.conditions],
  ].filter((x): x is [string, string] => Boolean(x[1])) : [];

  return (
    <div className="screen screen--wide">
      <TopBar title={t('Referral', 'রেফারেল')} subtitle={r.code} />
      <div className="screen-pad work-page">
        <div className="consult">
          <div className="c-form">
            <article className="c-card ref-card">
              <header>
                <DoctorPhoto doctor={other} size={52} />
                <span><strong>{received ? t('From', 'পাঠিয়েছেন') : t('To', 'প্রাপক')} {p(other.name)}</strong><small>{p(SPECIALTIES[other.specialty])}, {p(other.title)}</small><small>{t('Sent', 'পাঠানো')} {stamp(r.steps[0].at)}</small></span>
                <Tag tone={URGENCY[r.urgency].tone}>{p(URGENCY[r.urgency].label)}</Tag>
              </header>
              <p>{r.note}</p>
              <ReferralPath referral={r} received={received} />
              {visit ? <p className="ops-note">{t('Booked for', 'বুক করা')} {day(visit.date)}, {time(visit.time)}, {t('serial', 'সিরিয়াল')} {n(visit.serial)}</p> : null}
              {r.reply ? <blockquote><strong>{t('Reply', 'উত্তর')}</strong>{r.reply}</blockquote> : null}
              {received && last === 'sent' ? <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => act({ type: 'referral.answer', id: r.id, step: 'declined' })}>{t('Decline', 'ফেরত দিন')}</button><button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'referral.answer', id: r.id, step: 'accepted' })}>{t('Accept', 'গ্রহণ করুন')}</button></div> : null}
              {received && (last === 'accepted' || last === 'booked') ? (
                <div className="doc-actions">
                  {last === 'accepted' && about && chambers.length ? <button type="button" className="c-btn c-btn--primary" onClick={() => setBooking(true)}><CalendarPlus size={18} aria-hidden="true" /> {t('Give a time', 'সময় দিন')}</button> : null}
                  {visit ? <Link to={`/app/consult/${visit.id}`} className="c-btn c-btn--primary"><Stethoscope size={18} aria-hidden="true" /> {t('Open the visit', 'ভিজিট খুলুন')}</Link> : null}
                  <button type="button" className="c-btn c-btn--soft" onClick={() => act({ type: 'referral.answer', id: r.id, step: 'seen' })}>{t('Mark as seen', 'দেখা হয়েছে')}</button>
                </div>
              ) : null}
              {received && last === 'seen' ? (
                <form onSubmit={(e) => { e.preventDefault(); act({ type: 'referral.reply', id: r.id, text: reply }); }}>
                  <label className="c-field"><span>{t(`Reply to ${p(other.name)}`, `${p(other.name)}-কে উত্তর`)}</span><textarea className="form-input" rows={3} maxLength={600} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t('What you found and what happens next', 'কী পেলেন এবং এরপর কী হবে')} /></label>
                  <button type="submit" className="c-btn c-btn--primary" disabled={!reply.trim()}>{t('Send reply', 'উত্তর পাঠান')}</button>
                </form>
              ) : null}
            </article>
            {received ? null : <TryAsDoctor id={r.toId} />}
            {last === 'declined' ? null : (
              <section className="c-card c-form">
                <h2 className="c-h2">{t(`Talk with ${p(other.name)}`, `${p(other.name)}-এর সাথে কথা`)}</h2>
                {r.says?.length ? <ul className="ref-talk">{r.says.map((x, i) => <li key={i} className={x.from === view.me.id ? 'is-mine' : ''}><p>{x.text}</p><small>{stamp(x.at)}</small></li>)}</ul> : <p className="c-sub">{t('Nothing said yet.', 'এখনো কোনো কথা হয়নি।')}</p>}
                <form className="claim" onSubmit={say}><label className="c-field"><span>{t('Message', 'বার্তা')}</span><input className="form-input" value={words} maxLength={1000} onChange={(e) => setWords(e.target.value)} /></label><button type="submit" className="c-btn c-btn--primary" disabled={!words.trim()}><Send size={17} aria-hidden="true" /> {t('Send', 'পাঠান')}</button></form>
              </section>
            )}
          </div>
          <aside className="consult-side">
            <section className="c-card">
              <h2 className="c-h2">{t('The patient', 'রোগী')}</h2>
              {about ? (
                <>
                  <p><strong>{about.name}</strong></p>
                  <dl className="fact-list">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                  {about.phone ? <a href={`tel:+880${about.phone.replace(/^(\+?880|0)/, '')}`} className="c-btn c-btn--soft"><Phone size={17} aria-hidden="true" /> {n(about.phone)}</a> : null}
                </>
              ) : <p className="c-sub">{t('Not named. The patient brings the code.', 'নাম দেওয়া হয়নি। রোগী কোড নিয়ে আসবেন।')}</p>}
            </section>
            {records && (records.rxs.length || records.labs.length) ? (
              <section className="c-card">
                <h2 className="c-h2">{t('Opened to you', 'আপনার জন্য খোলা')}</h2>
                {[...records.rxs].sort((a, b) => b.at - a.at).map((x) => <button key={x.id} type="button" className="c-link-row" onClick={() => setReading({ rx: x })}><ScrollText size={18} aria-hidden="true" /><span><strong>{x.diagnosis || t('Prescription', 'প্রেসক্রিপশন')}</strong><small>{day(x.date)}</small></span><ChevronRight size={17} aria-hidden="true" /></button>)}
                {[...records.labs].sort((a, b) => b.at - a.at).map((x) => <button key={x.id} type="button" className="c-link-row" onClick={() => setReading({ job: x })}><FlaskConical size={18} aria-hidden="true" /><span><strong>{p(testOf(x).name)}</strong><small>{day(dhakaDate(x.readyAt || x.at))}, {x.signedBy}</small></span><ChevronRight size={17} aria-hidden="true" /></button>)}
              </section>
            ) : null}
            {!received && r.open?.length ? <p className="c-hint">{t('You opened', 'আপনি দেখতে দিয়েছেন')}: {r.open.map((x) => (x === 'medicines' ? t('medicines', 'ওষুধ') : t('reports', 'রিপোর্ট'))).join(', ')}</p> : null}
          </aside>
        </div>
      </div>
      {reading ? <Sheet title={reading.rx ? t('Prescription', 'প্রেসক্রিপশন') : t('Report', 'রিপোর্ট')} onClose={() => setReading(undefined)}>{reading.rx ? <RxPaper rx={reading.rx} /> : <ReportPaper job={reading.job!} />}</Sheet> : null}
      {booking && place ? (
        <Sheet title={t(`A time for ${about?.name}`, `${about?.name}-এর সময়`)} onClose={() => setBooking(false)}>
          <div className="c-form">
            {chambers.length > 1 ? <label className="c-field"><span>{t('Where', 'কোথায়')}</span><select className="form-input" value={place.id} onChange={(e) => setPlaceId(e.target.value)}>{chambers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
            <SlotPick key={place.id} chamber={place} onPick={book} />
          </div>
        </Sheet>
      ) : null}
    </div>
  );
};

export default ReferralPage;
