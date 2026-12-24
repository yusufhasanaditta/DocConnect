import { useState, type FormEvent } from 'react';
import { FlaskConical, KeyRound, Link2, Phone, Printer, Search, UserPlus } from 'lucide-react';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { useToast } from '../../hooks/useToast';
import type { GivenLogin } from '../../lib/careClient';
import type { FoundPatient } from '../../lib/accounts';
import { errorText } from '../../lib/careErrors';
import { SEX } from '../../lib/clinicText';
import type { PatientFile, Sex } from '../../lib/clinicTypes';
import LoginHandover from '../account/LoginHandover';
import Sheet from '../doctor/Sheet';
import FileSearch from './FileSearch';

/** A number is enough: today's serials come up, or a new patient is opened. */
const PhoneDesk = ({ onFile, onSlip, onTests }: { onFile: (file: PatientFile) => void; onSlip: (visitId: string) => void; onTests: (file: PatientFile) => void }) => {
  const { t, p, n } = useLang();
  const { findPhone, addPatient, ask, view, mode } = useCare();
  const { act, org } = useOps();
  const toast = useToast();
  const [phone, setPhone] = useState('');
  const [found, setFound] = useState<FoundPatient>();
  const [isNew, setIsNew] = useState(false);
  const [byName, setByName] = useState(false);
  const [busy, setBusy] = useState(false);
  const [given, setGiven] = useState<{ login: GivenLogin; file: PatientFile; isReset?: boolean }>();
  const [resetting, setResetting] = useState<PatientFile>();

  const type = async (value: string) => {
    // A number, a DocConnect ID or a card code: whichever the patient has.
    const isId = /^[a-z]/i.test(value.trim());
    const number = isId ? value.toUpperCase().slice(0, 14) : value.replace(/\D/g, '').slice(0, 11);
    setPhone(number);
    setFound(undefined);
    setIsNew(false);
    if (!/^(01[3-9]\d{8}|ID-\w{4}-\w{4}|PT-\w{8})$/.test(number)) return;
    try {
      const f = await findPhone(number);
      setFound(f);
      setIsNew(!isId && !f.files.length && !f.account);
    } catch (x) { toast(p(errorText(x))); }
  };
  const open = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    try {
      const made = await addPatient({ name: f.name, phone, birthYear: f.age ? new Date().getFullYear() - Number(f.age) : 0, sex: f.sex as Sex, blood: '' });
      const file = (await findPhone(phone)).files.find((x) => x.id === made.fileId);
      if (file) { onFile(file); if (made.password) setGiven({ login: made, file }); }
      setPhone(''); setFound(undefined); setIsNew(false);
    } catch (x) { toast(p(errorText(x))); }
    setBusy(false);
  };

  return (
    <div className="c-form">
      <label className="c-field phone-desk"><span>{t('Mobile number, DocConnect ID or card code', 'মোবাইল নম্বর, ডককানেক্ট আইডি বা কার্ড কোড')}</span><span><Phone size={20} aria-hidden="true" /><input className="form-input" type="text" autoCapitalize="characters" spellCheck={false} value={phone} onChange={(e) => type(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="off" /></span></label>
      {found?.visits.map((v) => (
        <div key={v.id} className="serial-hit">
          <b>{n(v.serial)}</b>
          <div><strong>{v.patientName}</strong><small>{p(careDoctor(v.doctorId)?.name ?? ['', ''])}</small></div>
          {v.status === 'booked' ? <button type="button" className="c-btn c-btn--soft" aria-pressed={Boolean(view.visits.find((x) => x.id === v.id)?.arrived)} onClick={() => act({ type: 'desk.arrive', visitId: v.id })}>{view.visits.find((x) => x.id === v.id)?.arrived ? t('Here', 'এসেছেন') : t('Mark here', 'এসেছেন?')}</button> : null}
          <button type="button" className="icon-btn" aria-label={t(`Print token ${v.serial}`, `টোকেন ${n(v.serial)} প্রিন্ট`)} onClick={() => onSlip(v.id)}><Printer size={19} /></button>
        </div>
      ))}
      {found && !found.visits.length && found.files.length ? <p className="c-sub">{t('No serial today. Give one below.', 'আজ সিরিয়াল নেই। নিচে দিন।')}</p> : null}
      {found && !found.files.length && !found.account && /^[IP]/.test(phone) ? <p className="c-sub">{t('No patient with this code.', 'এই কোডে কোনো রোগী নেই।')}</p> : null}
      {found?.account ? (
        <div className="c-card c-form">
          <p className="c-body"><Link2 size={17} aria-hidden="true" /> {t('This person already has an account', 'এঁর অ্যাকাউন্ট আগে থেকেই আছে')}: <strong>{found.account.name}</strong>, {found.account.uid}</p>
          {found.asked ? <p className="c-sub">{t('Asked. They have to accept in their app under Family.', 'অনুরোধ গেছে। অ্যাপের পরিবার অংশে রাজি হতে হবে।')}</p> : <button type="button" className="c-btn c-btn--primary" disabled={busy} onClick={async () => { setBusy(true); const before = new Set(found.files.map((f) => f.id)); if (await act({ type: 'link.ask', uid: found.account!.uid })) { const next = await findPhone(phone); setFound(next); setIsNew(false); const file = next.files.find((f) => !before.has(f.id)); if (file) onFile(file); } setBusy(false); }}>{t('Ask to link, and open a card', 'যুক্ত করার অনুরোধ পাঠিয়ে কার্ড খুলুন')}</button>}
          <button type="button" className="c-btn c-btn--quiet" onClick={() => setIsNew(true)}>{t('It is someone else', 'ইনি অন্য কেউ')}</button>
        </div>
      ) : null}
      {found?.files.length ? (
        <div className="found">{found.files.map((f) => (
          <div key={f.id} className="found-row"><button type="button" onClick={() => onFile(f)}><span><strong>{f.name}</strong><small>{f.code}{f.birthYear ? `, ${n(new Date().getFullYear() - f.birthYear)} ${t('years', 'বছর')}` : ''}</small></span><small>{t('Give a serial', 'সিরিয়াল দিন')}</small></button>
            {org.modules.includes('lab') ? <button type="button" className="icon-btn" aria-label={t(`Order tests for ${f.name}`, `${f.name}-এর পরীক্ষা দিন`)} onClick={() => onTests(f)}><FlaskConical size={19} /></button> : null}
            {found.hasAccount && !found.account && mode === 'server' ? <button type="button" className="icon-btn" aria-label={t(`New password for ${f.name}`, `${f.name}-এর নতুন পাসওয়ার্ড`)} onClick={() => setResetting(f)}><KeyRound size={19} /></button> : null}</div>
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
          <p className="c-hint">{found?.hasAccount ? t('This number already has an account. The patient joins the card to it with the code on the token.', 'এই নম্বরে অ্যাকাউন্ট আছে। রোগী টোকেনের কোড দিয়ে কার্ড যুক্ত করবেন।') : t('The sign-in name and first password go by SMS, and you can print them.', 'সাইন ইন নাম ও প্রথম পাসওয়ার্ড এসএমএসে যাবে, প্রিন্টও করতে পারবেন।')}</p>
        </form>
      ) : null}
      {byName ? <FileSearch onPick={(f) => { if (f) onFile(f); }} canAdd={false} /> : <button type="button" className="c-btn c-btn--quiet" onClick={() => setByName(true)}><Search size={17} aria-hidden="true" /> {t('Search by name or card instead', 'নাম বা কার্ড দিয়ে খুঁজুন')}</button>}
      {given ? <Sheet title={given.isReset ? t('New password', 'নতুন পাসওয়ার্ড') : t('Account ready', 'অ্যাকাউন্ট তৈরি')} onClose={() => setGiven(undefined)}><LoginHandover login={given.login} place={org.name} name={given.file.name} /></Sheet> : null}
      {resetting ? (
        <Sheet title={t(`New password for ${resetting.name}`, `${resetting.name}-এর নতুন পাসওয়ার্ড`)} onClose={() => setResetting(undefined)} footer={<button type="submit" form="reset" className="c-btn c-btn--primary c-btn--block">{t('Make a temporary password', 'অস্থায়ী পাসওয়ার্ড দিন')}</button>}>
          <form id="reset" className="c-form" onSubmit={async (e) => {
            e.preventDefault();
            const check = new FormData(e.currentTarget).get('check');
            try { setGiven({ login: await ask<GivenLogin>('patient/reset', { fileId: resetting.id, check }), file: resetting, isReset: true }); setResetting(undefined); } catch (x) { toast(p(errorText(x))); }
          }}>
            <p className="c-body">{t('Only for a patient standing in front of you. Their old password stops working and this is written in the activity log.', 'শুধু সামনে থাকা রোগীর জন্য। আগের পাসওয়ার্ড বন্ধ হবে, আর কাজের লগে লেখা থাকবে।')}</p>
            <label className="c-field"><span>{t('How did you check who they are?', 'কীভাবে যাচাই করলেন?')}</span><input className="form-input" name="check" required minLength={3} maxLength={80} placeholder={t('National ID card', 'জাতীয় পরিচয়পত্র')} /></label>
          </form>
        </Sheet>
      ) : null}
    </div>
  );
};

export default PhoneDesk;
