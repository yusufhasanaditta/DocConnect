import { useState, type FormEvent } from 'react';
import { AREAS, AREA_IDS, type AreaId } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import type { Chamber } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';

/** 3 Jan 2027 was a Sunday. */
const WEEK = Array.from({ length: 7 }, (_, i) => `2027-01-0${3 + i}`);

const ChamberSheet = ({ chamber: c, onClose }: { chamber?: Chamber; onClose: () => void }) => {
  const { t, p, dateOf } = useLang();
  const { act } = useCare();
  const [days, setDays] = useState(c?.days ?? [0, 1, 2, 3, 4]);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string, old = '') => String(f.get(k) ?? old);
    const done = await act({ type: 'chamber.save', chamber: {
      id: c?.id, name: text('name', c?.name), area: text('area', c?.area) as AreaId, days, start: text('start'), end: text('end'),
      step: Number(text('step')), limit: Number(text('limit')), fee: Number(text('fee')), open: f.has('open'),
    } });
    if (done) onClose();
  };
  return (
    <Sheet title={c?.name ?? t('New chamber', 'নতুন চেম্বার')} onClose={onClose} footer={<button type="submit" form="chamber" className="c-btn c-btn--primary c-btn--block" disabled={!days.length}>{t('Save', 'রাখুন')}</button>}>
      <form id="chamber" className="c-form" onSubmit={submit}>
        {c?.orgId ? null : (
          <>
            <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={80} defaultValue={c?.name} /></label>
            <label className="c-field"><span>{t('Area', 'এলাকা')}</span><select className="form-input" name="area" defaultValue={c?.area}>{AREA_IDS.map((a) => <option key={a} value={a}>{p(AREAS[a].name)}</option>)}</select></label>
          </>
        )}
        <fieldset><legend>{t('Days', 'দিন')}</legend><div className="day-picks">{WEEK.map((key, i) => <button key={key} type="button" className="pick" aria-pressed={days.includes(i)} onClick={() => setDays(days.includes(i) ? days.filter((d) => d !== i) : [...days, i])}>{dateOf(key, { weekday: 'short' })}</button>)}</div></fieldset>
        <div className="two-col">
          <label className="c-field"><span>{t('From', 'শুরু')}</span><input className="form-input" type="time" name="start" required defaultValue={c?.start ?? '17:00'} /></label>
          <label className="c-field"><span>{t('Until', 'শেষ')}</span><input className="form-input" type="time" name="end" required defaultValue={c?.end ?? '20:00'} /></label>
          <label className="c-field"><span>{t('Minutes each', 'প্রতিজন মিনিট')}</span><input className="form-input" type="number" inputMode="numeric" name="step" min={5} max={120} required defaultValue={c?.step ?? 15} /></label>
          <label className="c-field"><span>{t('Fee', 'ফি')} (৳)</span><input className="form-input" type="number" inputMode="numeric" name="fee" min={0} max={50000} required defaultValue={c?.fee ?? 800} /></label>
        </div>
        <label className="c-field"><span>{t('Most patients a day (0 for no limit)', 'দিনে সর্বোচ্চ রোগী (০ মানে সীমা নেই)')}</span><input className="form-input" type="number" inputMode="numeric" name="limit" min={0} max={300} required defaultValue={c?.limit ?? 0} /></label>
        <label className="c-switch"><span>{t('Open for booking', 'বুকিং খোলা')}</span><input type="checkbox" name="open" defaultChecked={c?.open ?? true} /></label>
      </form>
    </Sheet>
  );
};

export default ChamberSheet;
