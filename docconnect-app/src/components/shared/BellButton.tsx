import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useInbox } from '../../context/selectors';

/** Header bell for either app, with the live unread count. */
const BellButton = ({ side }: { side: 'doctor' | 'hospital' }) => {
  const navigate = useNavigate();
  const { unreadNotifications: count } = useInbox(side);
  return (
    <button
      type="button"
      className={`icon-btn${count ? ' icon-btn-badge' : ''}`}
      data-count={count || undefined}
      onClick={() => navigate(side === 'doctor' ? '/app/notifications' : '/hospital/notifications')}
      aria-label={count ? `Notifications, ${count} unread` : 'Notifications'}
    >
      <Bell size={21} />
    </button>
  );
};

export default BellButton;
