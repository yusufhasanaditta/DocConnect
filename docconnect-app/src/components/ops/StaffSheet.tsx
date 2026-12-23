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
  const { act, addStaff } = useCare();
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
      const first = await addStaff({ name: String(f.get('name')), job: f.get('job') as Job, phone: String(f.get('phone')) });
      if (first) setPassword(first); else onClose();
    } catch (x) { toast(p(errorText(x))); }
  };
  if (password) {
    return (
      <Sheet title={t('First password', 'প্রথম পাসওয়ার্ড')} onClose={onClose} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={onClose}>{t('I have given it to them', 'তাঁকে দিয়ে দিয়েছি')}</button>}>
        <p className="ref-code">{password}</p>
        <p className="c-body">{t('Shown only this once. They sign in at Staff sign in with their mobile number.', 'শুধু একবারই দেখানো হচ্ছে। মোবাইল নম্বর দিয়ে স্টাফ সাইন ইন থেকে ঢুকবেন।')}</p>
      </Sheet>
    );
  }
  return (
    <Sheet title={staff?.name ?? t('Add a person', 'কর্মী যোগ')} onClose={onClose} footer={<button type="submit" form="staff" className="c-btn c-btn--primary c-btn--block">{t('Save', 'রাখুন')}</button>}>
      <form id="staff" className="c-form" onSubmit={submit}>
        {staff ? (
          <>
            <fieldset><legend>{t('May open', 'যা খুলতে পারবেন')}</legend><div className="pick-grid">{AREA_IDS_ALL.map((a) => <label key={a} className="pick"><input type="checkbox" name="areas" value={a} defaultChecked={staff.areas.includes(a)} className="sr-only" />{p(AREA_NAMES[a])}</label>)}</div></fieldset>
            <label className="c-switch"><span>{t('Can sign in', 'সাইন ইন করতে পারবেন')}</span><input type="checkbox" name="active" defaultChecked={staff.active} /></label>
          </>
        ) : (
          <>
            <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={60} /></label>
            <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" /></label>
            <label className="c-field"><span>{t('Job', 'পদ')}</span><select className="form-input" name="job" defaultValue="reception">{JOB_IDS.map((j) => <option key={j} value={j}>{p(JOBS[j].name)}</option>)}</select></label>
          </>
        )}
      </form>
    </Sheet>
  );
};

export default StaffSheet;
