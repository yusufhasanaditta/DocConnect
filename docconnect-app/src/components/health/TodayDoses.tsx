import { useState, type FormEvent } from 'react';
import { BellRing, CalendarPlus, Check, Clock3 } from 'lucide-react';
import Sheet from '../doctor/Sheet';
import { FOOD_TEXT, FORM_UNIT, drugName, drugOf } from '../../data/drugs';
import { useCare } from '../../context/careContext';
import { useMedicine } from '../../hooks/useMedicine';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { SLOT_NAME } from '../../lib/clinicText';
import type { DoseTimes } from '../../lib/clinicTypes';
import { SLOTS, activeItems, lineKey, type Dose } from '../../lib/medicine';
import { downloadMedicineCalendar } from '../../lib/medicineCalendar';
import { Chip } from '../care/CareBits';

const ROUND = 2 * Math.PI * 40;

const TimesSheet = ({ onClose }: { onClose: () => void }) => {
  const { t, p } = useLang();
  const { view, act } = useCare();
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (await act({ type: 'dose.times', times: Object.fromEntries(new FormData(e.currentTarget)) as unknown as DoseTimes })) onClose();
  };
  return (
    <Sheet title={t('Medicine times', 'ওষুধের সময়')} onClose={onClose} footer={<button type="submit" form="times" className="c-btn c-btn--primary c-btn--block">{t('Save times', 'সময় রাখুন')}</button>}>
      <form id="times" className="c-form" onSubmit={save}>
        <div className="time-grid">
          {SLOTS.map((s) => <label key={s} className="c-field"><span>{p(SLOT_NAME[s])}</span><input className="form-input" type="time" name={s} defaultValue={view.times[s]} required /></label>)}
        </div>
        <p className="c-hint">{t('Medicines taken before food move 30 minutes earlier by themselves.', 'খাওয়ার আগের ওষুধের সময় নিজে থেকেই ৩০ মিনিট আগে হয়ে যায়।')}</p>
      </form>
    </Sheet>
  );
};

