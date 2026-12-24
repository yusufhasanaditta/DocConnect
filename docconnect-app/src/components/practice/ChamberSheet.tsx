import { useState, type FormEvent } from 'react';
import { Copy, Plus, X } from 'lucide-react';
import { AREAS, AREA_IDS, type AreaId } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { chamberName } from '../../hooks/useChambers';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { BOOKING_DAYS, dhakaDate, plusDays, slotsOn } from '../../lib/careSlots';
import type { Chamber } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';
import DayPicks from './DayPicks';

const ChamberSheet = ({ chamber: c, onClose }: { chamber?: Chamber; onClose: () => void }) => {
  const { t, p, n, money, time, day } = useLang();
  const { view, act } = useCare();
  const today = dhakaDate(useNow());
  const [form, setForm] = useState({
    name: c?.name ?? '', area: c?.area ?? ('dhanmondi' as AreaId), room: c?.room ?? '', days: c?.days ?? [0, 1, 2, 3, 4], start: c?.start ?? '17:00', end: c?.end ?? '20:00',
    step: String(c?.step ?? 15), fee: String(c?.fee ?? 800), followFee: String(c?.followFee ?? ''), reportFee: String(c?.reportFee ?? ''), limit: String(c?.limit ?? 0),
    breaks: c?.breaks ?? [], open: c?.open ?? true, online: c?.online !== false,
  });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const others = view.chambers.filter((x) => x.doctorId === view.me.id && x.id !== c?.id);
  const isMine = !c?.orgId || view.orgs.find((o) => o.id === c.orgId)?.ownerId === view.me.id;
  const hours = { days: form.days, start: form.start, end: form.end, step: Math.max(5, Number(form.step) || 15), limit: Number(form.limit) || 0, breaks: form.breaks.filter((b) => b.start < b.end), leave: c?.leave, extra: c?.extra, open: form.open };
  const dates = Array.from({ length: BOOKING_DAYS }, (_, i) => plusDays(today, i)).map((date) => ({ date, slots: slotsOn(hours, date) })).filter((x) => x.slots.length).slice(0, 3);
  const extraFee = (v: string) => (v === '' ? undefined : Number(v));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const done = await act({ type: 'chamber.save', chamber: { id: c?.id, name: form.name, area: form.area, room: form.room, days: form.days, start: form.start, end: form.end, step: Number(form.step), limit: Number(form.limit), fee: Number(form.fee), followFee: extraFee(form.followFee), reportFee: extraFee(form.reportFee), breaks: form.breaks, online: form.online, open: form.open } });
    if (done) onClose();
  };
  const number = (key: 'step' | 'fee' | 'followFee' | 'reportFee' | 'limit', label: string, max: number, min = 0, required = true) => (
    <label className="c-field"><span>{label}</span><input className="form-input" type="number" inputMode="numeric" min={min} max={max} required={required} value={form[key]} onChange={(e) => set({ [key]: e.target.value })} /></label>
  );
  const setBreak = (i: number, patch: { start?: string; end?: string }) => set({ breaks: form.breaks.map((b, x) => (x === i ? { ...b, ...patch } : b)) });

  return (
    <Sheet title={c?.name ?? t('New chamber', 'নতুন চেম্বার')} onClose={onClose} footer={<button type="submit" form="chamber" className="c-btn c-btn--primary c-btn--block" disabled={!form.days.length}>{t('Save', 'রাখুন')}</button>}>
      <form id="chamber" className="c-form" onSubmit={submit}>
        {others.length ? <label className="c-field"><span>{t('Copy the week from', 'সপ্তাহ কপি করুন')}<Copy size={15} aria-hidden="true" /></span><select className="form-input" value="" onChange={(e) => { const from = others.find((x) => x.id === e.target.value); if (from) set({ days: from.days, start: from.start, end: from.end, step: String(from.step), limit: String(from.limit), breaks: from.breaks ?? [] }); }}><option value="">{t('Choose a chamber', 'চেম্বার বেছে নিন')}</option>{others.map((x) => <option key={x.id} value={x.id}>{p(chamberName(x))}</option>)}</select></label> : null}
        {c?.orgId ? null : (
          <>
            <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" required maxLength={80} value={form.name} onChange={(e) => set({ name: e.target.value })} /></label>
            <label className="c-field"><span>{t('Area', 'এলাকা')}</span><select className="form-input" value={form.area} onChange={(e) => set({ area: e.target.value as AreaId })}>{AREA_IDS.map((a) => <option key={a} value={a}>{p(AREAS[a].name)}</option>)}</select></label>
          </>
        )}
        {isMine ? <label className="c-field"><span>{t('Room or floor', 'কক্ষ বা তলা')}</span><input className="form-input" maxLength={60} value={form.room} onChange={(e) => set({ room: e.target.value })} /></label>
          : <p className="c-sub">{t('Room', 'কক্ষ')}: <strong>{c?.room || t('not given yet', 'এখনো দেওয়া হয়নি')}</strong>. {t('The hospital decides it.', 'হাসপাতাল ঠিক করে।')}</p>}
        <DayPicks days={form.days} onChange={(days) => set({ days })} />
        <div className="two-col">
          <label className="c-field"><span>{t('From', 'শুরু')}</span><input className="form-input" type="time" required value={form.start} onChange={(e) => set({ start: e.target.value })} /></label>
          <label className="c-field"><span>{t('Until', 'শেষ')}</span><input className="form-input" type="time" required value={form.end} onChange={(e) => set({ end: e.target.value })} /></label>
          {number('step', t('Minutes each', 'প্রতিজন মিনিট'), 120, 5)}
          {number('limit', t('Most patients a day (0 for no limit)', 'দিনে সর্বোচ্চ রোগী (০ মানে সীমা নেই)'), 300)}
        </div>
        <fieldset className="c-form">
          <legend className="c-h2">{t('Breaks', 'বিরতি')}</legend>
          {form.breaks.map((b, i) => <div key={i} className="break-row"><input className="form-input" type="time" required aria-label={t('Break from', 'বিরতি শুরু')} value={b.start} onChange={(e) => setBreak(i, { start: e.target.value })} /><input className="form-input" type="time" required aria-label={t('Break until', 'বিরতি শেষ')} value={b.end} onChange={(e) => setBreak(i, { end: e.target.value })} /><button type="button" className="icon-btn" aria-label={t('Remove this break', 'বিরতি বাদ দিন')} onClick={() => set({ breaks: form.breaks.filter((_, x) => x !== i) })}><X size={18} /></button></div>)}
          {form.breaks.length < 6 ? <button type="button" className="c-btn c-btn--quiet" onClick={() => set({ breaks: [...form.breaks, { start: '18:30', end: '18:45' }] })}><Plus size={17} aria-hidden="true" /> {t('Add a break', 'বিরতি যোগ করুন')}</button> : null}
        </fieldset>
        <div className="two-col">
          {number('fee', t('Fee, first visit (৳)', 'প্রথম ভিজিটের ফি (৳)'), 50000)}
          {number('followFee', t('Coming back (empty for the same)', 'আবার এলে (ফাঁকা মানে একই)'), 50000, 0, false)}
          {number('reportFee', t('Showing a report (empty for the same)', 'রিপোর্ট দেখাতে (ফাঁকা মানে একই)'), 50000, 0, false)}
        </div>
        <label className="c-switch"><span>{t('Patients can book online', 'রোগী অনলাইনে বুক করতে পারবেন')}</span><input type="checkbox" checked={form.online} onChange={(e) => set({ online: e.target.checked })} /></label>
        <label className="c-switch"><span>{t('Open', 'খোলা')}</span><input type="checkbox" checked={form.open} onChange={(e) => set({ open: e.target.checked })} /></label>
        <section className="c-card slot-preview" aria-live="polite">
          <h3 className="c-h2">{t('What patients will see', 'রোগী যা দেখবেন')}</h3>
          {!form.open ? <p className="c-sub">{t('Closed, so nobody can book.', 'বন্ধ, তাই কেউ বুক করতে পারবেন না।')}</p> : !form.online ? <p className="c-sub">{t('Hours only. Serials are given at the desk.', 'শুধু সময়। সিরিয়াল ডেস্কে দেওয়া হবে।')}</p> : dates.length ? (
            <ul>{dates.map((x) => <li key={x.date}><strong>{day(x.date)}</strong><span>{time(x.slots[0])} - {time(x.slots.at(-1)!)}, {t(`${hours.limit ? Math.min(hours.limit, x.slots.length) : x.slots.length} places`, `${n(hours.limit ? Math.min(hours.limit, x.slots.length) : x.slots.length)}টি জায়গা`)}</span></li>)}</ul>
          ) : <p className="c-sub">{t('No free time with these hours.', 'এই সময়ে কোনো জায়গা নেই।')}</p>}
          <p className="c-sub">{money(Number(form.fee) || 0)}</p>
        </section>
      </form>
    </Sheet>
  );
};

export default ChamberSheet;
