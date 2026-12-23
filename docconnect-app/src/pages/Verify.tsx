import { BadgeCheck, SearchX } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, TopBar } from '../components/doctor/Primitives';
import PublicProfileView from '../components/shared/PublicProfileView';
import { useAppState } from '../context/AppStateContext';
import { ME } from '../data/doctorData';
import { useProfileSource } from '../hooks/useProfileSource';
import { toPublicProfile, toQueueBroadcast } from '../services/ecosystemAdapter';
import './doctor/Doctor.css';
import './doctor/Features.css';

/** Where a doctor card's QR code leads. Open to anyone, so it shows the public
 *  profile and nothing else. */
const Verify = () => {
  const { bmdc } = useParams();
  const navigate = useNavigate();
  const { state } = useAppState();
  const source = useProfileSource(bmdc?.toUpperCase());

  return (
    <div className="screen">
      <TopBar title="Doctor verification" onBack={() => (window.history.state?.idx ? navigate(-1) : navigate('/'))} />
      {source ? (
        <div className="screen-pad screen-top">
          <p className="verify-banner">
            <BadgeCheck size={20} aria-hidden="true" />
            <span><strong>Verified on DocConnect</strong>The registration number matches this doctor.</span>
          </p>
          <PublicProfileView
            profile={toPublicProfile(source)}
            queue={source.doctorId === ME.id ? toQueueBroadcast(source.doctorId, state.queue) : undefined}
          />
        </div>
      ) : (
        <EmptyState
          icon={<SearchX size={26} />}
          title="No verified doctor found"
          note="Check the number, and do not rely on a card that leads here."
        />
      )}
    </div>
  );
};

export default Verify;