/** One medicine at its own hour, every day it runs. Alarms follow. */
const DoseTimeSheet = ({ dose, onClose }: { dose: Dose; onClose: () => void }) => {
  const { t, p, time } = useLang();
  const { view, act } = useCare();
  const drug = drugOf(dose.item.drugId)!;
  const line = lineKey(dose.rx.id, dose.rx.items.indexOf(dose.item), dose.slot);
  const isMoved = view.doseShifts.some((x) => x.line === line);
  const save = async (value: string) => { if (await act({ type: 'dose.shift', line, time: value })) onClose(); };
  const move = (by: number) => { const m = (Number(dose.time.slice(0, 2)) * 60 + Number(dose.time.slice(3)) + by + 1440) % 1440; void save(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`); };
  return (
    <Sheet title={drugName(drug)} onClose={onClose} footer={<button type="submit" form="dose-time" className="c-btn c-btn--primary c-btn--block">{t('Save time', 'সময় রাখুন')}</button>}>
      <form id="dose-time" className="c-form" onSubmit={(e) => { e.preventDefault(); void save(String(new FormData(e.currentTarget).get('time'))); }}>
        <label className="c-field"><span>{p(SLOT_NAME[dose.slot])}</span><input className="form-input dose-clock" type="time" name="time" defaultValue={dose.time} required /></label>
        <div className="pick-grid">{([[-60, t('1 hour earlier', '১ ঘণ্টা আগে')], [30, t('30 min later', '৩০ মিনিট পরে')], [60, t('1 hour later', '১ ঘণ্টা পরে')]] as const).map(([by, label]) => <button key={by} type="button" className="pick" onClick={() => move(by)}>{label}</button>)}</div>
        {isMoved ? <button type="button" className="c-btn c-btn--quiet" onClick={() => save('')}>{t(`Back to the usual ${time(view.times[dose.slot])}`, `আগের সময়ে ফেরান, ${time(view.times[dose.slot])}`)}</button> : null}
        <p className="c-hint">{t('Changes this medicine every day, and its reminder with it. Ask your doctor before moving insulin, heart or seizure medicine by more than an hour.', 'প্রতিদিন এই ওষুধের সময় ও রিমাইন্ডার বদলাবে। ইনসুলিন, হার্ট বা খিঁচুনির ওষুধ এক ঘণ্টার বেশি সরানোর আগে ডাক্তারকে জিজ্ঞাসা করুন।')}</p>
      </form>
    </Sheet>
  );
};

const DoseRow = ({ dose }: { dose: Dose }) => {
  const { t, p, n, time } = useLang();
  const { act } = useCare();
  const [moving, setMoving] = useState(false);
  const drug = drugOf(dose.item.drugId);
  if (!drug) return null;
  const isTaken = dose.state === 'taken';
  const mark = (status: 'taken' | 'skipped' | 'clear') => act({ type: 'dose.mark', key: dose.key, status });
  return (
    <li className={`dose is-${dose.state}`}>
      <button type="button" className="dose-tick" aria-pressed={isTaken} aria-label={t(`Taken: ${drugName(drug)}`, `খেয়েছি: ${drugName(drug)}`)} onClick={() => mark(isTaken ? 'clear' : 'taken')}><Check size={22} strokeWidth={3} aria-hidden="true" /></button>
      <div className="dose-main">
        <strong>{drugName(drug)}</strong>
        <small>{n(dose.amount)} {p(FORM_UNIT[drug.form])}, {p(FOOD_TEXT[dose.item.food])}</small>
        {dose.item.avoid ? <small className="dose-avoid">{t('Avoid', 'এড়াবেন')}: {dose.item.avoid}</small> : null}
      </div>
      <div className="dose-side">
        <button type="button" className="dose-time" onClick={() => setMoving(true)} aria-label={t(`Change ${time(dose.time)}`, `${time(dose.time)} বদলান`)}><Clock3 size={14} aria-hidden="true" /> {time(dose.time)}</button>
        {dose.state === 'missed' ? <Chip tone="full" label={t('Missed', 'বাদ গেছে')} /> : null}
        {dose.state === 'skipped' ? <button type="button" onClick={() => mark('clear')}>{t('Skipped, undo', 'বাদ, ফেরান')}</button> : null}
        {dose.state === 'due' ? <button type="button" onClick={() => mark('skipped')}>{t('Skip', 'বাদ দিন')}</button> : null}
      </div>
      {moving ? <DoseTimeSheet dose={dose} onClose={() => setMoving(false)} /> : null}
    </li>
  );
};

/** The day's timetable, with one tap to say a dose was taken. */
const TodayDoses = () => {
  const { t, p, n, time } = useLang();
  const { view } = useCare();
  const toast = useToast();
  const { doses, taken, next, today, now } = useMedicine();
  const [editing, setEditing] = useState(false);
  const [permission, setPermission] = useState(() => ('Notification' in window ? Notification.permission : 'denied'));
  const running = [...new Set(activeItems(view.rxs, today).map((x) => x.rx))];

  const askReminder = async () => {
    const answer = await Notification.requestPermission();
    setPermission(answer);
    toast(answer === 'granted' ? t('Reminders on while DocConnect is open', 'ডককানেক্ট খোলা থাকলে মনে করিয়ে দেবে') : t('Your browser blocked reminders. Use the calendar file instead', 'ব্রাউজার আটকে দিয়েছে। ক্যালেন্ডার ফাইল ব্যবহার করুন'));
  };
  const nextDrug = next && drugOf(next.item.drugId);

  return (
    <>
      <section className="dose-hero">
        <svg className="dose-ring" viewBox="0 0 100 100" role="img" aria-label={t(`${taken} of ${doses.length} taken`, `${n(doses.length)}টির মধ্যে ${n(taken)}টি খাওয়া হয়েছে`)}>
          <circle cx="50" cy="50" r="40" /><circle className="is-done" cx="50" cy="50" r="40" strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - (doses.length ? taken / doses.length : 1))} strokeOpacity={taken ? 1 : 0} />
          <text x="50" y="51">{n(taken)}/{n(doses.length)}</text>
        </svg>
        <div>
          <h2>{!doses.length ? t('No medicine today', 'আজ কোনো ওষুধ নেই') : next && nextDrug ? `${next.state === 'due' ? t('Time for', 'এখন সময়') : t('Next', 'এরপর')} ${drugName(nextDrug)}` : t('All done for today', 'আজকের সব শেষ')}</h2>
          <p>{next ? time(next.time) : doses.length ? t('Rest well.', 'ভালো থাকুন।') : t('A new prescription fills this list by itself.', 'নতুন প্রেসক্রিপশন এলে তালিকা নিজে থেকেই তৈরি হয়।')}</p>
        </div>
      </section>
      {SLOTS.map((slot) => {
        const list = doses.filter((d) => d.slot === slot);
        return list.length ? <section key={slot} className="dose-part"><h3>{p(SLOT_NAME[slot])}</h3><ul className="c-list" style={{ listStyle: 'none' }}>{list.map((d) => <DoseRow key={d.key} dose={d} />)}</ul></section> : null;
      })}
      {running.length ? (
        <section className="c-card">
          <button type="button" className="c-link-row" onClick={() => setEditing(true)}><Clock3 size={20} aria-hidden="true" /><span><strong>{t('Change times', 'সময় বদলান')}</strong><small>{SLOTS.map((s) => time(view.times[s])).join(', ')}</small></span></button>
          {permission === 'default' ? <button type="button" className="c-link-row" onClick={askReminder}><BellRing size={20} aria-hidden="true" /><span><strong>{t('Remind me here', 'এখানে মনে করিয়ে দিন')}</strong><small>{t('Works while DocConnect is open', 'ডককানেক্ট খোলা থাকলে কাজ করে')}</small></span></button> : null}
          <button type="button" className="c-link-row" onClick={() => running.forEach((rx) => downloadMedicineCalendar(rx, view.times, now, view.doseShifts))}><CalendarPlus size={20} aria-hidden="true" /><span><strong>{t('Add alarms to my calendar', 'ক্যালেন্ডারে অ্যালার্ম দিন')}</strong><small>{t('Rings even when this app is closed', 'অ্যাপ বন্ধ থাকলেও বাজবে')}</small></span></button>
        </section>
      ) : null}
      {editing ? <TimesSheet onClose={() => setEditing(false)} /> : null}
    </>
  );
};

export default TodayDoses;
