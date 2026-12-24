import { Check } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { REFERRAL_STEP } from '../../lib/careStatus';
import type { Referral, ReferralStep } from '../../lib/careTypes';

const PATH: ReferralStep[] = ['sent', 'accepted', 'booked', 'seen', 'replied'];

/** How far a referral has got, the same for sender and receiver. */
const ReferralPath = ({ referral: r, received }: { referral: Referral; received: boolean }) => {
  const { t, p, ago } = useLang();
  const now = useNow();
  const reached = new Map(r.steps.map((s) => [s.step, s.at]));
  const declined = reached.get('declined');
  if (declined) return <p className="c-hint">{t(`Declined ${ago(declined, Math.max(now, declined))}.`, `ফেরত দেওয়া হয়েছে, ${ago(declined, Math.max(now, declined))}।`)} {received ? '' : t('Choose another doctor.', 'অন্য ডাক্তার বেছে নিন।')}</p>;
  // Some patients turn up without booking, so that step can be passed over.
  const furthest = Math.max(...r.steps.map((s) => PATH.indexOf(s.step)));
  return (
    <ol className="ref-path">
      {PATH.map((step, i) => (
        <li key={step} className={i <= furthest ? 'is-done' : ''}>
          <i aria-hidden="true">{i <= furthest ? <Check size={11} strokeWidth={3} /> : null}</i>
          <span>{p(REFERRAL_STEP[step])}<small>{reached.has(step) ? ago(reached.get(step)!, Math.max(now, reached.get(step)!)) : i < furthest ? t('skipped', 'বাদ গেছে') : ''}</small></span>
        </li>
      ))}
    </ol>
  );
};

export default ReferralPath;
