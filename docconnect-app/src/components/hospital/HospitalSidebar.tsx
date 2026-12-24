import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../shared/Sidebar';
import { Avatar } from '../doctor/Primitives';
import { useHospital, useInbox } from '../../context/selectors';
import { HOSPITAL_NAV } from './hospitalNav';
import { useWorkNotices } from '../../hooks/useWorkNotices';

const HospitalSidebar = ({ onSearch }: { onSearch: () => void }) => {
  const navigate = useNavigate();
  const hospital = useHospital();
  const { unreadConversations } = useInbox('hospital');
  const { unread } = useWorkNotices('hospital');

  return (
    <Sidebar
      groups={HOSPITAL_NAV}
      badges={{ '/hospital/messages': unreadConversations, '/hospital/notifications': unread }}
      onSearch={onSearch}
      action={
        <button type="button" className="btn-primary side-action" title="Post a job" onClick={() => navigate('/hospital/jobs/new')}>
          <Plus size={18} aria-hidden="true" /> <span>Post a job</span>
        </button>
      }
      account={
        <button type="button" className="side-me" title={hospital.name} onClick={() => navigate('/hospital/profile')}>
          <Avatar src={hospital.logo} name={hospital.name} size={36} hospital />
          <span><strong>{hospital.name}</strong><small>Verified hospital</small></span>
        </button>
      }
    />
  );
};

export default HospitalSidebar;
