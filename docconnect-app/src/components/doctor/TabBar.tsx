import { Home, MessageCircle, Plus, UserRoundCheck, Users } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useInbox } from '../../context/selectors';

/** Five primary destinations. Notifications moved to the home header — it is
 *  an inbox you check, not a place you work from. */
const TABS = [
  { to: '/app', label: 'Home', Icon: Home, end: true },
  { to: '/app/patients', label: 'Patients', Icon: UserRoundCheck, end: false },
  { to: '/app/network', label: 'Network', Icon: Users, end: false },
  { to: '/app/messages', label: 'Messages', Icon: MessageCircle, end: false, badge: true },
];

const TabBar = () => {
  const navigate = useNavigate();
  const { unreadConversations } = useInbox('doctor');
  const [left, right] = [TABS.slice(0, 2), TABS.slice(2)];

  const renderTab = ({ to, label, Icon, end, badge }: (typeof TABS)[number]) => (
    <NavLink key={to} to={to} end={end} className="tab" aria-label={badge && unreadConversations ? `${label}, ${unreadConversations} unread` : label}>
      <span className="tab-icon">
        <Icon size={22} strokeWidth={2} aria-hidden="true" />
        {badge && unreadConversations ? <span className="tab-badge">{unreadConversations}</span> : null}
      </span>
      <span className="tab-label">{label}</span>
    </NavLink>
  );

  return (
    <nav className="tabbar" aria-label="Primary">
      {left.map(renderTab)}
      <button
        type="button"
        className="tab-compose"
        onClick={() => navigate('/app/create')}
        aria-label="Create a post"
      >
        <Plus size={26} strokeWidth={2.5} aria-hidden="true" />
      </button>
      {right.map(renderTab)}
    </nav>
  );
};

export default TabBar;
