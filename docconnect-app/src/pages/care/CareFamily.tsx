import { useState } from 'react';
import { BellRing, ChevronRight, Eye, EyeOff, Plus, ShieldAlert, UserRound } from 'lucide-react';
import CareTop from '../../components/care/CareTop';
import Sheet from '../../components/doctor/Sheet';
import KinLinks from '../../components/health/KinLinks';
import PersonForm from '../../components/health/PersonForm';
import SosSheet from '../../components/health/SosSheet';
import Qr from '../../components/health/Qr';
import { ALLERGIES } from '../../data/drugs';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { RELATION } from '../../lib/clinicText';
import type { Person, Relation } from '../../lib/clinicTypes';

const CareFamily = () => {
  const { t, p, n } = useLang();
  const { view, act, signedIn } = useCare();
  const [form, setForm] = useState<{ person?: Person; relation: Relation }>();
  const [card, setCard] = useState<Person>();
  const [telling, setTelling] = useState<'sos' | 'surgery'>();
  const told = (x: Person) => [x.onSos && t('emergency', 'জরুরি'), x.onSurgery && t('operation', 'অপারেশন')].filter(Boolean).join(', ');
  const self = view.persons.find((x) => x.relation === 'self');
  const others = view.persons.filter((x) => x.relation !== 'self');
  const allergyText = (x: Person) => x.allergies.map((a) => p(ALLERGIES[a].name)).join(', ') || t('None noted', 'কিছু নেই');
  /** Plain words, so any phone camera can read it with no app and no signal. */
  const cardText = (x: Person) => [`EMERGENCY: ${x.name}`, `Born ${x.birthYear}`, `Blood ${x.blood || 'not known'}`, `Allergy: ${x.allergies.map((a) => ALLERGIES[a].name[0]).join(', ') || 'none noted'}`, x.conditions && `Illness: ${x.conditions}`, x.contactPhone && `Call ${x.contactName} ${x.contactPhone}`].filter(Boolean).join('\n');

  const row = (x: Person) => (
    <li key={x.id} className="c-card">
      <button type="button" className="c-link-row" onClick={() => setForm({ person: x, relation: x.relation })}>
        <UserRound size={20} aria-hidden="true" /><span><strong>{x.name}</strong><small>{p(RELATION[x.relation])}, {n(new Date().getFullYear() - x.birthYear)} {t('years', 'বছর')}{x.blood ? `, ${x.blood}` : ''}{x.phone ? `, ${n(x.phone)}` : ''}</small>{x.relation === 'self' ? null : <small>{told(x) ? `${t('Told in', 'জানানো হবে')}: ${told(x)}` : t('Not on the notify list', 'জানানোর তালিকায় নেই')}</small>}</span><ChevronRight size={18} aria-hidden="true" />
      </button>
      <button type="button" className="c-link-row" onClick={() => setCard(x)}><ShieldAlert size={20} aria-hidden="true" /><span><strong>{t('Emergency card', 'জরুরি কার্ড')}</strong><small>{t('Blood group and allergies on one screen', 'এক স্ক্রিনে রক্তের গ্রুপ ও অ্যালার্জি')}</small></span><ChevronRight size={18} aria-hidden="true" /></button>
      <button type="button" className="c-link-row" aria-pressed={x.share} onClick={() => act({ type: 'person.save', person: { ...x, share: !x.share } })}>{x.share ? <Eye size={20} aria-hidden="true" /> : <EyeOff size={20} aria-hidden="true" />}<span><strong>{x.share ? t('Shared with the doctor during a visit', 'ভিজিটের সময় ডাক্তার দেখবেন') : t('Hidden from doctors', 'ডাক্তারদের কাছে লুকানো')}</strong><small>{t('Tap to change', 'বদলাতে চাপুন')}</small></span></button>
    </li>
  );

  return (
    <div className="screen care-screen">
      <CareTop title={t('Family', 'পরিবার')} />
      <div className="care-pad care-narrow health-page">
        <p className="c-body">{t('Book and keep records for everyone you look after from one account.', 'এক অ্যাকাউন্ট থেকে সবার জন্য বুক করুন, রেকর্ড রাখুন।')}</p>
        <section className="tell-card">
          <BellRing size={24} aria-hidden="true" /><div><h2>{t('Tell my family', 'পরিবারকে জানান')}</h2><p>{t('One tap writes to everyone on your list.', 'এক চাপে তালিকার সবাইকে লেখা হয়।')}</p></div>
          <div className="two-col"><button type="button" className="c-btn c-btn--danger" disabled={!signedIn} onClick={() => setTelling('sos')}>{t('Emergency', 'জরুরি')}</button><button type="button" className="c-btn c-btn--soft" disabled={!signedIn} onClick={() => setTelling('surgery')}>{t('Operation', 'অপারেশন')}</button></div>
        </section>
        <ul className="c-list" style={{ listStyle: 'none' }}>
          {self ? row(self) : <li><button type="button" className="c-card c-link-row" disabled={!signedIn} onClick={() => setForm({ relation: 'self' })}><UserRound size={20} aria-hidden="true" /><span><strong>{t('Fill in my own details', 'নিজের তথ্য দিন')}</strong><small>{t('Makes your emergency card', 'এতে জরুরি কার্ড তৈরি হয়')}</small></span><ChevronRight size={18} aria-hidden="true" /></button></li>}
          {others.map(row)}
        </ul>
        <KinLinks />
        <button type="button" className="c-btn c-btn--soft" disabled={!signedIn} onClick={() => setForm({ relation: 'child' })}><Plus size={18} aria-hidden="true" /> {t('Add someone by hand', 'নিজে কাউকে যোগ করুন')}</button>
      </div>
      {form ? <PersonForm {...form} onClose={() => setForm(undefined)} /> : null}
      {telling ? <SosSheet kind={telling} onClose={() => setTelling(undefined)} /> : null}
      {card ? (
        <Sheet title={t('Emergency card', 'জরুরি কার্ড')} onClose={() => setCard(undefined)}>
          <div className="ecard">
            <div className="ecard-top"><div><h2>{card.name}</h2><p>{n(new Date().getFullYear() - card.birthYear)} {t('years', 'বছর')}</p></div><span className="blood" aria-label={t('Blood group', 'রক্তের গ্রুপ')}>{card.blood || '?'}</span></div>
            <dl>
              <div><dt>{t('Allergic to', 'অ্যালার্জি')}</dt><dd>{allergyText(card)}</dd></div>
              {card.conditions ? <div><dt>{t('Long-term illness', 'দীর্ঘমেয়াদি রোগ')}</dt><dd>{card.conditions}</dd></div> : null}
              {card.contactPhone ? <div><dt>{t('Call', 'কল করুন')}</dt><dd><a href={`tel:${card.contactPhone}`}>{card.contactName} {n(card.contactPhone)}</a></dd></div> : null}
            </dl>
            <Qr text={cardText(card)} size={168} label={t('Emergency details as a QR code', 'জরুরি তথ্যের কিউআর কোড')} />
            <p className="c-hint">{t('Any phone camera can read this without internet. Show it only when you need help.', 'যেকোনো ফোনের ক্যামেরা ইন্টারনেট ছাড়াই পড়তে পারে। শুধু সাহায্য দরকার হলে দেখান।')}</p>
          </div>
          {card.relation === 'self' ? null : <button type="button" className="c-btn c-btn--quiet c-danger" onClick={() => { act({ type: 'person.remove', id: card.id }); setCard(undefined); }}>{t('Remove this person', 'তালিকা থেকে সরান')}</button>}
        </Sheet>
      ) : null}
    </div>
  );
};

export default CareFamily;
