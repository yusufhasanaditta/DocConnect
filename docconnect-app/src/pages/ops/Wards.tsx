import { useState, type FormEvent } from 'react';
import { HeartPulse, Plus } from 'lucide-react';
import Sheet from '../../components/doctor/Sheet';
import BedSheet from '../../components/ops/BedSheet';
import OpsPage from '../../components/ops/OpsPage';
import StaySheet from '../../components/ops/StaySheet';
import WardTasks from '../../components/ops/WardTasks';
import VitalsFields from '../../components/practice/VitalsFields';
import { careDoctor } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useStamp } from '../../hooks/useStamp';
import { bedState, type BedState } from '../../lib/bedRules';
import type { Vitals, Ward, WardKind } from '../../lib/clinicTypes';
import type { Visit } from '../../lib/careTypes';

const Wards = () => {
  const { t, p, n, money } = useLang();
  const stamp = useStamp();
  const { view, act, org, visits, can } = useOps();
  const [place, setPlace] = useState<{ ward: Ward; bed: number }>();
  const [stay, setStay] = useState('');
  const [adding, setAdding] = useState(false);
  const [measuring, setMeasuring] = useState<Visit>();
  const [vitals, setVitals] = useState<Vitals>({});
  const kinds: Record<WardKind, string> = { icu: t('ICU', 'আইসিইউ'), ward: t('Ward', 'ওয়ার্ড'), cabin: t('Cabin', 'কেবিন') };
  const states: Record<BedState, string> = { free: t('Free', 'খালি'), held: t('Kept', 'রাখা'), taken: t('In use', 'ব্যবহৃত'), cleaning: t('Cleaning', 'পরিষ্কার চলছে'), maintenance: t('Out of use', 'বন্ধ') };
  const hasBeds = org.modules.includes('wards');
  const all = view.wards.flatMap((w) => Array.from({ length: w.beds }, (_, i) => bedState(view, w.id, i + 1)));
  const waiting = can('care') ? visits.filter((v) => v.status === 'booked' || v.status === 'serving') : [];

  const addWard = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'ward.save', ward: { name: f.name, kind: f.kind as WardKind, beds: Number(f.beds), price: Number(f.price) } })) setAdding(false);
  };

  return (
    <OpsPage title={hasBeds ? t('Wards and beds', 'ওয়ার্ড ও বেড') : t('Vitals', 'ভাইটাল')} action={can('setup') && org.modules.includes('wards') ? <button type="button" className="c-btn c-btn--soft" onClick={() => setAdding(true)}><Plus size={17} aria-hidden="true" /> {t('Add a ward', 'ওয়ার্ড যোগ')}</button> : null}>
      {can('care') && view.stays.length ? <WardTasks onOpen={setStay} /> : null}
      {waiting.length ? (
        <section><h2 className="c-h2">{t('Vitals before the doctor', 'ডাক্তারের আগে ভাইটাল')}</h2>
          <ul className="ops-list">{waiting.map((v) => <li key={v.id}><b>{n(v.serial)}</b><div className="grow"><strong>{v.patientName}</strong><small>{p(careDoctor(v.doctorId)!.name)}{v.vitals?.bp ? `, ${t('BP', 'রক্তচাপ')} ${n(v.vitals.bp)}` : ''}</small></div><button type="button" className="c-btn c-btn--soft" onClick={() => { setMeasuring(v); setVitals(v.vitals ?? {}); }}><HeartPulse size={17} aria-hidden="true" /> {v.vitals ? t('Change', 'বদলান') : t('Measure', 'মাপুন')}</button></li>)}</ul></section>
      ) : null}
      {hasBeds ? <div className="c-inline bed-key">{(Object.keys(states) as BedState[]).map((x) => <span key={x} className={`bed-dot is-${x}`}><i aria-hidden="true" />{states[x]} {n(all.filter((y) => y === x).length)}</span>)}</div> : null}
      {hasBeds ? view.wards.map((w) => {
        const beds = Array.from({ length: w.beds }, (_, i) => bedState(view, w.id, i + 1));
        const free = beds.filter((x) => x === 'free').length;
        return (
          <section key={w.id}>
            <div className="c-head"><h2>{w.name}</h2><span className="c-sub">{t(`${free} of ${w.beds} free`, `${n(w.beds)}টির মধ্যে ${n(free)}টি খালি`)}, {money(w.price)} {t('a day', 'প্রতি দিন')}</span></div>
            <div className="beds" style={{ marginTop: 10 }}>
              {beds.map((x, i) => {
                const at = (y: { wardId: string; bed: number }) => y.wardId === w.id && y.bed === i + 1;
                const s = view.stays.find(at);
                return <button key={i} type="button" className={`bed is-${x}`} onClick={() => (s ? setStay(s.id) : setPlace({ ward: w, bed: i + 1 }))}><b>{n(i + 1)}</b><span>{s?.patientName ?? view.holds.find(at)?.patientName ?? states[x]}</span></button>;
              })}
            </div>
          </section>
        );
      }) : null}
      {hasBeds && view.pastStays.length ? <details className="c-card"><summary className="c-h2">{t('Discharged', 'ছাড়পত্র পাওয়া')}</summary><ul className="queue-list">{view.pastStays.slice(0, 30).map((s) => <li key={s.id}><span><strong>{s.patientName}</strong><small>{s.place}, {t('bed', 'বেড')} {n(s.bed)}</small><small>{stamp(s.at)} {t('to', 'থেকে')} {stamp(s.leftAt ?? s.at)}</small></span></li>)}</ul></details> : null}
      {view.wards.length || !hasBeds ? null : <p className="c-sub">{t('No wards set up.', 'কোনো ওয়ার্ড নেই।')}</p>}
      {place ? <BedSheet ward={place.ward} bed={place.bed} onClose={() => setPlace(undefined)} /> : null}
      {stay ? <StaySheet id={stay} onClose={() => setStay('')} /> : null}
      {measuring ? <Sheet title={measuring.patientName} onClose={() => setMeasuring(undefined)} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={async () => { if (await act({ type: 'vitals.set', visitId: measuring.id, vitals })) setMeasuring(undefined); }}>{t('Save for the doctor', 'ডাক্তারের জন্য রাখুন')}</button>}><VitalsFields value={vitals} onChange={setVitals} /></Sheet> : null}
      {adding ? (
        <Sheet title={t('Add a ward', 'ওয়ার্ড যোগ')} onClose={() => setAdding(false)} footer={<button type="submit" form="ward" className="c-btn c-btn--primary c-btn--block">{t('Add', 'যোগ করুন')}</button>}>
          <form id="ward" className="c-form" onSubmit={addWard}>
            <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={60} /></label>
            <label className="c-field"><span>{t('Kind', 'ধরন')}</span><select className="form-input" name="kind">{(Object.keys(kinds) as WardKind[]).map((k) => <option key={k} value={k}>{kinds[k]}</option>)}</select></label>
            <div className="two-col"><label className="c-field"><span>{t('Beds', 'বেড')}</span><input className="form-input" type="number" inputMode="numeric" name="beds" min={1} max={500} required /></label><label className="c-field"><span>{t('Price a day', 'প্রতি দিনের দাম')}</span><input className="form-input" type="number" inputMode="numeric" name="price" min={0} max={500000} required /></label></div>
          </form>
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default Wards;
