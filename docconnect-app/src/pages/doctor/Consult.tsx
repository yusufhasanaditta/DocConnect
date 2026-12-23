import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, FolderOpen, OctagonAlert, Printer, TriangleAlert, UserRoundCheck, Video } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import Printable from '../../components/health/Printable';
import RxPaper from '../../components/health/RxPaper';
import DrugSearch from '../../components/practice/DrugSearch';
import PatientFacts from '../../components/practice/PatientFacts';
import PrivateNote from '../../components/practice/PrivateNote';
import RxSuggest from '../../components/practice/RxSuggest';
import RxItemCard from '../../components/practice/RxItemCard';
import VitalsFields from '../../components/practice/VitalsFields';
import { checkRx, drugOf } from '../../data/drugs';
import { LAB_TESTS } from '../../data/labTests';
import { FOOD_ADVICE, type RxTemplate } from '../../data/rxTemplates';
import { useCare } from '../../context/careContext';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import type { RxItem } from '../../lib/clinicTypes';
import type { Visit } from '../../lib/careTypes';
import { personKey } from '../../lib/person';
import { activeItems } from '../../lib/medicine';
import { dhakaDate } from '../../lib/careSlots';
import NotFound from '../NotFound';

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const Editor = ({ visit, onSaved }: { visit: Visit; onSaved: () => void }) => {
  const { t, p } = useLang();
  const itemFor = (drugId: string): RxItem | undefined => {
    const d = drugOf(drugId);
    const food = d && FOOD_ADVICE[d.cls];
    return d && { drugId, dose: d.dose, days: d.days, food: d.food, note: '', eat: food?.eat ? p(food.eat) : '', avoid: food?.avoid ? p(food.avoid) : '' };
  };
  const { view, act } = useCare();
  const toast = useToast();
  const old = view.rxs.find((r) => r.visitId === visit.id);
  const [vitals, setVitals] = useState(old?.vitals ?? visit.vitals ?? {});
  const [words, setWords] = useState({ complaints: old?.complaints ?? '', findings: old?.findings ?? '', diagnosis: old?.diagnosis ?? '', advice: old?.advice ?? '' });
  const [items, setItems] = useState<RxItem[]>(old?.items ?? []);
  const [tests, setTests] = useState<string[]>(old?.tests ?? []);
  const [followUp, setFollowUp] = useState(old?.followUp ?? 0);
  const [accepted, setAccepted] = useState('');
  const [busy, setBusy] = useState(false);

  const person = view.persons.find((x) => x.id === personKey(visit));
  const today = dhakaDate(useNow());
  // Medicines still running from someone else's prescription count too.
  const running = useMemo(() => activeItems(view.rxs.filter((r) => personKey(r) === personKey(visit) && r.visitId !== visit.id), today).map((x) => x.item.drugId), [view.rxs, visit, today]);
  const written = items.map((i) => i.drugId);
  const warnings = checkRx([...written, ...running], person?.allergies ?? []).filter((w) => w.drugs.some((brand) => written.some((id) => drugOf(id)?.brand === brand)));
  const stops = warnings.filter((w) => w.level === 'stop').map((w) => w.drugs.join('+') + w.why[0]).join('|');

  const add = (id: string) => setItems((list) => { const next = itemFor(id); return !next || list.some((i) => i.drugId === id) ? list : [...list, next]; });
  const use = (x: RxTemplate) => {
    x.drugs.forEach(add);
    setTests((list) => [...new Set([...list, ...x.tests])]);
    setWords((w) => ({ ...w, diagnosis: w.diagnosis || x.diagnosis, advice: w.advice || x.advice }));
    setFollowUp((f) => f || x.followUp);
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const done = await act({ type: 'rx.save', visitId: visit.id, vitals, ...words, items, tests, followUp });
    setBusy(false);
    if (done) { toast(t('Saved. The patient has it now', 'সংরক্ষিত। রোগী পেয়ে গেছেন')); onSaved(); }
  };
  const area = (key: keyof typeof words, label: string, max: number, rows = 2) => (
    <label className="c-field"><span>{label}</span><textarea className="form-input" rows={rows} maxLength={max} value={words[key]} onChange={(e) => setWords({ ...words, [key]: e.target.value })} /></label>
  );

  return (
    <form className="c-form" onSubmit={save}>
      <section><h2 className="c-h2">{t('Vitals', 'ভাইটাল')}</h2><VitalsFields value={vitals} onChange={setVitals} /></section>
      <section className="c-form">
        {area('complaints', t('Complaints', 'সমস্যা'), 600)}
        {area('findings', t('Findings', 'পরীক্ষায় পাওয়া'), 600)}
        <label className="c-field"><span>{t('Diagnosis', 'রোগ নির্ণয়')}</span><input className="form-input" maxLength={200} value={words.diagnosis} onChange={(e) => setWords({ ...words, diagnosis: e.target.value })} /></label>
      </section>
      <RxSuggest typed={`${words.complaints} ${words.diagnosis}`} allergies={person?.allergies ?? []} running={running} onUse={use} />
      <section className="c-form">
        <DrugSearch label={t('Add a medicine', 'ওষুধ যোগ করুন')} onPick={(d) => add(d.id)} filters flag={(d) => { const w = checkRx([d.id, ...written, ...running], person?.allergies ?? []).find((y) => y.level === 'stop' && y.drugs.includes(d.brand)); return w ? p(w.why) : ''; }} />
        {warnings.length ? (
          <ul className="warn" role="alert">
            {warnings.map((w) => <li key={w.drugs.join() + w.why[0]} className={w.level === 'stop' ? 'is-stop' : ''}>{w.level === 'stop' ? <OctagonAlert size={19} aria-hidden="true" /> : <TriangleAlert size={19} aria-hidden="true" />}<span><strong>{w.level === 'stop' ? t('Do not combine', 'একসঙ্গে নয়') : t('Take care', 'সতর্ক থাকুন')}: {w.drugs.join(', ')}</strong>{p(w.why)}</span></li>)}
          </ul>
        ) : null}
        {items.length ? <ul className="c-list" style={{ listStyle: 'none' }}>{items.map((x) => <RxItemCard key={x.drugId} item={x} onChange={(next) => setItems(items.map((i) => (i === x ? next : i)))} onRemove={() => setItems(items.filter((i) => i !== x))} />)}</ul> : null}
      </section>
      <section>
        <h2 className="c-h2">{t('Tests', 'পরীক্ষা')}</h2>
        <div className="pick-grid">{LAB_TESTS.map((x) => <button key={x.id} type="button" className="pick" aria-pressed={tests.includes(x.id)} onClick={() => setTests(toggle(tests, x.id))}>{p(x.name)}</button>)}</div>
      </section>
      {area('advice', t('Advice', 'পরামর্শ'), 1000, 3)}
      <label className="c-field"><span>{t('Come back after (days, 0 for none)', 'কত দিন পর আসবেন (০ মানে দরকার নেই)')}</span><input className="form-input" type="number" inputMode="numeric" min={0} max={365} value={followUp} onChange={(e) => setFollowUp(Number(e.target.value))} /></label>
      {stops ? <label className="c-switch"><span>{t('I have seen the red warnings and still want this', 'লাল সতর্কতা দেখেছি, তবুও এটিই দিতে চাই')}</span><input type="checkbox" checked={accepted === stops} onChange={(e) => setAccepted(e.target.checked ? stops : '')} /></label> : null}
      <button type="submit" className="c-btn c-btn--primary c-btn--block" disabled={busy || (Boolean(stops) && accepted !== stops) || !(items.length || tests.length || words.advice.trim())}>{t('Save and send to the patient', 'সংরক্ষণ করে রোগীকে পাঠান')}</button>
      <p className="c-hint">{t('Warnings come from a short sample list. They do not replace your own check.', 'সতর্কতা একটি ছোট নমুনা তালিকা থেকে আসে। নিজের যাচাইয়ের বিকল্প নয়।')}</p>
    </form>
  );
};

