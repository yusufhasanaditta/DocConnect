import { useState } from 'react';
import {
  Bell, BriefcaseBusiness, CalendarCheck, Check, ChevronRight, MessageCircle,
  Send, ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, FilterChips, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { HOSPITAL_NOTIFICATIONS } from '../../data/hospitalData';

const ICONS = {
  application: { Icon: BriefcaseBusiness, tone: 'accent', cta: 'View pipeline' },
  invite: { Icon: Send, tone: 'info', cta: 'View pipeline' },
  interview: { Icon: CalendarCheck, tone: 'success', cta: 'View interview' },
  job: { Icon: BriefcaseBusiness, tone: 'warning', cta: 'View job' },
  message: { Icon: MessageCircle, tone: 'info', cta: 'Open chat' },
  system: { Icon: ShieldCheck, tone: 'muted', cta: 'View profile' },
};

const FILTERS = ['Unread', 'Jobs', 'Messages'] as const;

const Notifications = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);
  const [read, setRead] = useState<string[]>([]);

  const fresh = (id: string, seeded: boolean) => seeded && !read.includes(id);

  const results = HOSPITAL_NOTIFICATIONS.filter((n) => {
    if (filter === 'Unread') return fresh(n.id, n.unread);
    if (filter === 'Jobs') return n.kind === 'job' || n.kind === 'application' || n.kind === 'invite';
    if (filter === 'Messages') return n.kind === 'message';
    return true;
  });

  const unread = HOSPITAL_NOTIFICATIONS.filter((n) => fresh(n.id, n.unread)).length;

  const open = (id: string, to: string) => {
    setRead((r) => (r.includes(id) ? r : [...r, id]));
    navigate(to);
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
              onClick={() => setRead(HOSPITAL_NOTIFICATIONS.map((n) => n.id))}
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
                const { Icon, tone, cta } = ICONS[n.kind];
                const isNew = fresh(n.id, n.unread);
                return (
                  <button
                    key={n.id}
                    type="button"
                    className={`notif-row${isNew ? ' is-unread' : ''}`}
                    onClick={() => open(n.id, n.to)}
                  >
                    <span className={`notif-icon tone-${tone}`}>
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="notif-body">
                      <span className="notif-text">{n.text}</span>
                      <span className="notif-foot">
                        <span className="notif-time">{n.time}</span>
                        <span className="notif-cta">
                          {cta}
                          <ChevronRight size={13} aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                    {isNew ? <span className="notif-dot" aria-label="Unread" /> : null}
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
