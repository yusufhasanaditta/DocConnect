import { useState } from 'react';
import { Copy, Search, TriangleAlert, UserRound } from 'lucide-react';
import { CARE_DOCTORS, SPECIALTIES, careDoctor, type CareDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useNetwork } from '../../hooks/useNetwork';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { findIdentifiers } from '../../lib/anonymize';
import { URGENCY } from '../../lib/careStatus';
import type { Referral, Urgency, Visit } from '../../lib/careTypes';
import { personKey } from '../../lib/person';
import Sheet from '../doctor/Sheet';
import { DoctorChip } from './CareBits';

type Opened = NonNullable<Referral['open']>[number];

/** Pick who by typing a name: people you know first, then everyone else. With
 *  a patient chosen their details travel with it; without one the note must
 *  not say who it is about, and a code links the two. */
const NewReferral = ({ visitId = '', onClose }: { visitId?: string; onClose: (sentId?: string) => void }) => {
  const { view, act } = useCare();
  const { t, p, day } = useLang();
  const net = useNetwork();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [toId, setToId] = useState('');
  const [aboutId, setAboutId] = useState(visitId);
  const [open, setOpen] = useState<Opened[]>(['medicines', 'reports']);
  const [urgency, setUrgency] = useState<Urgency>('ROUTINE');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  // The newest visit of each person this doctor has seen.
  const people = new Map<string, Visit>();
  for (const v of [...view.visits].sort((a, b) => b.date.localeCompare(a.date))) if (v.doctorId === view.me.id && v.status !== 'cancelled' && !people.has(personKey(v))) people.set(personKey(v), v);
  const about = view.visits.find((v) => v.id === aboutId && v.doctorId === view.me.id);
  const found = about ? [] : findIdentifiers(note);
  const to = careDoctor(toId);
  const q = query.trim().toLowerCase();
  const hits = CARE_DOCTORS.filter((d) => d.id !== view.me.id && (!q || `${d.name.join(' ')} ${SPECIALTIES[d.specialty].join(' ')} ${d.title.join(' ')}`.toLowerCase().includes(q)));
  const groups: [string, CareDoctor[]][] = [
    [t('Connected', 'সংযুক্ত'), hits.filter((d) => net.isConnected(d.id))],
    [t('Following', 'অনুসরণ করছেন'), hits.filter((d) => net.isFollowing(d.id) && !net.isConnected(d.id))],
    [t('Outside your network', 'আপনার নেটওয়ার্কের বাইরে'), hits.filter((d) => !net.isFollowing(d.id) && !net.isConnected(d.id)).slice(0, q ? 20 : 6)],
  ];

  const send = async () => {
    const next = await act({ type: 'referral.send', toId, urgency, note, ...(about ? { visitId: about.id, open } : {}) });
    const sent = next?.referrals.find((r) => r.fromId === next.me.id);
    if (!sent) return;
    if (about) { toast(t('Referral sent', 'রেফারেল পাঠানো হয়েছে')); onClose(sent.id); } else setCode(sent.code);
  };
  const copy = () => navigator.clipboard.writeText(code).then(() => toast(t('Code copied', 'কোড কপি হয়েছে')), () => toast(t('Could not copy. Write the code down', 'কপি হয়নি। কোডটি লিখে রাখুন')));

  if (code) {
    return (
      <Sheet title={t('Referral sent', 'রেফারেল পাঠানো হয়েছে')} onClose={() => onClose()} footer={<button type="button" className="c-btn c-btn--primary c-btn--block" onClick={() => onClose()}>{t('Done', 'হয়েছে')}</button>}>
        <div className="ref-sent">
          <p className="c-body">{t(`Give this code to your patient. They enter it in the patient app and book ${to ? p(to.name) : 'the doctor'} with your referral attached.`, `কোডটি রোগীকে দিন। রোগী অ্যাপে কোড লিখে ${to ? p(to.name) : 'ডাক্তার'}-এর ভিজিট বুক করলে রেফারেল যুক্ত থাকবে।`)}</p>
          <button type="button" className="ref-code" onClick={copy}>{code}<Copy size={18} aria-label={t('Copy code', 'কোড কপি')} /></button>
        </div>
      </Sheet>
    );
  }
  return (
    <Sheet title={t('Refer a patient', 'রোগী রেফার করুন')} onClose={() => onClose()} footer={to ? <button type="button" className="c-btn c-btn--primary c-btn--block" disabled={note.trim().length < 10 || found.length > 0} onClick={send}>{t(`Send to ${p(to.name)}`, `${p(to.name)}-কে পাঠান`)}</button> : undefined}>
      {to ? (
        <div className="c-form">
          <div className="c-card c-head"><span><strong>{p(to.name)}</strong><br /><small className="c-sub">{p(to.title)}</small></span><button type="button" className="c-btn c-btn--soft" onClick={() => setToId('')}>{t('Change', 'বদলান')}</button></div>
          <label className="c-field">
            <span>{t('Which patient', 'কোন রোগী')}</span>
            <select className="form-input" value={about?.id ?? ''} onChange={(e) => setAboutId(e.target.value)}>
              <option value="">{t('Do not name them, give a code', 'নাম না দিয়ে কোড দিন')}</option>
              {about && ![...people.values()].includes(about) ? <option value={about.id}>{about.patientName}, {day(about.date)}</option> : null}
              {[...people.values()].map((v) => <option key={v.id} value={v.id}>{v.patientName}, {day(v.date)}</option>)}
            </select>
          </label>
          {about ? (
            <fieldset className="c-form">
              <legend className="c-sub"><UserRound size={15} aria-hidden="true" /> {t('Age, blood group, allergies and phone go along. Also open:', 'বয়স, রক্তের গ্রুপ, অ্যালার্জি ও ফোন সাথে যাবে। আরও দেখাবেন:')}</legend>
              {([['medicines', t('Medicines and prescriptions', 'ওষুধ ও প্রেসক্রিপশন')], ['reports', t('Lab and imaging reports', 'ল্যাব ও ইমেজিং রিপোর্ট')]] as [Opened, string][]).map(([id, label]) => <label key={id} className="c-switch"><span>{label}</span><input type="checkbox" checked={open.includes(id)} onChange={(e) => setOpen(e.target.checked ? [...open, id] : open.filter((x) => x !== id))} /></label>)}
            </fieldset>
          ) : null}
          <div className="seg" role="group" aria-label={t('Urgency', 'কতটা জরুরি')}>
            {(Object.keys(URGENCY) as Urgency[]).map((id) => <button key={id} type="button" aria-pressed={urgency === id} onClick={() => setUrgency(id)}>{p(URGENCY[id].label)}</button>)}
          </div>
          <label className="c-field">
            <span>{t('Why you are referring', 'কেন রেফার করছেন')}</span>
            <textarea className="form-input" rows={5} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('Findings so far, and what you would like them to do', 'এ পর্যন্ত যা পেয়েছেন, এবং কী করতে বলছেন')} />
          </label>
          {found.length ? <p className="field-error" role="alert"><TriangleAlert size={14} aria-hidden="true" /> {t(`Remove ${found.join(' and ')}, or choose the patient above.`, `${found.join(', ')} মুছুন, অথবা উপরে রোগী বেছে নিন।`)}</p>
            : about ? null : <p className="c-hint">{t('Leave out names, phone numbers and IDs. The code links the patient.', 'নাম, ফোন নম্বর ও আইডি লিখবেন না। কোডই রোগীকে যুক্ত করবে।')}</p>}
        </div>
      ) : (
        <div className="c-form">
          {about ? <p className="ops-note">{t(`Referring ${about.patientName}`, `${about.patientName}-কে রেফার করছেন`)}</p> : null}
          <div className="care-searchbar"><Search size={20} aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Doctor's name or specialty", 'ডাক্তারের নাম বা বিভাগ')} aria-label={t('Search doctors by name or specialty', 'নাম বা বিভাগ দিয়ে ডাক্তার খুঁজুন')} /></div>
          {groups.map(([title, list]) => (list.length ? (
            <section key={title}>
              <h3 className="c-h2">{title}</h3>
              <ul className="ref-pick">{list.map((d) => <li key={d.id}><button type="button" onClick={() => setToId(d.id)}><span><strong>{p(d.name)}</strong><small>{p(d.title)}</small></span><DoctorChip status={view.presence[d.id].status} /></button></li>)}</ul>
            </section>
          ) : null))}
          {hits.length ? null : <p className="c-body">{t('No doctor matches. Try part of the name, or a specialty such as heart.', 'কোনো ডাক্তার মেলেনি। নামের অংশ বা বিভাগ লিখে দেখুন।')}</p>}
        </div>
      )}
    </Sheet>
  );
};

export default NewReferral;
