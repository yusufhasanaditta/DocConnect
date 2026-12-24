import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SPECIALTIES, careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { URGENCY } from '../../lib/careStatus';
import type { Referral } from '../../lib/careTypes';
import { Tag } from '../doctor/Primitives';
import { DoctorPhoto } from './CareBits';
import ReferralPath from './ReferralPath';

/** One referral in the list: who, about whom, why, and how far it has got. */
const ReferralCard = ({ referral: r, received }: { referral: Referral; received: boolean }) => {
  const { act } = useCare();
  const { t, p, n } = useLang();
  const other = careDoctor(received ? r.fromId : r.toId);
  if (!other) return null;
  return (
    <article className="c-card ref-card">
      <header>
        <DoctorPhoto doctor={other} size={44} />
        <span><strong>{received ? t('From', 'পাঠিয়েছেন') : t('To', 'প্রাপক')} {p(other.name)}</strong><small>{p(SPECIALTIES[other.specialty])}, {r.code}</small></span>
        <Tag tone={URGENCY[r.urgency].tone}>{p(URGENCY[r.urgency].label)}</Tag>
      </header>
      {r.about ? <p><strong>{r.about.name}</strong>{r.about.age ? `, ${n(r.about.age)} ${t('years', 'বছর')}` : ''}</p> : null}
      <p>{r.note}</p>
      <ReferralPath referral={r} received={received} />
      {received && r.steps.length === 1 ? (
        <div className="two-col">
          <button type="button" className="c-btn c-btn--soft" onClick={() => act({ type: 'referral.answer', id: r.id, step: 'declined' })}>{t('Decline', 'ফেরত দিন')}</button>
          <button type="button" className="c-btn c-btn--primary" onClick={() => act({ type: 'referral.answer', id: r.id, step: 'accepted' })}>{t('Accept', 'গ্রহণ করুন')}</button>
        </div>
      ) : null}
      <Link to={`/app/referrals/${r.id}`} className="c-btn c-btn--quiet">{r.says?.length ? t(`Open, ${r.says.length} messages`, `খুলুন, ${n(r.says.length)}টি বার্তা`) : t('Open', 'খুলুন')} <ChevronRight size={17} aria-hidden="true" /></Link>
    </article>
  );
};

export default ReferralCard;
