import { useState, type FormEvent } from 'react';
import { HeartPulse, Plus } from 'lucide-react';
import Sheet from '../../components/doctor/Sheet';
import FileSearch from '../../components/ops/FileSearch';
import OpsPage from '../../components/ops/OpsPage';
import VitalsFields from '../../components/practice/VitalsFields';
import { careDoctor } from '../../data/careData';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import type { PatientFile, Stay, Vitals, Ward, WardKind } from '../../lib/clinicTypes';
import type { Visit } from '../../lib/careTypes';

const Wards = () => {
  const { t, p, n, money, ago } = useLang();
  const { view, act, org, visits, can } = useOps();
  const now = useNow();
  const [place, setPlace] = useState<{ ward: Ward; bed: number }>();
  const [file, setFile] = useState<PatientFile>();
  const [stay, setStay] = useState<Stay>();
  const [adding, setAdding] = useState(false);
  const [measuring, setMeasuring] = useState<Visit>();
  const [vitals, setVitals] = useState<Vitals>({});
  const kinds: Record<WardKind, string> = { icu: t('ICU', 'আইসিইউ'), ward: t('Ward', 'ওয়ার্ড'), cabin: t('Cabin', 'কেবিন') };
  const waiting = visits.filter((v) => v.status === 'booked' || v.status === 'serving');

  const admit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (place && file && await act({ type: 'stay.admit', wardId: place.ward.id, bed: place.bed, fileId: file.id, reason: String(new FormData(e.currentTarget).get('reason') ?? '') })) { setPlace(undefined); setFile(undefined); }
  };
  const addWard = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (await act({ type: 'ward.save', ward: { name: f.name, kind: f.kind as WardKind, beds: Number(f.beds), price: Number(f.price) } })) setAdding(false);
  };

  return (
    <OpsPage title={t('Wards and beds', 'ওয়ার্ড ও বেড')} action={can('setup') && org.modules.includes('wards') ? <button type="button" className="c-btn c-btn--soft" onClick={() => setAdding(true)}><Plus size={17} aria-hidden="true" /> {t('Add a ward', 'ওয়ার্ড যোগ')}</button> : null}>
      {waiting.length ? (
        <section><h2 className="c-h2">{t('Vitals before the doctor', 'ডাক্তারের আগে ভাইটাল')}</h2>
          <ul className="ops-list">{waiting.map((v) => <li key={v.id}><b>{n(v.serial)}</b><div className="grow"><strong>{v.patientName}</strong><small>{p(careDoctor(v.doctorId)!.name)}{v.vitals?.bp ? `, ${t('BP', 'রক্তচাপ')} ${n(v.vitals.bp)}` : ''}</small></div><button type="button" className="c-btn c-btn--soft" onClick={() => { setMeasuring(v); setVitals(v.vitals ?? {}); }}><HeartPulse size={17} aria-hidden="true" /> {v.vitals ? t('Change', 'বদলান') : t('Measure', 'মাপুন')}</button></li>)}</ul></section>
      ) : null}
      {view.wards.map((w) => {
        const stays = view.stays.filter((s) => s.wardId === w.id);
        return (
          <section key={w.id}>
            <div className="c-head"><h2>{w.name}</h2><span className="c-sub">{t(`${w.beds - stays.length} of ${w.beds} free`, `${n(w.beds)}টির মধ্যে ${n(w.beds - stays.length)}টি খালি`)}, {money(w.price)} {t('a night', 'প্রতি রাত')}</span></div>
            <div className="beds" style={{ marginTop: 10 }}>
              {Array.from({ length: w.beds }, (_, i) => {
                const s = stays.find((x) => x.bed === i + 1);
                return <button key={i} type="button" className={`bed${s ? ' is-used' : ''}`} onClick={() => (s ? setStay(s) : setPlace({ ward: w, bed: i + 1 }))}><b>{n(i + 1)}</b><span>{s ? s.patientName : t('Free', 'খালি')}</span></button>;
              })}
            </div>
          </section>
        );
      })}
      {view.wards.length ? null : <p className="c-sub">{t('No wards set up.', 'কোনো ওয়ার্ড নেই।')}</p>}
      {place ? (
        <Sheet title={`${place.ward.name}, ${t('bed', 'বেড')} ${n(place.bed)}`} onClose={() => { setPlace(undefined); setFile(undefined); }} footer={<button type="submit" form="admit" className="c-btn c-btn--primary c-btn--block" disabled={!file}>{t('Admit', 'ভর্তি করুন')}</button>}>
          <FileSearch picked={file} onPick={setFile} />
          <br />
          <form id="admit" onSubmit={admit}><label className="c-field"><span>{t('Reason', 'কারণ')}</span><input className="form-input" name="reason" maxLength={120} /></label></form>
        </Sheet>
      ) : null}
      {stay ? (
        <Sheet title={stay.patientName} onClose={() => setStay(undefined)} footer={<button type="button" className="c-btn c-btn--danger c-btn--block" onClick={async () => { if (await act({ type: 'stay.leave', id: stay.id })) setStay(undefined); }}>{t('Discharge and free the bed', 'ছাড়পত্র দিন, বেড খালি করুন')}</button>}>
          <p className="c-body">{stay.reason || t('No reason noted', 'কারণ লেখা নেই')}</p><p className="c-sub">{t('Admitted', 'ভর্তি')} {ago(stay.at, now)}</p>
        </Sheet>
      ) : null}
      {measuring ? <Sheet title={measuring.patientName} onClose={() => setMeasuring(undefined)} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={async () => { if (await act({ type: 'vitals.set', visitId: measuring.id, vitals })) setMeasuring(undefined); }}>{t('Save for the doctor', 'ডাক্তারের জন্য রাখুন')}</button>}><VitalsFields value={vitals} onChange={setVitals} /></Sheet> : null}
      {adding ? (
        <Sheet title={t('Add a ward', 'ওয়ার্ড যোগ')} onClose={() => setAdding(false)} footer={<button type="submit" form="ward" className="c-btn c-btn--primary c-btn--block">{t('Add', 'যোগ করুন')}</button>}>
          <form id="ward" className="c-form" onSubmit={addWard}>
            <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={60} /></label>
            <label className="c-field"><span>{t('Kind', 'ধরন')}</span><select className="form-input" name="kind">{(Object.keys(kinds) as WardKind[]).map((k) => <option key={k} value={k}>{kinds[k]}</option>)}</select></label>
            <div className="two-col"><label className="c-field"><span>{t('Beds', 'বেড')}</span><input className="form-input" type="number" inputMode="numeric" name="beds" min={1} max={500} required /></label><label className="c-field"><span>{t('Price a night', 'প্রতি রাতের দাম')}</span><input className="form-input" type="number" inputMode="numeric" name="price" min={0} max={500000} required /></label></div>
          </form>
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default Wards;
