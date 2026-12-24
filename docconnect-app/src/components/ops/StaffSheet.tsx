import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { AREA_NAMES, JOBS } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useToast } from '../../hooks/useToast';
import type { GivenLogin } from '../../lib/careClient';
import { errorText } from '../../lib/careErrors';
import type { Area, Job, Limits, Staff, Verb } from '../../lib/clinicTypes';
import LoginHandover from '../account/LoginHandover';
import Sheet from '../doctor/Sheet';
import { jobsFor } from './opsNav';

const VERBS: Verb[] = ['create', 'edit', 'delete'];

/** What one person may open, and what they may do inside it. */
const Access = ({ staff, onClose, onReset }: { staff: Staff; onClose: () => void; onReset: () => void }) => {
  const { t, p } = useLang();
  const { act, mode } = useCare();
  const { org, post } = useOps();
  const [job, setJob] = useState(staff.job);
  const [areas, setAreas] = useState<Area[]>(staff.areas);
  const [limits, setLimits] = useState<Limits>(staff.limits ?? {});
  const [active, setActive] = useState(staff.active);
  const verbs: Record<Verb, string> = { create: t('Add', 'যোগ'), edit: t('Change', 'বদল'), delete: t('Delete', 'মুছে ফেলা') };
  // Parts this place has not bought are not mentioned at all.
  const bought = (a: Area) => (a === 'lab' || a === 'sign' ? org.modules.includes('lab') : a === 'pharmacy' ? org.modules.includes('pharmacy') : a === 'ambulance' ? org.modules.includes('ambulance') : true);
  const list = JOBS.admin.areas.filter((a) => bought(a) && (post.areas.includes(a) || staff.areas.includes(a)));
  const flip = (a: Area, v: Verb) => { const now = limits[a] ?? VERBS; setLimits({ ...limits, [a]: now.includes(v) ? now.filter((x) => x !== v) : [...now, v] }); };
  const save = async () => { if (await act({ type: 'staff.set', id: staff.id, areas, active, limits, job })) onClose(); };
  return (
    <Sheet title={staff.name} onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={save}>{t('Save', 'রাখুন')}</button>}>
      <div className="c-form">
        <p className="c-sub">{staff.username}</p>
        <label className="c-field"><span>{t('Job', 'পদ')}</span><select className="form-input" value={job} onChange={(e) => setJob(e.target.value as Job)}>{[...new Set([...jobsFor(org, post.main), staff.job])].map((j) => <option key={j} value={j}>{p(JOBS[j].name)}</option>)}</select></label>
        <fieldset><legend>{t('May open, and do inside', 'যা খুলবেন ও ভেতরে যা করবেন')}</legend>
          {list.map((a) => (
            <div key={a} className="limit-row">
              <label className="c-switch"><span>{p(AREA_NAMES[a])}</span><input type="checkbox" checked={areas.includes(a)} onChange={() => setAreas(areas.includes(a) ? areas.filter((x) => x !== a) : [...areas, a])} /></label>
              {areas.includes(a) ? <div role="group" aria-label={p(AREA_NAMES[a])}>{VERBS.map((v) => <button key={v} type="button" className={`c-pill${(limits[a] ?? VERBS).includes(v) ? ' is-on' : ''}`} aria-pressed={(limits[a] ?? VERBS).includes(v)} onClick={() => flip(a, v)}>{verbs[v]}</button>)}</div> : null}
            </div>
          ))}
        </fieldset>
        <label className="c-switch"><span>{t('Can sign in', 'সাইন ইন করতে পারবেন')}</span><input type="checkbox" checked={active} onChange={() => setActive(!active)} /></label>
        {mode === 'server' ? <button type="button" className="c-btn c-btn--quiet" onClick={onReset}><KeyRound size={17} aria-hidden="true" /> {t('Make a new password for them', 'নতুন পাসওয়ার্ড দিন')}</button> : null}
      </div>
    </Sheet>
  );
};

/** New people get a job and a first password; after that, permissions. */
const StaffSheet = ({ staff, onClose }: { staff?: Staff; onClose: () => void }) => {
  const { t, p } = useLang();
  const { addStaff, ask } = useCare();
  const { org, post } = useOps();
  const toast = useToast();
  const [given, setGiven] = useState<{ login: GivenLogin; name: string }>();
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    try {
      const login = await addStaff({ name: f.name, job: f.job as Job, username: f.username.toLowerCase(), phone: f.phone || undefined });
      if (login.password) setGiven({ login, name: f.name }); else onClose();
    } catch (x) { toast(p(errorText(x))); }
    setBusy(false);
  };
  const reset = async () => { try { setGiven({ login: await ask<GivenLogin>('staff/reset', { id: staff!.id, check: 'by the admin' }), name: staff!.name }); } catch (x) { toast(p(errorText(x))); } };
  if (given) return <Sheet title={t('First password', 'প্রথম পাসওয়ার্ড')} onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={onClose}>{t('I have given it to them', 'তাঁকে দিয়ে দিয়েছি')}</button>}><LoginHandover login={given.login} place={org.name} name={given.name} /></Sheet>;
  if (staff) return <Access staff={staff} onClose={onClose} onReset={reset} />;
  return (
    <Sheet title={t('Add a person', 'কর্মী যোগ')} onClose={onClose} footer={<button type="submit" form="staff" className="c-btn c-btn--primary c-btn--block" disabled={busy}>{t('Save', 'রাখুন')}</button>}>
      <form id="staff" className="c-form" onSubmit={submit}>
        <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={60} /></label>
        <label className="c-field"><span>{t('Mobile number, for the message', 'মোবাইল নম্বর, এসএমএসের জন্য')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" title={t('11 digits, starting with 01', '০১ দিয়ে শুরু ১১ সংখ্যা')} /></label>
        <label className="c-field"><span>{t('Sign-in name', 'সাইন ইন নাম')}</span><span className="name-at"><input className="form-input" name="username" required minLength={2} maxLength={30} pattern="[a-zA-Z0-9._\-]+" autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="aditya" /><b>@{org.domain}</b></span></label>
        <label className="c-field"><span>{t('Job', 'পদ')}</span><select className="form-input" name="job" defaultValue="reception">{jobsFor(org, post.main).map((j) => <option key={j} value={j}>{p(JOBS[j].name)}</option>)}</select></label>
        <p className="c-hint">{t('We make the first password. They choose their own when they sign in.', 'প্রথম পাসওয়ার্ড আমরা বানাই। ঢুকে নিজের পাসওয়ার্ড দেবেন।')}</p>
      </form>
    </Sheet>
  );
};

export default StaffSheet;
