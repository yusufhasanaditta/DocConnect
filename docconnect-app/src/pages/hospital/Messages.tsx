import { useState } from 'react';
import { Check, MessageCircle, SquarePen, Users } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, FilterChips, SearchField, TopBar, Verified } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import Tabs from '../../components/doctor/Tabs';
import { useInbox } from '../../context/selectors';
import { DOCTORS } from '../../data/doctorData';
import { HOSPITAL_CONVERSATIONS, TEAM } from '../../data/hospitalData';

const FILTERS = ['Unread', 'Applicants', 'Team'] as const;

const MODES = [
  { id: 'chat', label: 'Direct message', Icon: MessageCircle },
  { id: 'group', label: 'New group', Icon: Users },
] as const;

const PEOPLE = [
  ...DOCTORS.map((d) => ({ id: d.id, name: d.name, avatar: d.avatar, sub: d.specialty, kind: 'Doctor' as const })),
  ...TEAM.map((t) => ({ id: t.id, name: t.name, avatar: t.avatar, sub: `${t.role}, team`, kind: 'Team' as const })),
];

const Messages = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { unreadIn, unreadConversations: unread } = useInbox('hospital');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);

  const [composeOpen, setComposeOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'group'>('chat');
  const [selected, setSelected] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');

  const results = HOSPITAL_CONVERSATIONS.filter((c) => {
    if (!`${c.name} ${c.preview}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === 'Unread') return unreadIn(c.id) > 0;
    if (filter === 'Applicants') return c.group === 'Applicants';
    if (filter === 'Team') return c.group === 'Team';
    return true;
  });

  const openCompose = () => {
    setMode('chat');
    setSelected([]);
    setGroupName('');
    setComposeOpen(true);
  };

  const toggle = (pid: string) =>
    setSelected((s) => (s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]));

  const startChat = (pid: string) => {
    setComposeOpen(false);
    navigate(`/hospital/chat/${pid}`);
  };

  const createGroup = () => {
    const members = PEOPLE.filter((p) => selected.includes(p.id)).map((p) => ({
      id: p.id, name: p.name, avatar: p.avatar,
    }));
    setComposeOpen(false);
    navigate(`/hospital/chat/g-${Date.now()}`, {
      state: { name: groupName.trim() || 'New group', members },
    });
  };

  return (
    <div className="screen">
      <TopBar
        title="Messages"
        subtitle={unread ? `${unread} unread` : 'All caught up'}
        right={
          <button type="button" className="icon-btn" aria-label="New message" onClick={openCompose}>
            <SquarePen size={19} />
          </button>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Search messages..." value={query} onChange={setQuery} />

        <div style={{ margin: '12px 0 8px' }}>
          <FilterChips options={FILTERS} active={filter} onChange={setFilter} />
        </div>

        {results.length ? (
          results.map((c) => (
            <button key={c.id} type="button" className="conv-row" aria-current={pathname === `/hospital/chat/${c.id}` || undefined} onClick={() => navigate(`/hospital/chat/${c.id}`)}>
              <Avatar src={c.avatar} name={c.name} size={48} hospital={Boolean(c.isTeam)} />
              <span className="conv-body">
                <span className="conv-top">
                  <span className="conv-name">
                    {c.name}
                    {c.isTeam ? null : <Verified size={13} />}
                  </span>
                  <span className="conv-time">{c.time}</span>
                </span>
                <span className="conv-preview">{c.preview}</span>
              </span>
              {unreadIn(c.id) ? <span className="conv-unread">{unreadIn(c.id)}<span className="sr-only"> unread</span></span> : null}
            </button>
          ))
        ) : (
          <EmptyState
            icon={<MessageCircle size={26} />}
            title="No conversations"
            note="Messages with applicants and your team appear here."
          />
        )}
      </div>

      {composeOpen && (
        <Sheet
          title={mode === 'group' ? 'New group' : 'New message'}
          onClose={() => setComposeOpen(false)}
          footer={
            mode === 'group' ? (
              <button
                type="button"
                className="btn-primary"
                disabled={selected.length < 2 || !groupName.trim()}
                onClick={createGroup}
              >
                Create group{selected.length ? ` (${selected.length})` : ''}
              </button>
            ) : undefined
          }
        >
          <Tabs options={MODES} value={mode} onChange={setMode} label="Compose type" />

          {mode === 'group' && (
            <div className="form-group" style={{ marginTop: 14 }}>
              <label className="form-label" htmlFor="grp-name">Group name</label>
              <input
                id="grp-name"
                className="form-input"
                placeholder="e.g. Cardiology Hiring Panel"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                maxLength={40}
              />
            </div>
          )}

          <p className="settings-label">{mode === 'group' ? 'Add people' : 'Start a conversation'}</p>
          {PEOPLE.map((p) => {
            const on = selected.includes(p.id);
            return (
              <button
                key={`${p.kind}-${p.id}`}
                type="button"
                className={`conv-row${on ? ' is-selected' : ''}`}
                onClick={() => (mode === 'group' ? toggle(p.id) : startChat(p.id))}
              >
                <Avatar src={p.avatar} name={p.name} size={44} hospital={p.kind === 'Team'} />
                <span className="conv-body">
                  <span className="conv-name">{p.name}</span>
                  <span className="conv-preview">{p.sub}</span>
                </span>
                {mode === 'group' && (
                  <span className={`pick-check${on ? ' is-on' : ''}`} aria-hidden="true">
                    {on ? <Check size={13} strokeWidth={3} /> : null}
                  </span>
                )}
              </button>
            );
          })}
        </Sheet>
      )}
    </div>
  );
};

export default Messages;
