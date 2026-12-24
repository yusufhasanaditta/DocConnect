import { Briefcase, Building2, CircleHelp, LayoutDashboard, MessageCircle, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useInbox } from '../../context/selectors';
import FloatTabs from '../shared/FloatTabs';
import { HOSPITAL_NAV } from './hospitalNav';

/** The sidebar keeps these under the account; a phone lists them with the rest. */
const GROUPS = [...HOSPITAL_NAV, { label: 'You', items: [{ to: '/hospital/profile', label: 'Hospital profile', Icon: Building2 }, { to: '/hospital/help', label: 'Help', Icon: CircleHelp }] }];

const HospitalTabBar = ({ onSearch }: { onSearch: () => void }) => {
  const { unreadConversations } = useInbox('hospital');
  return (
    <FloatTabs
      groups={GROUPS} onSearch={onSearch}
      tabs={[
        { to: '/hospital', label: 'Dashboard', Icon: LayoutDashboard, end: true },
        { to: '/hospital/jobs', label: 'Jobs', Icon: Briefcase },
        { to: '/hospital/messages', label: 'Messages', Icon: MessageCircle, badge: unreadConversations },
      ]}
      center={<Link to="/hospital/posts/new" className="is-make" aria-label="Create a post"><Plus size={26} strokeWidth={2.5} aria-hidden="true" /></Link>}
    />
  );
};

export default HospitalTabBar;
