import { useState } from 'react';
import { Inbox, Plus, Send } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import NewReferral from '../../components/care/NewReferral';
import ReferralCard from '../../components/care/ReferralCard';
import { useCareWork } from '../../hooks/useCareWork';

const Referrals = () => {
  const { sent, received, newReferrals } = useCareWork();
  const [params, setParams] = useSearchParams();
  const [writing, setWriting] = useState(false);
  const onSent = params.get('tab') === 'sent';
  const list = onSent ? sent : received;

  return (
    <div className="screen">
      <TopBar title="Referrals" right={<button type="button" className="c-btn c-btn--primary" onClick={() => setWriting(true)}><Plus size={18} aria-hidden="true" /> Refer</button>} />
      <div className="screen-pad work-page">
        <div className="seg" role="group" aria-label="Referrals">
          <button type="button" aria-pressed={!onSent} onClick={() => setParams({}, { replace: true })}>Received{newReferrals ? `, ${newReferrals} new` : ''}</button>
          <button type="button" aria-pressed={onSent} onClick={() => setParams({ tab: 'sent' }, { replace: true })}>Sent</button>
        </div>
        <div className="c-list">{list.map((r) => <ReferralCard key={r.id} referral={r} received={!onSent} />)}</div>
        {list.length ? null : <EmptyState icon={onSent ? <Send size={26} /> : <Inbox size={26} />} title={onSent ? 'You have not referred anyone yet' : 'No referrals yet'} note={onSent ? 'Send a patient to a colleague and follow each step here.' : 'When a colleague sends you a patient, it shows up here.'} />}
      </div>
      {writing && <NewReferral onClose={() => { setWriting(false); setParams({ tab: 'sent' }, { replace: true }); }} />}
    </div>
  );
};

export default Referrals;
