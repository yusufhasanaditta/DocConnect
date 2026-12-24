import { useState } from 'react';
import { Inbox, Plus, Send } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import NewReferral from '../../components/care/NewReferral';
import ReferralCard from '../../components/care/ReferralCard';
import { useCareWork } from '../../hooks/useCareWork';
import { useLang } from '../../hooks/usePrefs';

const Referrals = () => {
  const { sent, received, newReferrals } = useCareWork();
  const { t, n } = useLang();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  // A visit in the address opens the form with that patient already chosen.
  const visitId = params.get('visit') ?? '';
  const [writing, setWriting] = useState(Boolean(visitId));
  const onSent = params.get('tab') === 'sent';
  const list = onSent ? sent : received;
  const close = (sentId?: string) => { setWriting(false); if (sentId) navigate(`/app/referrals/${sentId}`, { replace: true }); else setParams({ tab: 'sent' }, { replace: true }); };

  return (
    <div className="screen">
      <TopBar title={t('Referrals', 'রেফারেল')} right={<button type="button" className="c-btn c-btn--primary" onClick={() => setWriting(true)}><Plus size={18} aria-hidden="true" /> {t('Refer', 'রেফার')}</button>} />
      <div className="screen-pad work-page">
        <div className="seg" role="group" aria-label={t('Referrals', 'রেফারেল')}>
          <button type="button" aria-pressed={!onSent} onClick={() => setParams({}, { replace: true })}>{t('Received', 'এসেছে')}{newReferrals ? t(`, ${newReferrals} new`, `, ${n(newReferrals)}টি নতুন`) : ''}</button>
          <button type="button" aria-pressed={onSent} onClick={() => setParams({ tab: 'sent' }, { replace: true })}>{t('Sent', 'পাঠানো')}</button>
        </div>
        <div className="c-list">{list.map((r) => <ReferralCard key={r.id} referral={r} received={!onSent} />)}</div>
        {list.length ? null : <EmptyState icon={onSent ? <Send size={26} /> : <Inbox size={26} />} title={onSent ? t('You have not referred anyone yet', 'এখনো কাউকে রেফার করেননি') : t('No referrals yet', 'এখনো রেফারেল আসেনি')} note={onSent ? t('Send a patient to a colleague and follow each step here.', 'সহকর্মীর কাছে রোগী পাঠিয়ে প্রতিটি ধাপ এখানে দেখুন।') : t('When a colleague sends you a patient, it shows up here.', 'সহকর্মী রোগী পাঠালে এখানে দেখা যাবে।')} />}
      </div>
      {writing && <NewReferral visitId={visitId} onClose={close} />}
    </div>
  );
};

export default Referrals;
