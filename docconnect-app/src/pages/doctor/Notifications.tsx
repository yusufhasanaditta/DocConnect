import { useState } from 'react';
import { Bell, Briefcase, Check, ChevronRight, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, FilterChips, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { NOTIFICATIONS, type NotificationKind } from '../../data/doctorData';

const ICONS: Record<NotificationKind, { Icon: typeof Bell; tone: string }> = {
  job: { Icon: Briefcase, tone: 'accent' },
  message: { Icon: MessageCircle, tone: 'info' },
  network: { Icon: Users, tone: 'success' },
  system: { Icon: ShieldCheck, tone: 'muted' },
};

/** Every notification resolves to the screen it is about, so tapping one is
 *  never a dead end. */
const DESTINATION: Record<NotificationKind, string> = {
  job: '/app/applications',
  message: '/app/messages',
  network: '/app/network',
  system: '/app/profile',
};

const ACTION_LABEL: Record<NotificationKind, string> = {
  job: 'View application',
  message: 'Open chat',
  network: 'View network',
  system: 'View profile',
};

const FILTERS = ['Unread', 'Jobs', 'Network'] as const;

const Notifications = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);
  const [read, setRead] = useState<string[]>([]);

  const isUnread = (id: string, seeded: boolean) => seeded && !read.includes(id);

  const results = NOTIFICATIONS.filter((n) => {
    if (filter === 'Unread') return isUnread(n.id, n.unread);
    if (filter === 'Jobs') return n.kind === 'job';
    if (filter === 'Network') return n.kind === 'network';
    return true;
  });

  const unread = NOTIFICATIONS.filter((n) => isUnread(n.id, n.unread)).length;

  const open = (id: string, kind: NotificationKind) => {
    setRead((r) => (r.includes(id) ? r : [...r, id]));
    navigate(DESTINATION[kind]);
  };

  return (
    <div className="screen">
      <TopBar
        title="Notifications"
        subtitle={unread ? `${unread} unread` : 'All caught up'}
        
        right={
          unread ? (
            <button
              type="button"
              className="text-link"
              onClick={() => setRead(NOTIFICATIONS.map((n) => n.id))}
            >
              <Check size={15} aria-hidden="true" /> Mark all
            </button>
          ) : null
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div style={{ marginBottom: 6 }}>
          <FilterChips options={FILTERS} active={filter} onChange={setFilter} />
        </div>

        {results.length ? (
          <>
            <SectionHeader title={filter ?? 'All activity'} />
            <div className="notif-list">
              {results.map((n) => {
                const { Icon, tone } = ICONS[n.kind];
                const fresh = isUnread(n.id, n.unread);
                return (
                  <button
                    key={n.id}
                    type="button"
                    className={`notif-row${fresh ? ' is-unread' : ''}`}
                    onClick={() => open(n.id, n.kind)}
                  >
                    <span className={`notif-icon tone-${tone}`}>
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="notif-body">
                      <span className="notif-text">{n.text}</span>
                      <span className="notif-foot">
                        <span className="notif-time">{n.time}</span>
                        <span className="notif-cta">
                          {ACTION_LABEL[n.kind]}
                          <ChevronRight size={13} aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                    {fresh ? <span className="notif-dot" aria-label="Unread" /> : null}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <EmptyState icon={<Bell size={26} />} title="You are all caught up" note="New activity will show up here." />
        )}
      </div>
    </div>
  );
};

export default Notifications;
