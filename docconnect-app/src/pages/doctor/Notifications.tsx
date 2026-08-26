import { useState } from 'react';
import { Bell, Briefcase, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, FilterChips, TopBar } from '../../components/doctor/Primitives';
import { NOTIFICATIONS, type NotificationKind } from '../../data/doctorData';

const ICONS: Record<NotificationKind, { Icon: typeof Bell; tone: string }> = {
  job: { Icon: Briefcase, tone: 'accent' },
  message: { Icon: MessageCircle, tone: 'info' },
  network: { Icon: Users, tone: 'success' },
  system: { Icon: ShieldCheck, tone: 'muted' },
};

const FILTERS = ['Unread', 'Jobs', 'Network'] as const;

const Notifications = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);

  const results = NOTIFICATIONS.filter((n) => {
    if (filter === 'Unread') return n.unread;
    if (filter === 'Jobs') return n.kind === 'job';
    if (filter === 'Network') return n.kind === 'network';
    return true;
  });

  const unread = NOTIFICATIONS.filter((n) => n.unread).length;

  return (
    <div className="screen">
      <TopBar title="Notifications" subtitle={`${unread} unread`} onBack={() => navigate('/app')} />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div style={{ marginBottom: 12 }}>
          <FilterChips options={FILTERS} active={filter} onChange={setFilter} />
        </div>

        {results.length ? (
          results.map((n) => {
            const { Icon, tone } = ICONS[n.kind];
            return (
              <button key={n.id} type="button" className={`notif-row${n.unread ? ' is-unread' : ''}`}>
                <span className={`notif-icon tone-${tone}`}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span className="notif-text">{n.text}</span>
                  <span className="notif-time" style={{ display: 'block' }}>{n.time}</span>
                </span>
                {n.unread ? <span className="notif-dot" aria-label="Unread" /> : null}
              </button>
            );
          })
        ) : (
          <EmptyState icon={<Bell size={26} />} title="You are all caught up" note="New activity will show up here." />
        )}
      </div>
    </div>
  );
};

export default Notifications;
