import { useState, type FormEvent } from 'react';
import { AREA_IDS_ALL, AREA_NAMES, JOBS, JOB_IDS } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { errorText } from '../../lib/careErrors';
import type { Area, Job, Staff } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';

/** New people get a job and a first password; after that, permissions. */
const StaffSheet = ({ staff, onClose }: { staff?: Staff; onClose: () => void }) => {
  const { t, p } = useLang();
  const { view, act, addStaff } = useCare();
  const domain = view.orgs.find((o) => o.id === view.post?.orgId)?.domain ?? '';
  const toast = useToast();
  const [password, setPassword] = useState<string>();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (staff) {
      if (await act({ type: 'staff.set', id: staff.id, areas: f.getAll('areas') as Area[], active: f.has('active') })) onClose();
      return;
    }
    try {
      const first = await addStaff({ name: String(f.get('name')), job: f.get('job') as Job, username: String(f.get('username')).toLowerCase(), password: String(f.get('password')) || undefined });
      if (first) setPassword(first); else onClose();
    } catch (x) { toast(p(errorText(x))); }
  };
  if (password) {
    return (
      <Sheet title={t('First password', 'প্রথম পাসওয়ার্ড')} onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={onClose}>{t('I have given it to them', 'তাঁকে দিয়ে দিয়েছি')}</button>}>
        <p className="ref-code">{password}</p>
        <p className="c-body">{t(`Shown only this once. They sign in at Staff sign in with their name, which ends in @${domain}.`, `শুধু একবারই দেখানো হচ্ছে। @${domain} দিয়ে শেষ হওয়া নাম দিয়ে স্টাফ সাইন ইন থেকে ঢুকবেন।`)}</p>
      </Sheet>
    );
  }
  return (
    <Sheet title={staff?.name ?? t('Add a person', 'কর্মী যোগ')} onClose={onClose} footer={<button type="submit" form="staff" className="c-btn c-btn--primary c-btn--block">{t('Save', 'রাখুন')}</button>}>
      <form id="staff" className="c-form" onSubmit={submit}>
        {staff ? (
          <>
            <p className="c-sub">{staff.username}</p>
            <fieldset><legend>{t('May open', 'যা খুলতে পারবেন')}</legend><div className="pick-grid">{AREA_IDS_ALL.map((a) => <label key={a} className="pick"><input type="checkbox" name="areas" value={a} defaultChecked={staff.areas.includes(a)} className="sr-only" />{p(AREA_NAMES[a])}</label>)}</div></fieldset>
            <label className="c-switch"><span>{t('Can sign in', 'সাইন ইন করতে পারবেন')}</span><input type="checkbox" name="active" defaultChecked={staff.active} /></label>
          </>
        ) : (
          <>
            <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={60} /></label>
            <label className="c-field"><span>{t('Sign-in name', 'সাইন ইন নাম')}</span><span className="name-at"><input className="form-input" name="username" required minLength={2} maxLength={30} pattern="[a-zA-Z0-9._\\-]+" autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="aditya" /><b>@{domain}</b></span></label>
            <label className="c-field"><span>{t('Job', 'পদ')}</span><select className="form-input" name="job" defaultValue="reception">{JOB_IDS.map((j) => <option key={j} value={j}>{p(JOBS[j].name)}</option>)}</select></label>
            <label className="c-field"><span>{t('First password', 'প্রথম পাসওয়ার্ড')}</span><input className="form-input" name="password" type="password" minLength={8} maxLength={72} autoComplete="new-password" /><small>{t('Leave empty and we make one for you.', 'খালি রাখলে আমরা একটি বানিয়ে দেব।')}</small></label>
          </>
        )}
      </form>
    </Sheet>
  );
};

export default StaffSheet;
