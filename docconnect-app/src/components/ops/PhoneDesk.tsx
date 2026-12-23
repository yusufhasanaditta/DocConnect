import { useState, type FormEvent } from 'react';
import { FlaskConical, Phone, Printer, Search, UserPlus } from 'lucide-react';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useToast } from '../../hooks/useToast';
import type { FoundPatient } from '../../lib/accounts';
import { errorText } from '../../lib/careErrors';
import { SEX } from '../../lib/clinicText';
import type { PatientFile, Sex } from '../../lib/clinicTypes';
import FileSearch from './FileSearch';

export interface NewLogin { phone: string; password: string }

/** A number is enough: today's serials come up, or a new patient is opened. */
const PhoneDesk = ({ onFile, onSlip, onTests }: { onFile: (file: PatientFile, login?: NewLogin) => void; onSlip: (visitId: string) => void; onTests: (file: PatientFile) => void }) => {
  const { t, p, n } = useLang();
  const { findPhone, addPatient, view } = useCare();
  const { act, org } = useOps();
  const toast = useToast();
  const [phone, setPhone] = useState('');
  const [found, setFound] = useState<FoundPatient>();
  const [isNew, setIsNew] = useState(false);
  const [byName, setByName] = useState(false);
  const [busy, setBusy] = useState(false);

  const type = async (value: string) => {
    const number = value.replace(/\D/g, '').slice(0, 11);
    setPhone(number);
    setFound(undefined);
    setIsNew(false);
    if (!/^01[3-9]\d{8}$/.test(number)) return;
    try {
      const f = await findPhone(number);
      setFound(f);
      setIsNew(!f.files.length);
    } catch (x) { toast(p(errorText(x))); }
  };
  const open = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    try {
      const made = await addPatient({ name: f.name, phone, birthYear: f.age ? new Date().getFullYear() - Number(f.age) : 0, sex: f.sex as Sex, blood: '' });
      const file = (await findPhone(phone)).files.find((x) => x.id === made.fileId);
      if (file) onFile(file, made.password ? { phone, password: made.password } : undefined);
      setPhone(''); setFound(undefined); setIsNew(false);
    } catch (x) { toast(p(errorText(x))); }
    setBusy(false);
  };

  return (
    <div className="c-form">
      <label className="c-field phone-desk"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><span><Phone size={20} aria-hidden="true" /><input className="form-input" type="tel" inputMode="numeric" value={phone} onChange={(e) => type(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="off" /></span></label>
      {found?.visits.map((v) => (
        <div key={v.id} className="serial-hit">
          <b>{n(v.serial)}</b>
          <div><strong>{v.patientName}</strong><small>{p(careDoctor(v.doctorId)?.name ?? ['', ''])}</small></div>
          {v.status === 'booked' ? <button type="button" className="c-btn c-btn--soft" aria-pressed={Boolean(view.visits.find((x) => x.id === v.id)?.arrived)} onClick={() => act({ type: 'desk.arrive', visitId: v.id })}>{view.visits.find((x) => x.id === v.id)?.arrived ? t('Here', 'এসেছেন') : t('Mark here', 'এসেছেন?')}</button> : null}
          <button type="button" className="icon-btn" aria-label={t(`Print token ${v.serial}`, `টোকেন ${n(v.serial)} প্রিন্ট`)} onClick={() => onSlip(v.id)}><Printer size={19} /></button>
        </div>
      ))}
      {found && !found.visits.length && found.files.length ? <p className="c-sub">{t('No serial today. Give one below.', 'আজ সিরিয়াল নেই। নিচে দিন।')}</p> : null}
      {found?.files.length ? (
        <div className="found">{found.files.map((f) => (
          <div key={f.id} className="found-row"><button type="button" onClick={() => onFile(f)}><span><strong>{f.name}</strong><small>{f.code}{f.birthYear ? `, ${n(new Date().getFullYear() - f.birthYear)} ${t('years', 'বছর')}` : ''}</small></span><small>{t('Give a serial', 'সিরিয়াল দিন')}</small></button>
            {org.modules.includes('lab') ? <button type="button" className="icon-btn" aria-label={t(`Order tests for ${f.name}`, `${f.name}-এর পরীক্ষা দিন`)} onClick={() => onTests(f)}><FlaskConical size={19} /></button> : null}</div>
        ))}</div>
      ) : null}
      {found?.files.length && !isNew ? <button type="button" className="c-btn c-btn--quiet" onClick={() => setIsNew(true)}><UserPlus size={17} aria-hidden="true" /> {t('Someone else on this number', 'এই নম্বরে অন্য কেউ')}</button> : null}
      {isNew ? (
        <form className="c-form new-patient" onSubmit={open}>
          <h3 className="c-h2">{t('New patient', 'নতুন রোগী')}</h3>
          <label className="c-field"><span>{t('Name', 'নাম')}</span><input className="form-input" name="name" required minLength={2} maxLength={60} autoComplete="off" /></label>
          <div className="two-col">
            <label className="c-field"><span>{t('Sex', 'লিঙ্গ')}</span><select className="form-input" name="sex">{(Object.keys(SEX) as Sex[]).map((s) => <option key={s} value={s}>{p(SEX[s])}</option>)}</select></label>
            <label className="c-field"><span>{t('Age, if known', 'বয়স, জানা থাকলে')}</span><input className="form-input" name="age" type="number" inputMode="numeric" min={0} max={119} /></label>
          </div>
          <button type="submit" className="c-btn c-btn--primary" disabled={busy}>{found?.hasAccount ? t('Add the card', 'কার্ড যোগ করুন') : t('Open a patient account', 'রোগীর অ্যাকাউন্ট খুলুন')}</button>
          <p className="c-hint">{found?.hasAccount ? t('This number already has an account. The patient joins the card to it with the code on the token.', 'এই নম্বরে অ্যাকাউন্ট আছে। রোগী টোকেনের কোড দিয়ে কার্ড যুক্ত করবেন।') : t('The first password prints on the token.', 'প্রথম পাসওয়ার্ড টোকেনে ছাপা হবে।')}</p>
        </form>
      ) : null}
      {byName ? <FileSearch onPick={(f) => { if (f) onFile(f); }} canAdd={false} /> : <button type="button" className="c-btn c-btn--quiet" onClick={() => setByName(true)}><Search size={17} aria-hidden="true" /> {t('Search by name or card instead', 'নাম বা কার্ড দিয়ে খুঁজুন')}</button>}
    </div>
  );
};

export default PhoneDesk;
