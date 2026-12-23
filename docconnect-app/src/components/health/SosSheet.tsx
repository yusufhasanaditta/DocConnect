import { useState } from 'react';
import { Check, MessageSquare, Phone, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AREAS } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useHere } from '../../hooks/useHere';
import { useLang } from '../../hooks/usePrefs';
import type { Sos } from '../../lib/clinicTypes';
import Sheet from '../doctor/Sheet';

const intl = (phone: string) => `88${phone}`;

/** Tells the family. No SMS or WhatsApp service is connected, so each message
 *  opens ready written in the phone's own app and one more tap sends it. */
const SosSheet = ({ kind, onClose }: { kind: Sos['kind']; onClose: () => void }) => {
  const { t, p } = useLang();
  const { view, act } = useCare();
  const here = useHere();
  const [sent, setSent] = useState<Sos>();
  const people = view.persons.filter((x) => x.relation !== 'self' && x.phone && (kind === 'sos' ? x.onSos : x.onSurgery));
  const self = view.persons.find((x) => x.relation === 'self');
  const name = self?.name ?? (view.me.id.startsWith('guest-') ? '' : view.me.name);
  const place = here.isExact ? `https://www.openstreetmap.org/?mlat=${here.lat.toFixed(5)}&mlon=${here.lng.toFixed(5)}#map=17/${here.lat.toFixed(5)}/${here.lng.toFixed(5)}` : p(AREAS[here.area].name);
  const [text, setText] = useState(kind === 'sos'
    ? t(`Emergency. ${name || 'I'} need help now. I am near ${place}. Please call me.`, `জরুরি। ${name || 'আমার'} এখনই সাহায্য দরকার। আমি এখানে: ${place}। আমাকে কল করুন।`)
    : t(`${name || 'I'} will have a major operation. Hospital and time: `, `${name || 'আমার'} বড় অপারেশন হবে। হাসপাতাল ও সময়: `));
  const send = async () => {
    const next = await act({ type: 'sos.send', kind, text });
    if (next) setSent(next.sos[0]);
  };
  return (
    <Sheet title={kind === 'sos' ? t('Tell my family', 'পরিবারকে জানান') : t('Tell them about an operation', 'অপারেশনের কথা জানান')} onClose={onClose}
      footer={sent ? <button type="button" className="c-btn c-btn--soft c-btn--block" onClick={onClose}>{t('Done', 'শেষ')}</button> : people.length ? <button type="button" className="c-btn c-btn--danger c-btn--block" onClick={send} disabled={!text.trim()}>{t(`Write to ${people.length} people`, `${people.length} জনকে লিখুন`)}</button> : <Link to="/care/family" className="c-btn c-btn--primary c-btn--block" onClick={onClose}>{t('Add family and their numbers', 'পরিবার ও নম্বর যোগ করুন')}</Link>}>
      <div className="c-form">
        {kind === 'sos' ? <a className="c-btn c-btn--danger c-btn--block" href="tel:999"><Phone size={19} aria-hidden="true" /> {t('Call 999 first if life is at risk', 'প্রাণের ঝুঁকি থাকলে আগে ৯৯৯')}</a> : null}
        {!people.length ? <div className="c-empty"><UsersRound size={28} aria-hidden="true" /><h2>{t('Nobody to tell yet', 'এখনো কেউ নেই')}</h2><p>{t('Add a family member, their mobile number, and choose when to tell them.', 'পরিবারের কারও মোবাইল নম্বর দিন, কখন জানাবেন তা বেছে নিন।')}</p></div>
          : sent ? (
            <>
              <p className="c-inline sos-ready"><Check size={19} aria-hidden="true" /> {t('Ready. Tap each one to send.', 'তৈরি। পাঠাতে প্রতিটিতে চাপুন।')}</p>
              <ul className="sos-people">{sent.to.map((x) => (
                <li key={x.phone}><strong>{x.name}</strong><div><a className="c-btn c-btn--primary" href={`https://wa.me/${intl(x.phone)}?text=${encodeURIComponent(sent.text)}`} target="_blank" rel="noreferrer">WhatsApp</a><a className="c-btn c-btn--soft" href={`sms:+${intl(x.phone)}?&body=${encodeURIComponent(sent.text)}`}><MessageSquare size={17} aria-hidden="true" /> SMS</a><a className="c-btn c-btn--soft c-btn--icon" href={`tel:${x.phone}`} aria-label={t(`Call ${x.name}`, `${x.name}-কে কল`)}><Phone size={18} /></a></div></li>
              ))}</ul>
              <p className="c-hint">{t('Demo: DocConnect has no SMS service connected, so nothing is sent until you tap.', 'ডেমো: ডককানেক্টে এসএমএস সেবা যুক্ত নেই, তাই চাপ না দিলে কিছু যাবে না।')}</p>
            </>
          ) : (
            <>
              <div className="c-chips">{people.map((x) => <span key={x.id} className="pick is-static">{x.name}</span>)}</div>
              <label className="c-field"><span>{t('Message', 'বার্তা')}</span><textarea className="form-input" rows={4} maxLength={400} value={text} onChange={(e) => setText(e.target.value)} /></label>
            </>
          )}
      </div>
    </Sheet>
  );
};

export default SosSheet;
