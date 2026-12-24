import { useState, type FormEvent } from 'react';
import { Camera, FlaskConical, Lock, Send, Share2, Stethoscope } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import { TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import PaperForm from '../../components/health/PaperForm';
import { PaperThumb, RxThumb } from '../../components/health/RxThumb';
import VitalsPanel from '../../components/health/VitalsPanel';
import PrivateNote from '../../components/practice/PrivateNote';
import SwipePanel from '../../components/shared/SwipePanel';
import { careDoctor } from '../../data/careData';
import { ALLERGIES, drugName } from '../../data/drugs';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { useToast } from '../../hooks/useToast';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import { LAB_CATEGORY, LAB_STATUS, SEX, readVitals } from '../../lib/clinicText';
import type { LabCategory, LabJob, Rx, RxItem } from '../../lib/clinicTypes';
import { doseText, itemDrug } from '../../lib/medicine';
import { categoryOf, testOf } from '../../lib/labRules';
import { personKey, uidOf } from '../../lib/person';
import { SAMPLE_FILES } from '../../lib/samples';
import NotFound from '../NotFound';

const TABS = ['overview', 'vitals', 'rx', 'lab', 'imaging', 'medicines', 'visits'] as const;
type Tab = (typeof TABS)[number];
const IMAGES: LabCategory[] = ['xray', 'usg', 'scan', 'heart'];
const SPANS = [[0, 'All time', 'সব সময়'], [90, '3 months', '৩ মাস'], [365, '1 year', '১ বছর']] as const;
interface Course { rx: Rx; item: RxItem; last: string }

/** One person as this doctor may see them: visits to this doctor always, the
 *  rest of the record only while the patient shares it. */
const PatientPage = () => {
  const { id = '' } = useParams();
  const { t, p, n, day, time } = useLang();
  const { view, act } = useCare();
  const toast = useToast();
  const stamp = useStamp();
  const today = dhakaDate(useNow());
  const year = Number(today.slice(0, 4));
  const [params, setParams] = useSearchParams();
  const [span, setSpan] = useState<number>(0);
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
  const logs = view.vitalLogs.filter(mine);
  const vitals = [...logs].sort((a, b) => b.at - a.at)[0];
  const asks = view.questions.filter((x) => (x.personId || `self:${x.ownerId}`) === key && !x.done);
  const tab = TABS.find((x) => x === params.get('tab')) ?? 'overview';
  const names: Record<Tab, string> = { overview: t('Overview', 'সারসংক্ষেপ'), vitals: t('Vitals', 'শরীরের মাপ'), rx: t('Prescriptions', 'প্রেসক্রিপশন'), lab: t('Lab', 'ল্যাব'), imaging: t('Imaging', 'ছবি'), medicines: t('Medicines', 'ওষুধ'), visits: t('Visits', 'ভিজিট') };
  const isImage = (l: LabJob) => IMAGES.includes(categoryOf(l.testId, view.labMenu));
  const [tests, images] = [labs.filter((l) => !isImage(l)), labs.filter(isImage)];
  const ready = labs.filter((l) => l.status === 'ready');
  const courses: Course[] = rxs.flatMap((rx) => rx.items.map((item) => ({ rx, item, last: plusDays(dhakaDate(rx.at), item.days - 1) })));
  const [taking, finished] = [courses.filter((x) => x.last >= today), courses.filter((x) => x.last < today)];
  const counts: Partial<Record<Tab, number>> = { rx: rxs.length + papers.filter((x) => x.kind === 'rx').length, lab: tests.length, imaging: images.length, medicines: taking.length, visits: visits.length };
  const since = span ? plusDays(today, -span) : '';
  const isRecent = (l: LabJob) => dhakaDate(l.at) >= since;
  const none = <p className="c-sub">{t('Nothing here for this time, or it is not shared with you.', 'এই সময়ে কিছু নেই, অথবা আপনাকে দেখতে দেওয়া হয়নি।')}</p>;
  const medicineList = (list: Course[]) => (
    <ul className="queue-list">{list.map(({ rx, item, last: end }, i) => { const drug = itemDrug(item); return drug ? <li key={`${rx.id}-${i}`}><Link to={`/app/record/rx/${rx.id}`} className="queue-talk"><span><strong lang="en">{drugName(drug)}</strong><small>{item.dose.some(Boolean) ? n(doseText(item.dose)) : item.note}, {t('until', 'শেষ')} {day(end)}{item.why ? `, ${item.why}` : ''}</small><small>{p(careDoctor(rx.doctorId)?.name ?? ['', ''])}</small></span></Link></li> : null; })}</ul>
  );
  const reportList = (list: LabJob[]) => (list.length ? (
    <ul className="queue-list">{list.map((l) => {
      const shot = SAMPLE_FILES[l.fileId];
      const words = <span><strong>{p(testOf(l).name)}</strong><small>{p(LAB_CATEGORY[categoryOf(l.testId, view.labMenu)])}, {day(dhakaDate(l.readyAt || l.at))}{l.signedBy ? `, ${l.signedBy}` : ''}</small></span>;
      return <li key={l.id}>{shot ? <img className="line-shot" src={shot.url} alt="" loading="lazy" /> : <FlaskConical size={20} aria-hidden="true" />}{l.status === 'ready' ? <Link to={`/app/record/report/${l.id}`} className="queue-talk">{words}</Link> : <>{words}<Chip tone={LAB_STATUS[l.status].tone} label={p(LAB_STATUS[l.status].label)} /></>}</li>;
    })}</ul>
  ) : none);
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
            <Link to={`/app/referrals?visit=${last.id}`} className="c-btn c-btn--soft"><Share2 size={17} aria-hidden="true" /> {t('Refer', 'রেফার')}</Link>
          </div>
        </section>
        <nav className="tabs-row" aria-label={t('Parts of the record', 'রেকর্ডের অংশ')}>
          {TABS.map((x) => <button key={x} type="button" aria-pressed={tab === x} onClick={() => setParams({ tab: x }, { replace: true })}>{names[x]}{counts[x] ? ` ${n(counts[x])}` : ''}</button>)}
        </nav>
        {tab === 'overview' || tab === 'vitals' || tab === 'medicines' ? null : (
          <div className="c-pills" role="group" aria-label={t('How far back', 'কত দিনের')}>
            {SPANS.map(([days, en, bn]) => <button key={days} type="button" className={`c-pill${span === days ? ' is-on' : ''}`} aria-pressed={span === days} onClick={() => setSpan(days)}>{t(en, bn)}</button>)}
          </div>
        )}
        <SwipePanel index={TABS.indexOf(tab)} count={TABS.length} onMove={(i) => setParams({ tab: TABS[i] }, { replace: true })}>
          <div className="c-form">
            {tab === 'overview' ? (
              <>
                {asks.length ? <section className="c-card"><h2 className="c-h2">{t('They want to ask', 'রোগী জানতে চান')}</h2><ul className="ask-list">{asks.map((x) => <li key={x.id}>{x.text}</li>)}</ul></section> : null}
                {taking.length ? <section><h2 className="c-h2">{t('Taking now', 'এখন যা খাচ্ছেন')}</h2>{medicineList(taking)}</section> : null}
                {vitals ? <section className="c-card"><h2 className="c-h2">{t('Last reading', 'শেষ মাপ')}</h2><p><strong>{readVitals(vitals.vitals, t, n)}</strong></p><p className="c-sub">{stamp(vitals.at)}, {vitals.by}{vitals.place ? `, ${vitals.place}` : ''}</p></section> : null}
                {ready[0] ? <section><h2 className="c-h2">{t('Newest report', 'সর্বশেষ রিপোর্ট')}</h2>{reportList([ready[0]])}</section> : null}
                <PrivateNote key={key} about={key} />
              </>
            ) : null}
            {tab === 'vitals' ? <VitalsPanel logs={logs} /> : null}
            {tab === 'rx' ? (rxs.filter((r) => r.date >= since).length || papers.some((x) => x.kind === 'rx' && x.date >= since) ? <div className="rx-grid">{rxs.filter((r) => r.date >= since).map((r) => <RxThumb key={r.id} rx={r} to={`/app/record/rx/${r.id}`} />)}{papers.filter((x) => x.kind === 'rx' && x.date >= since).map((x) => <PaperThumb key={x.id} paper={x} to={`/app/record/paper/${x.id}`} />)}</div> : none) : null}
            {tab === 'lab' ? <>{reportList(tests.filter(isRecent))}{papers.some((x) => x.kind === 'report' && x.date >= since) ? <div className="rx-grid">{papers.filter((x) => x.kind === 'report' && x.date >= since).map((x) => <PaperThumb key={x.id} paper={x} to={`/app/record/paper/${x.id}`} />)}</div> : null}</> : null}
            {tab === 'imaging' ? reportList(images.filter(isRecent)) : null}
            {tab === 'medicines' ? <>{taking.length ? <section><h2 className="c-h2">{t('Taking now', 'এখন যা খাচ্ছেন')}</h2>{medicineList(taking)}</section> : null}{finished.length ? <section><h2 className="c-h2">{t('Finished', 'শেষ হয়েছে')}</h2>{medicineList(finished)}</section> : null}{taking.length || finished.length ? null : none}</> : null}
            {tab === 'visits' ? (visits.some((v) => v.date >= since) ? <ul className="queue-list">{visits.filter((v) => v.date >= since).map((v) => <li key={v.id}><b>{n(v.serial)}</b><Link to={v.status === 'cancelled' ? `/app/patients/${encodeURIComponent(key)}?tab=visits` : `/app/consult/${v.id}`} className="queue-talk"><span><strong>{day(v.date)}, {time(v.time)}</strong><small>{rxs.find((r) => r.visitId === v.id)?.diagnosis || (v.status === 'cancelled' ? t('Cancelled', 'বাতিল') : v.status === 'done' ? t('Seen', 'দেখা হয়েছে') : t('Booked', 'বুকিং'))}</small></span></Link></li>)}</ul> : none) : null}
          </div>
        </SwipePanel>
      </div>
      {adding ? <PaperForm kind={adding} about={{ patientId: last.patientId, personId: last.personId }} onClose={() => setAdding(undefined)} /> : null}
      {writing ? <Sheet title={t('Send a note', 'নোট পাঠান')} onClose={() => setWriting(false)} footer={<button type="submit" form="pt-note" className="c-btn c-btn--primary c-btn--block">{t('Send', 'পাঠান')}</button>}><form id="pt-note" className="c-form" onSubmit={send}><label className="c-field"><span>{t('What they should know', 'যা জানা দরকার')}</span><textarea className="form-input" name="text" rows={4} required maxLength={1000} /></label><p className="c-hint">{t('One way: patients cannot write back, they book a visit.', 'একমুখী: রোগী উত্তর দিতে পারেন না, ভিজিট বুক করেন।')}</p></form></Sheet> : null}
    </div>
  );
};

export default PatientPage;
