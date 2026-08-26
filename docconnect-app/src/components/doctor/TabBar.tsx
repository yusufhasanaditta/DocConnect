import { Bell, Home, MessageCircle, Plus, Users } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';

const TABS = [
  { to: '/app', label: 'Home', Icon: Home, end: true },
  { to: '/app/network', label: 'Network', Icon: Users, end: false },
  { to: '/app/notifications', label: 'Notifications', Icon: Bell, end: false, badge: 3 },
  { to: '/app/messages', label: 'Messages', Icon: MessageCircle, end: false },
];

/** Five-slot tab bar with the compose action raised in the centre, matching
 *  the reference design. Kept to 5 destinations per navigation guidance. */
const TabBar = () => {
  const navigate = useNavigate();
  const [left, right] = [TABS.slice(0, 2), TABS.slice(2)];

  const renderTab = ({ to, label, Icon, end, badge }: (typeof TABS)[number]) => (
    <NavLink key={to} to={to} end={end} className="tab" aria-label={label}>
      <span className="tab-icon">
        <Icon size={22} strokeWidth={2} aria-hidden="true" />
        {badge ? <span className="tab-badge">{badge}</span> : null}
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
