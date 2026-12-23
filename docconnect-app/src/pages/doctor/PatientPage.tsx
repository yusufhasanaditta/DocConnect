import { useState, type FormEvent } from 'react';
import { Camera, FlaskConical, Lock, Send, Stethoscope } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import { TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import PaperForm from '../../components/health/PaperForm';
import { PaperThumb, RxThumb } from '../../components/health/RxThumb';
import PrivateNote from '../../components/practice/PrivateNote';
import { ALLERGIES } from '../../data/drugs';
import { labTest } from '../../data/labTests';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import { LAB_STATUS, SEX } from '../../lib/clinicText';
import { personKey, uidOf } from '../../lib/person';
import NotFound from '../NotFound';

/** One person as this doctor may see them: visits to this doctor always, the
 *  rest of the record only while the patient shares it. */
const PatientPage = () => {
  const { id = '' } = useParams();
  const { t, p, n, day, time } = useLang();
  const { view, act } = useCare();
  const toast = useToast();
  const year = Number(dhakaDate(useNow()).slice(0, 4));
  const [adding, setAdding] = useState<'rx' | 'report'>();
  const [writing, setWriting] = useState(false);
  const visits = view.visits.filter((v) => v.doctorId === view.me.id && (personKey(v) === id || v.patientId === id)).sort((a, b) => b.date.localeCompare(a.date) || b.serial - a.serial);
  const last = visits[0];
  if (!last) return <NotFound home="/app/patients" />;
  const key = personKey(last);
  const mine = <T extends { patientId: string; personId: string }>(x: T) => personKey(x) === key;
  const person = view.persons.find((x) => x.id === key);
  const file = view.files.find((f) => f.patientId === last.patientId || f.id === last.patientId);
  const about = person ?? file;
  const rxs = view.rxs.filter(mine).sort((a, b) => b.at - a.at);
  const labs = view.labs.filter(mine).sort((a, b) => b.at - a.at);
  const papers = view.papers.filter(mine).sort((a, b) => b.date.localeCompare(a.date));
  const isCurrent = visits.some((v) => v.status === 'booked' || v.status === 'serving');
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (await act({ type: 'message.send', doctorId: view.me.id, patientId: last.patientId, text: String(new FormData(e.currentTarget).get('text')) })) { setWriting(false); toast(t('Note sent', 'নোট পাঠানো হয়েছে')); }
  };

  return (
    <div className="screen screen--wide">
      <TopBar title={last.patientName} subtitle={uidOf(last.patientId)} />
      <div className="screen-pad work-page person-page">
        <section className="person-card">
          <div><h2>{last.patientName}</h2><p>{about ? `${about.birthYear ? `${n(year - about.birthYear)} ${t('years', 'বছর')}, ` : ''}${p(SEX[about.sex])}${about.blood ? `, ${about.blood}` : ''}` : t('Age not given', 'বয়স দেওয়া নেই')}{file?.phone ? `, ${n(file.phone)}` : ''}</p></div>
          {person ? <p><strong>{t('Allergies', 'অ্যালার্জি')}:</strong> {person.allergies.map((a) => p(ALLERGIES[a].name)).join(', ') || t('none noted', 'কিছু নেই')}{person.conditions ? <><br /><strong>{t('Illness', 'রোগ')}:</strong> {person.conditions}</> : null}</p>
            : <p className="c-inline"><Lock size={16} aria-hidden="true" /> {t('Not sharing their full record now. You see your own visits and notes.', 'এখন পুরো রেকর্ড শেয়ার করছেন না। নিজের ভিজিট ও নোট দেখছেন।')}</p>}
          <div className="doc-actions">
            {isCurrent ? <Link to={`/app/consult/${visits.find((v) => v.status === 'serving' || v.status === 'booked')!.id}`} className="c-btn c-btn--primary"><Stethoscope size={18} aria-hidden="true" /> {t('Open the visit', 'ভিজিট খুলুন')}</Link> : null}
            {last.patientId ? <button type="button" className="c-btn c-btn--soft" onClick={() => setWriting(true)}><Send size={17} aria-hidden="true" /> {t('Send a note', 'নোট পাঠান')}</button> : null}
            {person && isCurrent ? <button type="button" className="c-btn c-btn--soft" onClick={() => setAdding('rx')}><Camera size={17} aria-hidden="true" /> {t('Scan old papers', 'পুরোনো কাগজ তুলুন')}</button> : null}
          </div>
        </section>
        <PrivateNote key={key} about={key} />
        <section>
          <h2 className="c-h2">{t('Prescriptions', 'প্রেসক্রিপশন')}</h2>
          {rxs.length || papers.length ? <div className="rx-grid">{rxs.map((r) => <RxThumb key={r.id} rx={r} to={`/app/record/rx/${r.id}`} />)}{papers.map((x) => <PaperThumb key={x.id} paper={x} to={`/app/record/paper/${x.id}`} />)}</div> : <p className="c-sub">{t('None yet.', 'এখনো নেই।')}</p>}
        </section>
        {labs.length ? (
          <section><h2 className="c-h2">{t('Lab reports', 'ল্যাব রিপোর্ট')}</h2>
            <ul className="queue-list">{labs.map((l) => <li key={l.id}>{l.status === 'ready' ? <Link to={`/app/record/report/${l.id}`} className="queue-talk"><span><strong>{p(labTest(l.testId)!.name)}</strong><small>{day(dhakaDate(l.at))}, {l.signedBy}</small></span><FlaskConical size={18} aria-hidden="true" /></Link> : <><span><strong>{p(labTest(l.testId)!.name)}</strong><small>{day(dhakaDate(l.at))}</small></span><Chip tone={LAB_STATUS[l.status].tone} label={p(LAB_STATUS[l.status].label)} /></>}</li>)}</ul></section>
        ) : null}
        <section><h2 className="c-h2">{t(`Visits to you, ${visits.length}`, `আপনার কাছে ভিজিট ${n(visits.length)}টি`)}</h2>
          <ul className="queue-list">{visits.map((v) => <li key={v.id}><b>{n(v.serial)}</b><Link to={v.status === 'cancelled' ? `/app/patients/${encodeURIComponent(key)}` : `/app/consult/${v.id}`} className="queue-talk"><span><strong>{day(v.date)}, {time(v.time)}</strong><small>{rxs.find((r) => r.visitId === v.id)?.diagnosis || (v.status === 'cancelled' ? t('Cancelled', 'বাতিল') : v.status === 'done' ? t('Seen', 'দেখা হয়েছে') : t('Booked', 'বুকিং'))}</small></span></Link></li>)}</ul></section>
      </div>
      {adding ? <PaperForm kind={adding} about={{ patientId: last.patientId, personId: last.personId }} onClose={() => setAdding(undefined)} /> : null}
      {writing ? <Sheet title={t('Send a note', 'নোট পাঠান')} onClose={() => setWriting(false)} footer={<button type="submit" form="pt-note" className="c-btn c-btn--primary c-btn--block">{t('Send', 'পাঠান')}</button>}><form id="pt-note" className="c-form" onSubmit={send}><label className="c-field"><span>{t('What they should know', 'যা জানা দরকার')}</span><textarea className="form-input" name="text" rows={4} required maxLength={1000} /></label><p className="c-hint">{t('One way: patients cannot write back, they book a visit.', 'একমুখী: রোগী উত্তর দিতে পারেন না, ভিজিট বুক করেন।')}</p></form></Sheet> : null}
    </div>
  );
};

export default PatientPage;
