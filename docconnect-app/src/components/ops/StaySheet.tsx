import { useState, type FormEvent } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { drugName, drugOf } from '../../data/drugs';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { SLOT_NAME } from '../../lib/clinicText';
import type { GivenState, Slot3, Stay, Vitals } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';
import DrugSearch from '../practice/DrugSearch';
import VitalsFields from '../practice/VitalsFields';

const SLOTS: Slot3[] = ['morning', 'noon', 'night'];

/** Everything at one bed, made for a phone in one hand. */
const StaySheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const { t, p, n, ago } = useLang();
  const { view, act, today } = useOps();
  const now = useNow();
  const [tab, setTab] = useState<'chart' | 'vitals' | 'tasks'>('chart');
  const [vitals, setVitals] = useState<Vitals>({});
  const [adding, setAdding] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const stay = view.stays.find((s) => s.id === id) as Stay | undefined;
  if (!stay) return null;
  const notes = view.wardNotes.filter((x) => x.stayId === id).sort((a, b) => b.at - a.at);
  const names: Record<GivenState, string> = { given: t('Given', 'দেওয়া'), refused: t('Refused', 'নেননি'), missed: t('Missed', 'বাদ গেছে') };
  const mark = (lineId: string, slot: Slot3) => view.given.find((g) => g.stayId === id && g.lineId === lineId && g.slot === slot && g.date === today);
  const setChart = (lines: Stay['chart']) => act({ type: 'chart.set', stayId: id, lines });
  const addTask = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await act({ type: 'ward.note', stayId: id, kind: 'task', text: String(new FormData(form).get('text')) })) form.reset();
  };
  const reading = (v: Vitals) => [v.bp && `${t('BP', 'রক্তচাপ')} ${v.bp}`, v.pulse && `${t('Pulse', 'পালস')} ${v.pulse}`, v.temp && `${v.temp} °F`, v.spo2 && `SpO2 ${v.spo2}%`, v.weight && `${v.weight} kg`].filter(Boolean).map((x) => n(x as string)).join(', ');
  return (
    <Sheet title={stay.patientName} onClose={onClose}>
      <div className="c-form">
        <p className="c-sub">{t('Bed', 'বেড')} {n(stay.bed)}. {stay.reason || t('No reason noted', 'কারণ লেখা নেই')}. {t('Admitted', 'ভর্তি')} {ago(stay.at, Math.max(now, stay.at))}</p>
        <div className="seg" role="group" aria-label={t('Show', 'দেখান')}>
          <button type="button" aria-pressed={tab === 'chart'} onClick={() => setTab('chart')}>{t('Medicines', 'ওষুধ')}</button>
          <button type="button" aria-pressed={tab === 'vitals'} onClick={() => setTab('vitals')}>{t('Vitals', 'ভাইটাল')}</button>
          <button type="button" aria-pressed={tab === 'tasks'} onClick={() => setTab('tasks')}>{t('Tasks', 'কাজ')}</button>
        </div>
        {tab === 'chart' ? (
          <>
            {stay.chart.map((l) => (
              <section key={l.id} className="chart-line">
                <header><span><strong>{drugName(drugOf(l.drugId)!)}</strong>{l.note ? <small>{l.note}</small> : null}</span><button type="button" className="icon-btn" aria-label={t(`Stop ${drugOf(l.drugId)!.brand}`, `${drugOf(l.drugId)!.brand} বন্ধ`)} onClick={() => setChart(stay.chart.filter((x) => x !== l))}><Trash2 size={17} /></button></header>
                {SLOTS.map((slot, i) => (l.dose[i] ? (
                  <div key={slot} className="dose-mark"><span>{p(SLOT_NAME[slot])}, {n(l.dose[i])}</span><div role="group" aria-label={`${drugOf(l.drugId)!.brand}, ${p(SLOT_NAME[slot])}`}>{(Object.keys(names) as GivenState[]).map((s) => <button key={s} type="button" className={`mark--${s}`} aria-pressed={mark(l.id, slot)?.status === s} onClick={() => act({ type: 'chart.mark', stayId: id, lineId: l.id, slot, status: s })}>{names[s]}</button>)}</div>{mark(l.id, slot) ? <small>{mark(l.id, slot)!.by}</small> : null}</div>
                ) : null))}
              </section>
            ))}
            {stay.chart.length ? null : <p className="c-sub">{t('No medicine on the chart.', 'চার্টে কোনো ওষুধ নেই।')}</p>}
            {adding ? <DrugSearch label={t('Medicine the doctor ordered', 'ডাক্তারের দেওয়া ওষুধ')} onPick={(d) => { setAdding(false); setChart([...stay.chart, { id: '', drugId: d.id, dose: d.dose.some(Boolean) ? d.dose : [1, 0, 0], note: '' }]); }} />
              : <button type="button" className="c-btn c-btn--soft" onClick={() => setAdding(true)}><Plus size={17} aria-hidden="true" /> {t('Add a medicine', 'ওষুধ যোগ')}</button>}
          </>
        ) : null}
        {tab === 'vitals' ? (
          <>
            <VitalsFields value={vitals} onChange={setVitals} />
            <button type="button" className="c-btn c-btn--primary" disabled={!Object.values(vitals).some(Boolean)} onClick={async () => { if (await act({ type: 'ward.note', stayId: id, kind: 'vitals', text: '', vitals })) setVitals({}); }}>{t('Save reading', 'রিডিং রাখুন')}</button>
            <ul className="queue-list">{notes.filter((x) => x.kind === 'vitals').map((x) => <li key={x.id}><span><strong>{reading(x.vitals)}</strong><small>{x.by}, {ago(x.at, Math.max(now, x.at))}</small></span></li>)}</ul>
          </>
        ) : null}
        {tab === 'tasks' ? (
          <>
            <form className="claim" onSubmit={addTask}><label className="c-field"><span>{t('New task', 'নতুন কাজ')}</span><input className="form-input" name="text" required maxLength={600} /></label><button type="submit" className="c-btn c-btn--primary">{t('Add', 'যোগ')}</button></form>
            <ul className="queue-list">{notes.filter((x) => x.kind === 'task').map((x) => <li key={x.id}><button type="button" className="task" aria-pressed={x.done} onClick={() => act({ type: 'ward.done', id: x.id })}><i><Check size={16} aria-hidden="true" /></i>{x.text}</button></li>)}</ul>
          </>
        ) : null}
        {leaving ? <div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setLeaving(false)}>{t('Keep the bed', 'বেড রাখুন')}</button><button type="button" className="c-btn c-btn--danger" onClick={async () => { if (await act({ type: 'stay.leave', id })) onClose(); }}>{t('Yes, discharge', 'হ্যাঁ, ছাড়পত্র দিন')}</button></div>
          : <button type="button" className="c-btn c-btn--quiet" onClick={() => setLeaving(true)}>{t('Discharge and free the bed', 'ছাড়পত্র দিন, বেড খালি করুন')}</button>}
      </div>
    </Sheet>
  );
};

export default StaySheet;
