import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../../hooks/usePrefs';
import { useWorkNotices } from '../../hooks/useWorkNotices';

/** Header bell for either app, with the live unread count. */
const BellButton = ({ side }: { side: 'doctor' | 'hospital' | 'staff' }) => {
  const navigate = useNavigate();
  const { t, n } = useLang();
  const { unread: count } = useWorkNotices(side);
  return (
    <button
      type="button"
      className={`icon-btn${count ? ' icon-btn-badge' : ''}`}
      data-count={count || undefined}
      onClick={() => navigate({ doctor: '/app/notifications', hospital: '/hospital/notifications', staff: '/desk/news' }[side])}
      aria-label={count ? t(`Notifications, ${count} unread`, `নোটিফিকেশন, ${n(count)}টি নতুন`) : t('Notifications', 'নোটিফিকেশন')}
    >
      <Bell size={21} />
    </button>
  );
};

export default BellButton;
