import { CircleHelp, Compass, FileText, Home, MessageCircle, Plus, UserRound, UserRoundCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useInbox } from '../../context/selectors';
import FloatTabs from '../shared/FloatTabs';
import { DOCTOR_NAV } from './doctorNav';

/** The sidebar keeps these under the account; a phone lists them with the rest. */
const GROUPS = [...DOCTOR_NAV, { label: 'You', items: [{ to: '/app/profile', label: 'My profile', Icon: UserRound }, { to: '/app/applications', label: 'My applications', Icon: FileText }, { to: '/app/discover', label: 'Discover', Icon: Compass }, { to: '/app/help', label: 'Help', Icon: CircleHelp }] }];

const TabBar = ({ onSearch }: { onSearch: () => void }) => {
  const { unreadConversations } = useInbox('doctor');
  return (
    <FloatTabs
      groups={GROUPS} onSearch={onSearch}
      tabs={[
        { to: '/app', label: 'Home', Icon: Home, end: true },
        { to: '/app/patients', label: 'Patients', Icon: UserRoundCheck },
        { to: '/app/messages', label: 'Messages', Icon: MessageCircle, badge: unreadConversations },
      ]}
      center={<Link to="/app/create" className="is-make" aria-label="Create a post"><Plus size={26} strokeWidth={2.5} aria-hidden="true" /></Link>}
    />
  );
};

export default TabBar;
