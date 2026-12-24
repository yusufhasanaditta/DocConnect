import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { readVitals } from '../../lib/clinicText';
import type { VitalLog, Vitals } from '../../lib/clinicTypes';
import { LineChart, type Series } from '../charts/Charts';
import Sheet from '../doctor/Sheet';
import VitalsFields from '../practice/VitalsFields';

type Kind = 'bp' | 'pulse' | 'sugar' | 'weight' | 'spo2' | 'temp';
const KINDS: Kind[] = ['bp', 'pulse', 'sugar', 'weight', 'spo2', 'temp'];

/** Every reading with its unit, date, time, who took it and where. The same
 *  list for the patient, the doctor and the nurse. */
const VitalsPanel = ({ logs, onSave }: { logs: VitalLog[]; onSave?: boolean }) => {
  const { t, n, dateOf, time } = useLang();
  const { act } = useCare();
  const [kind, setKind] = useState<Kind>();
  const [form, setForm] = useState<Vitals>();
  const rows = [...logs].sort((a, b) => a.at - b.at);
  const clock = (at: number) => new Date(at + 6 * 3_600_000).toISOString();
  const names: Record<Kind, [string, string]> = {
    bp: [t('Blood pressure', 'রক্তচাপ'), 'mmHg'], pulse: [t('Pulse', 'পালস'), t('a minute', 'মিনিটে')], sugar: [t('Blood sugar', 'রক্তের সুগার'), 'mmol/L'],
    weight: [t('Weight', 'ওজন'), 'kg'], spo2: [t('Oxygen', 'অক্সিজেন'), '%'], temp: [t('Temperature', 'তাপমাত্রা'), '°F'],
  };
  const has = KINDS.filter((k) => rows.some((r) => r.vitals[k]));
  const shown = kind && has.includes(kind) ? kind : has[0];
  const series: Series[] = shown === 'bp'
    ? [[t('Upper', 'উপরের'), 0], [t('Lower', 'নিচের'), 1]].map(([name, i]) => ({ name: String(name), values: rows.filter((r) => r.vitals.bp).map((r) => Number(r.vitals.bp!.split('/')[i as number])) }))
    : shown ? [{ name: names[shown][0], values: rows.filter((r) => r.vitals[shown]).map((r) => Number(r.vitals[shown])) }] : [];
  const labels = shown ? rows.filter((r) => r.vitals[shown]).map((r) => dateOf(clock(r.at).slice(0, 10), { day: 'numeric', month: 'short' })) : [];
  return (
    <section className="c-form">
      {onSave ? <button type="button" className="c-btn c-btn--soft" onClick={() => setForm({})}><Plus size={18} aria-hidden="true" /> {t('Write down a reading', 'মাপ লিখে রাখুন')}</button> : null}
      {has.length ? (
        <>
          <ul className="vital-now">{has.map((k) => { const last = rows.findLast((r) => r.vitals[k])!; return <li key={k} data-on={k === shown}><button type="button" aria-pressed={k === shown} onClick={() => setKind(k)}><small>{names[k][0]}</small><b>{n(String(last.vitals[k]))} <small>{names[k][1]}</small></b><small>{dateOf(clock(last.at).slice(0, 10), { day: 'numeric', month: 'short' })}, {time(clock(last.at).slice(11, 16))}</small></button></li>; })}</ul>
          {shown && labels.length > 1 ? <div className="c-card"><LineChart title={names[shown][0]} note={names[shown][1]} labels={labels} series={series} fromZero={false} /></div> : null}
          <div className="c-card"><h3 className="c-h2">{t('All readings', 'সব মাপ')}</h3><ul className="queue-list">{[...rows].reverse().slice(0, 30).map((r) => <li key={r.id}><span><strong>{readVitals(r.vitals, t, n)}</strong><small>{dateOf(clock(r.at).slice(0, 10), { day: 'numeric', month: 'short', year: 'numeric' })}, {time(clock(r.at).slice(11, 16))}, {r.by}{r.place ? `, ${r.place}` : ''}</small></span></li>)}</ul></div>
        </>
      ) : <p className="c-sub">{t('No readings yet. Pressure, pulse, sugar and weight taken at a clinic show up here with date and time.', 'এখনো কোনো মাপ নেই। ক্লিনিকে নেওয়া রক্তচাপ, পালস, সুগার ও ওজন তারিখ ও সময়সহ এখানে আসবে।')}</p>}
      {form ? <Sheet title={t('A new reading', 'নতুন মাপ')} onClose={() => setForm(undefined)} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" disabled={!Object.values(form).some(Boolean)} onClick={async () => { if (await act({ type: 'vitals.log', vitals: form })) setForm(undefined); }}>{t('Save', 'রাখুন')}</button>}><VitalsFields value={form} onChange={setForm} /><p className="c-hint">{t('Saved with the time now, marked as taken by you.', 'এখনকার সময়সহ, আপনার নেওয়া হিসেবে রাখা হবে।')}</p></Sheet> : null}
    </section>
  );
};

export default VitalsPanel;
