import type { FormEvent } from 'react';
import { BLOOD_GROUPS } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { SEX } from '../../lib/clinicText';
import type { PatientFile, Sex } from '../../lib/clinicTypes';

/** Five fields, because someone is standing in line. */
const FileForm = ({ phone, onSaved }: { phone: string; onSaved: (file: PatientFile) => void }) => {
  const { t, p } = useLang();
  const { act } = useOps();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const next = await act({ type: 'file.save', file: { name: f.name, phone: f.phone, birthYear: new Date().getFullYear() - Number(f.age), sex: f.sex as Sex, blood: f.blood } });
    const saved = next?.files.filter((x) => x.phone === f.phone && x.name === f.name.trim()).sort((a, b) => b.at - a.at)[0];
    if (saved) onSaved(saved);
  };
  return (
    <form className="c-form" onSubmit={submit}>
      <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={60} autoComplete="off" /></label>
      <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" defaultValue={phone} placeholder="01XXXXXXXXX" autoComplete="off" /></label>
      <div className="time-grid">
        <label className="c-field"><span>{t('Age', 'বয়স')}</span><input className="form-input" name="age" type="number" inputMode="numeric" min={0} max={119} required /></label>
        <label className="c-field"><span>{t('Sex', 'লিঙ্গ')}</span><select className="form-input" name="sex">{(Object.keys(SEX) as Sex[]).map((s) => <option key={s} value={s}>{p(SEX[s])}</option>)}</select></label>
        <label className="c-field"><span>{t('Blood', 'রক্ত')}</span><select className="form-input" name="blood"><option value="">?</option>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</select></label>
      </div>
      <button type="submit" className="c-btn c-btn--primary">{t('Register', 'নিবন্ধন করুন')}</button>
    </form>
  );
};

export default FileForm;
