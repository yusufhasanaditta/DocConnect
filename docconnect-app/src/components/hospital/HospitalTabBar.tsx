import { Briefcase, Building2, LayoutDashboard, MessageCircle, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useInbox } from '../../context/selectors';

/** Five flat destinations. Unlike the doctor app there is no raised compose
 *  button: a hospital posts jobs far more often than it posts updates, and
 *  that action lives on the Jobs screen where the context is. */
const TABS = [
  { to: '/hospital', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/hospital/jobs', label: 'Jobs', Icon: Briefcase, end: false },
  { to: '/hospital/doctors', label: 'Doctors', Icon: Users, end: false },
  { to: '/hospital/messages', label: 'Messages', Icon: MessageCircle, end: false },
  { to: '/hospital/profile', label: 'Profile', Icon: Building2, end: false },
];

const HospitalTabBar = () => {
  const { unreadConversations } = useInbox('hospital');
  return (
    <nav className="tabbar tabbar--flat" aria-label="Primary">
      {TABS.map(({ to, label, Icon, end }) => {
        const badge = to === '/hospital/messages' ? unreadConversations : 0;
        return (
          <NavLink key={to} to={to} end={end} className="tab" aria-label={badge ? `${label}, ${badge} unread` : label}>
            <span className="tab-icon">
              <Icon size={21} strokeWidth={2} aria-hidden="true" />
              {badge ? <span className="tab-badge">{badge}</span> : null}
            </span>
            <span className="tab-label">{label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default HospitalTabBar;
