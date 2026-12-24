import { PenLine } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../shared/Sidebar';
import { Avatar } from './Primitives';
import { useInbox, useMe } from '../../context/selectors';
import { useCareWork } from '../../hooks/useCareWork';
import { DOCTOR_NAV } from './doctorNav';
import { useWorkNotices } from '../../hooks/useWorkNotices';

const DoctorSidebar = ({ onSearch }: { onSearch: () => void }) => {
  const navigate = useNavigate();
  const me = useMe();
  const { unreadConversations } = useInbox('doctor');
  const { unread } = useWorkNotices('doctor');
  const { waiting, newReferrals, newReports } = useCareWork();

  return (
    <Sidebar
      groups={DOCTOR_NAV}
      badges={{ '/app/messages': unreadConversations, '/app/notifications': unread, '/app/patients': waiting.length, '/app/labs': newReports, '/app/referrals': newReferrals }}
      onSearch={onSearch}
      action={
        <button type="button" className="btn-primary side-action" title="Create a post" onClick={() => navigate('/app/create')}>
          <PenLine size={17} aria-hidden="true" /> <span>Create a post</span>
        </button>
      }
      account={
        <button type="button" className="side-me" title="My profile" onClick={() => navigate('/app/profile')}>
          <Avatar src={me.avatar} name={me.name} size={36} />
          <span><strong>{me.name}</strong><small>{me.title}</small></span>
        </button>
      }
    />
  );
};

export default DoctorSidebar;
