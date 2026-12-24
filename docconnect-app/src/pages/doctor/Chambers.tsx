import { useState, type FormEvent } from 'react';
import { Building2, CalendarOff, LogOut, Pencil, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Chip } from '../../components/care/CareBits';
import { TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import ChamberToday from '../../components/practice/ChamberToday';
import WeekPlan from '../../components/practice/WeekPlan';
import ChamberSheet from '../../components/practice/ChamberSheet';
import { AREAS, AREA_IDS, type AreaId } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { chamberName } from '../../hooks/useChambers';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { dhakaDate } from '../../lib/careSlots';
import type { Chamber } from '../../lib/clinicTypes';

/** Where and when patients can book. Career availability lives elsewhere. */
const Chambers = () => {
  const { t, p, n, money, time, day, dateOf } = useLang();
  const { view, act } = useCare();
  const today = dhakaDate(useNow());
  const [editing, setEditing] = useState<Chamber | 'new'>();
  const [leaving, setLeaving] = useState<Chamber>();
  const [quitting, setQuitting] = useState<Chamber>();
  const [opening, setOpening] = useState(false);
  const mine = view.chambers.filter((c) => c.doctorId === view.me.id);
  const invites = view.orgs.filter((o) => o.invites.includes(view.me.id));
  const own = view.orgs.find((o) => o.ownerId === view.me.id);

  const addLeave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const date = String(new FormData(e.currentTarget).get('date'));
    if (leaving && !leaving.leave.includes(date)) act({ type: 'chamber.leave', id: leaving.id, date });
    setLeaving(undefined);
  };
  const openClinic = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (await act({ type: 'org.clinic', name: String(f.get('name')), area: String(f.get('area')) as AreaId, regNo: String(f.get('regNo')) })) setOpening(false);
  };

  return (
    <div className="screen">
      <TopBar title={t('My chambers', 'আমার চেম্বার')} right={<button type="button" className="icon-btn" onClick={() => setEditing('new')} aria-label={t('Add a chamber', 'চেম্বার যোগ করুন')}><Plus size={22} /></button>} />
      <div className="screen-pad work-page">
        <ChamberToday />
        {invites.map((o) => (
          <section key={o.id} className="queue-card">
            <h2>{o.name} {t('invites you to sit there', 'আপনাকে বসতে আমন্ত্রণ জানিয়েছে')}</h2>
            <p>{p(AREAS[o.area].name)}. {t('You set your own hours and fee after joining.', 'যোগ দিয়ে নিজের সময় ও ফি ঠিক করবেন।')}</p>
            <div className="two-col"><button type="button" className="c-btn c-btn--quiet" onClick={() => act({ type: 'org.answer', orgId: o.id, yes: false })}>{t('No, thanks', 'না, ধন্যবাদ')}</button><button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'org.answer', orgId: o.id, yes: true })}>{t('Join', 'যোগ দিন')}</button></div>
          </section>
        ))}
        {mine.length ? <WeekPlan chambers={mine} onPick={setEditing} /> : null}
        <div className="c-list">
          {mine.map((c) => {
            const leave = c.leave.filter((d) => d >= today);
            return (
              <article key={c.id} className="c-card">
                <div className="c-head"><h2>{p(chamberName(c))}</h2><Chip tone={c.open ? 'now' : 'off'} label={c.open ? t('Open', 'খোলা') : t('Closed', 'বন্ধ')} /></div>
                <p className="c-body">{c.days.map((d) => dateOf(`2027-01-0${3 + d}`, { weekday: 'short' })).join(', ')}, {time(c.start)} {t('to', 'থেকে')} {time(c.end)}</p>
                <p className="c-sub">{money(c.fee)}, {t(`${c.step} min each`, `প্রতিজন ${n(c.step)} মিনিট`)}{c.limit ? `, ${t(`up to ${c.limit} patients`, `সর্বোচ্চ ${n(c.limit)} জন`)}` : ''}{c.room ? `, ${t('room', 'কক্ষ')} ${c.room}` : ''}</p>
                {leave.length ? <div className="c-chips">{leave.map((d) => <button key={d} type="button" className="pick" onClick={() => act({ type: 'chamber.leave', id: c.id, date: d })} aria-label={t(`Remove leave on ${day(d)}`, `${day(d)} ছুটি বাতিল`)}>{day(d)} <X size={15} aria-hidden="true" /></button>)}</div> : null}
                <div className="doc-actions" style={{ marginTop: 12 }}>
                  <button type="button" className="c-btn c-btn--soft" onClick={() => setEditing(c)}><Pencil size={16} aria-hidden="true" /> {t('Hours and fee', 'সময় ও ফি')}</button>
                  <button type="button" className="c-btn c-btn--soft" onClick={() => setLeaving(c)}><CalendarOff size={16} aria-hidden="true" /> {t('Day off', 'ছুটি')}</button>
                  {c.orgId && c.orgId !== own?.id ? <button type="button" className="c-btn c-btn--quiet" onClick={() => setQuitting(c)}><LogOut size={16} aria-hidden="true" /> {t('Leave this place', 'এখান থেকে সরে যান')}</button> : null}
                </div>
              </article>
            );
          })}
        </div>
        <section className="c-card">
          {own ? <Link to="/app/clinic" className="c-link-row"><Building2 size={20} aria-hidden="true" /><span><strong>{own.name}</strong><small>{t('Your clinic: second doctor, assistant doctor, desk and billing', 'আপনার ক্লিনিক: দ্বিতীয় ডাক্তার, সহকারী ডাক্তার, ডেস্ক ও বিলিং')}</small></span></Link>
            : <button type="button" className="c-link-row" onClick={() => setOpening(true)}><Building2 size={20} aria-hidden="true" /><span><strong>{t('Open my own clinic', 'নিজের ক্লিনিক খুলুন')}</strong><small>{t('Add a receptionist and grow from there. Free for one doctor.', 'রিসেপশনিস্ট যোগ করুন, পরে বড় করুন। একজন ডাক্তারের জন্য ফ্রি।')}</small></span></button>}
        </section>
      </div>
      {editing ? <ChamberSheet chamber={editing === 'new' ? undefined : editing} onClose={() => setEditing(undefined)} /> : null}
      {leaving ? (
        <Sheet title={t('Take a day off', 'ছুটি নিন')} onClose={() => setLeaving(undefined)} footer={<button type="submit" form="leave" className="c-btn c-btn--primary c-btn--block">{t('Close that day', 'ওই দিন বন্ধ রাখুন')}</button>}>
          <form id="leave" className="c-form" onSubmit={addLeave}><label className="c-field"><span>{t('Date', 'তারিখ')}</span><input className="form-input" type="date" name="date" min={today} required /></label><p className="c-hint">{t('New bookings stop for that day. Visits already booked stay, so send those patients a note.', 'ওই দিন নতুন বুকিং বন্ধ হবে। আগের বুকিং থেকে যাবে, তাই রোগীদের জানিয়ে দিন।')}</p></form>
        </Sheet>
      ) : null}
      {quitting ? (
        <Sheet title={t(`Leave ${p(chamberName(quitting))}?`, `${p(chamberName(quitting))} ছাড়বেন?`)} onClose={() => setQuitting(undefined)} footer={<div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setQuitting(undefined)}>{t('Stay', 'থাকছি')}</button><button type="button" className="c-btn c-btn--danger" onClick={async () => { if (await act({ type: 'org.leave', orgId: quitting.orgId })) setQuitting(undefined); }}>{t('Leave', 'ছাড়ছি')}</button></div>}>
          <p className="c-body">{t('If patients are booked there, see or move them first. Then your hours close and the hospital is told. Prescriptions you wrote there stay as they are.', 'ওখানে রোগী বুক করা থাকলে আগে দেখুন বা সরান। এরপর সময় বন্ধ হবে এবং হাসপাতাল জানবে। লেখা প্রেসক্রিপশন আগের মতোই থাকবে।')}</p>
        </Sheet>
      ) : null}
      {opening ? (
        <Sheet title={t('Open my own clinic', 'নিজের ক্লিনিক খুলুন')} onClose={() => setOpening(false)} footer={<button type="submit" form="clinic" className="c-btn c-btn--primary c-btn--block">{t('Create the clinic', 'ক্লিনিক তৈরি করুন')}</button>}>
          <form id="clinic" className="c-form" onSubmit={openClinic}>
            <label className="c-field"><span>{t('Clinic name', 'ক্লিনিকের নাম')}</span><input className="form-input" name="name" required maxLength={80} /></label>
            <label className="c-field"><span>{t('BMDC or registration number', 'বিএমডিসি বা নিবন্ধন নম্বর')}</span><input className="form-input" name="regNo" required minLength={4} maxLength={40} /></label>
            <label className="c-field"><span>{t('Area', 'এলাকা')}</span><select className="form-input" name="area">{AREA_IDS.map((a) => <option key={a} value={a}>{p(AREAS[a].name)}</option>)}</select></label>
            <p className="c-hint">{t('A DocConnect admin checks a new clinic before patients can book there.', 'রোগীরা বুক করার আগে ডককানেক্ট অ্যাডমিন নতুন ক্লিনিক যাচাই করেন।')}</p>
          </form>
        </Sheet>
      ) : null}
    </div>
  );
};

export default Chambers;
