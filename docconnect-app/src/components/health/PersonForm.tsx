import { useState, type FormEvent } from 'react';
import { ALLERGIES } from '../../data/drugs';
import { BLOOD_GROUPS } from '../../data/plans';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { RELATION, SEX } from '../../lib/clinicText';
import type { Person, Relation, Sex } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';

const PersonForm = ({ person, relation, onClose }: { person?: Person; relation: Relation; onClose: () => void }) => {
  const { t, p } = useLang();
  const { view, act } = useCare();
  const [busy, setBusy] = useState(false);
  const isSelf = relation === 'self';
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (key: string) => String(f.get(key) ?? '');
    setBusy(true);
    const done = await act({ type: 'person.save', person: {
      id: person?.id, relation: isSelf ? 'self' : (text('relation') as Relation), name: text('name'), birthYear: Number(text('birthYear')), sex: text('sex') as Sex, blood: text('blood'),
      allergies: f.getAll('allergies').map(String), conditions: text('conditions'), contactName: text('contactName'), contactPhone: text('contactPhone'), share: f.has('share'),
      phone: text('phone'), onSos: f.has('onSos'), onSurgery: f.has('onSurgery'),
    } });
    setBusy(false);
    if (done) onClose();
  };
  return (
    <Sheet title={isSelf ? t('My details', 'আমার তথ্য') : person ? person.name : t('Add someone', 'কাউকে যুক্ত করুন')} onClose={onClose} footer={<button type="submit" form="person" className="c-btn c-btn--primary c-btn--block" disabled={busy}>{t('Save', 'রাখুন')}</button>}>
      <form id="person" className="c-form" onSubmit={submit}>
        <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required maxLength={60} defaultValue={person?.name ?? (isSelf && !view.me.id.startsWith('guest-') ? view.me.name : '')} /></label>
        {isSelf ? null : <label className="c-field"><span>{t('Who is this?', 'সম্পর্ক')}</span><select className="form-input" name="relation" defaultValue={person?.relation ?? relation}>{(Object.keys(RELATION) as Relation[]).filter((r) => r !== 'self').map((r) => <option key={r} value={r}>{p(RELATION[r])}</option>)}</select></label>}
        <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required={!isSelf} pattern="01[3-9][0-9]{8}" defaultValue={person?.phone} placeholder="01XXXXXXXXX" /></label>
        {isSelf ? null : (
          <fieldset>
            <legend>{t('Tell them when I need help', 'আমার বিপদে জানাবেন')}</legend>
            <label className="c-switch"><span>{t('In an emergency', 'জরুরি অবস্থায়')}</span><input type="checkbox" name="onSos" defaultChecked={person?.onSos ?? true} /></label>
            <label className="c-switch"><span>{t('Before a major operation', 'বড় অপারেশনের আগে')}</span><input type="checkbox" name="onSurgery" defaultChecked={person?.onSurgery ?? false} /></label>
          </fieldset>
        )}
        <div className="time-grid person-grid">
          <label className="c-field"><span>{t('Birth year', 'জন্ম সাল')}</span><input className="form-input" name="birthYear" type="number" inputMode="numeric" min={1906} max={new Date().getFullYear()} required defaultValue={person?.birthYear} /></label>
          <label className="c-field"><span>{t('Sex', 'লিঙ্গ')}</span><select className="form-input" name="sex" defaultValue={person?.sex ?? 'female'}>{(Object.keys(SEX) as Sex[]).map((s) => <option key={s} value={s}>{p(SEX[s])}</option>)}</select></label>
          <label className="c-field"><span>{t('Blood group', 'রক্তের গ্রুপ')}</span><select className="form-input" name="blood" defaultValue={person?.blood ?? ''}><option value="">{t('Not known', 'জানা নেই')}</option>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</select></label>
        </div>
        <fieldset>
          <legend>{t('Allergic to', 'অ্যালার্জি')}</legend>
          <div className="pick-grid">{Object.entries(ALLERGIES).map(([id, a]) => <label key={id} className="pick"><input type="checkbox" name="allergies" value={id} defaultChecked={person?.allergies.includes(id)} className="sr-only" />{p(a.name)}</label>)}</div>
        </fieldset>
        <label className="c-field"><span>{t('Long-term illness', 'দীর্ঘমেয়াদি রোগ')}</span><input className="form-input" name="conditions" maxLength={300} defaultValue={person?.conditions} placeholder={t('Diabetes, asthma', 'ডায়াবেটিস, হাঁপানি')} /></label>
        <div className="two-col">
          <label className="c-field"><span>{t('Emergency contact', 'জরুরি যোগাযোগ')}</span><input className="form-input" name="contactName" maxLength={60} defaultValue={person?.contactName} /></label>
          <label className="c-field"><span>{t('Their mobile', 'তাঁর মোবাইল')}</span><input className="form-input" name="contactPhone" type="tel" inputMode="numeric" pattern="01[3-9][0-9]{8}" defaultValue={person?.contactPhone} placeholder="01XXXXXXXXX" /></label>
        </div>
        <label className="c-switch"><span>{t('Let my doctor see this during a visit', 'ভিজিটের সময় ডাক্তার এটি দেখতে পারবেন')}</span><input type="checkbox" name="share" defaultChecked={person?.share ?? true} /></label>
        <p className="c-hint">{t('Shares allergies, illness and earlier prescriptions with a doctor you have booked, until that visit is over. It helps them avoid a dangerous medicine.', 'যাঁকে বুক করেছেন সেই ডাক্তার ভিজিট শেষ হওয়া পর্যন্ত অ্যালার্জি, রোগ ও আগের প্রেসক্রিপশন দেখবেন। এতে ক্ষতিকর ওষুধ এড়ানো যায়।')}</p>
      </form>
    </Sheet>
  );
};

export default PersonForm;
