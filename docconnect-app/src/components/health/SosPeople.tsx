import { MessageSquare, Phone } from 'lucide-react';
import { useLang } from '../../hooks/usePrefs';
import type { Sos } from '../../lib/clinicTypes';
import { smsHref } from '../../lib/smsText';

/** One row a person, each message ready written. A tap opens the phone's own
 *  app, so the page never says a message was sent. */
const SosPeople = ({ sent }: { sent: Pick<Sos, 'to' | 'text'> }) => {
  const { t } = useLang();
  return (
    <>
      <ul className="sos-people">{sent.to.map((x) => (
        <li key={x.phone}><strong>{x.name}</strong><div><a className="c-btn c-btn--primary" href={`https://wa.me/88${x.phone}?text=${encodeURIComponent(sent.text)}`} target="_blank" rel="noreferrer">WhatsApp</a><a className="c-btn c-btn--soft" href={smsHref(x.phone, sent.text)}><MessageSquare size={17} aria-hidden="true" /> SMS</a><a className="c-btn c-btn--soft c-btn--icon" href={`tel:${x.phone}`} aria-label={t(`Call ${x.name}`, `${x.name}-কে কল`)}><Phone size={18} /></a></div></li>
      ))}</ul>
      <p className="c-hint">{t('Nothing is sent until you tap: each button opens your own phone with the message written.', 'চাপ না দিলে কিছু যাবে না: প্রতিটি বোতাম লেখা বার্তাসহ আপনার ফোনের অ্যাপ খোলে।')}</p>
    </>
  );
};

export default SosPeople;