const Consult = () => {
  const { id } = useParams();
  const { t, n, time } = useLang();
  const { view, act } = useCare();
  const navigate = useNavigate();
  const visit = view.visits.find((v) => v.id === id && v.doctorId === view.me.id);
  const rx = view.rxs.find((r) => r.visitId === id);
  const [editing, setEditing] = useState(false);
  if (!visit || visit.status === 'cancelled') return <NotFound home="/app/patients" />;

  const next = async () => {
    const after = await act({ type: 'queue.next', date: visit.date, chamberId: visit.chamberId });
    const now = after?.visits.find((v) => v.doctorId === after.me.id && v.status === 'serving');
    if (after) navigate(now ? `/app/consult/${now.id}` : '/app/patients', { replace: true });
  };
  const isBooked = visit.status === 'booked';

  return (
    <div className="screen screen--wide">
      <TopBar title={t('Consultation', 'কনসালটেশন')} onBack={() => navigate('/app/patients')} right={<Link to={`/app/patients/${encodeURIComponent(personKey(visit))}`} className="icon-btn" aria-label={t('Open the patient record', 'রোগীর রেকর্ড খুলুন')}><FolderOpen size={20} /></Link>} />
      <div className="screen-pad work-page">
        <div className="consult">
          <div className="c-form">
            <div className="pt-head"><b>{n(visit.serial)}</b><div><h2>{visit.patientName}</h2><p className="c-sub">{time(visit.time)}{visit.mode === 'video' ? `, ${t('video visit', 'ভিডিও ভিজিট')}` : ''}</p></div></div>
            {visit.mode === 'video' && visit.status === 'serving' ? <p className="c-inline c-sub"><Video size={17} aria-hidden="true" /> {t('The patient is in the video room. Live video is not connected in this demo.', 'রোগী ভিডিও রুমে আছেন। এই ডেমোতে আসল ভিডিও যুক্ত নেই।')}</p> : null}
            {isBooked ? (
              <div className="c-card"><p className="c-body">{t('Call this patient in to begin.', 'শুরু করতে রোগীকে ডাকুন।')}</p><br /><button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => act({ type: 'queue.next', date: visit.date, chamberId: visit.chamberId, visitId: visit.id })}><UserRoundCheck size={18} aria-hidden="true" /> {t(`Call serial ${visit.serial}`, `সিরিয়াল ${n(visit.serial)} ডাকুন`)}</button></div>
            ) : rx && !editing ? (
              <>
                <p className="c-inline"><CheckCircle2 size={19} aria-hidden="true" /> {rx.dispensed ? t('Dispensed by a pharmacy, so it can no longer change.', 'ফার্মেসি ওষুধ দিয়ে দিয়েছে, তাই আর বদলানো যাবে না।') : t('Sent to the patient.', 'রোগীর কাছে পাঠানো হয়েছে।')}</p>
                <div className="doc-actions">
                  {visit.status === 'serving' ? <button type="button" className="c-btn c-btn--primary" onClick={next}><UserRoundCheck size={18} aria-hidden="true" /> {t('Finish, call next', 'শেষ, পরের জন')}</button> : null}
                  {rx.dispensed ? null : <button type="button" className="c-btn c-btn--soft" onClick={() => setEditing(true)}>{t('Change it', 'বদলান')}</button>}
                  <button type="button" className="c-btn c-btn--soft" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> {t('Print', 'প্রিন্ট')}</button>
                </div>
                <Printable><RxPaper rx={rx} /></Printable>
                <PrivateNote key={rx.id} about={rx.id} />
              </>
            ) : (
              <>
                <Editor key={visit.id} visit={visit} onSaved={() => setEditing(false)} />
                {visit.status === 'serving' ? <button type="button" className="c-btn c-btn--quiet" onClick={next}>{t('Finish without a prescription', 'প্রেসক্রিপশন ছাড়াই শেষ')}</button> : null}
              </>
            )}
          </div>
          <PatientFacts visit={visit} />
        </div>
      </div>
    </div>
  );
};

export default Consult;
