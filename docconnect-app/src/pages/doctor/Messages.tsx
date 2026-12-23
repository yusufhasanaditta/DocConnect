import { useState } from 'react';
import { Check, MessageCircle, SquarePen, Users } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, FilterChips, SearchField, TopBar, Verified } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import Tabs from '../../components/doctor/Tabs';
import { useInbox } from '../../context/selectors';
import { CONVERSATIONS, DOCTORS } from '../../data/doctorData';

const FILTERS = ['Unread', 'Hospitals', 'Doctors'] as const;

const MODES = [
  { id: 'chat', label: 'Direct', Icon: MessageCircle },
  { id: 'group', label: 'Group', Icon: Users },
] as const;

const Messages = () => {
  const { unreadIn, unreadConversations: unread } = useInbox('doctor');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);

  const [composeOpen, setComposeOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'group'>('chat');
  const [selected, setSelected] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');

  const results = CONVERSATIONS.filter((c) => {
    if (!`${c.name} ${c.preview}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === 'Unread') return unreadIn(c.id) > 0;
    if (filter === 'Hospitals') return Boolean(c.isHospital);
    if (filter === 'Doctors') return !c.isHospital;
    return true;
  });

  const openCompose = () => {
    setMode('chat');
    setSelected([]);
    setGroupName('');
    setComposeOpen(true);
  };

  const toggleMember = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const startChat = (id: string) => {
    setComposeOpen(false);
    navigate(`/app/chat/${id}`);
  };

  const createGroup = () => {
    const members = DOCTORS.filter((d) => selected.includes(d.id)).map((d) => ({
      id: d.id, name: d.name, avatar: d.avatar,
    }));
    setComposeOpen(false);
    navigate(`/app/chat/g-${Date.now()}`, {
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
            <button key={c.id} type="button" className="conv-row" aria-current={pathname === `/app/chat/${c.id}` || undefined} onClick={() => navigate(`/app/chat/${c.id}`)}>
              <Avatar src={c.avatar} name={c.name} size={48} hospital={c.isHospital} />
              <span className="conv-body">
                <span className="conv-top">
                  <span className="conv-name">
                    {c.name}
                    <Verified size={13} />
                  </span>
                  <span className="conv-time">{c.time}</span>
                </span>
                <span className="conv-preview">{c.preview}</span>
              </span>
              {unreadIn(c.id) ? <span className="conv-unread" aria-label={`${unreadIn(c.id)} unread`}>{unreadIn(c.id)}</span> : null}
            </button>
          ))
        ) : (
          <EmptyState icon={<MessageCircle size={26} />} title="No conversations" note="Messages from hospitals and peers appear here." />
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
                placeholder="e.g. Cardiology Unit"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                maxLength={40}
              />
            </div>
          )}

          <p className="settings-label">{mode === 'group' ? 'Add people' : 'Start a conversation'}</p>
          {DOCTORS.map((d) => {
            const on = selected.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                className={`conv-row${on ? ' is-selected' : ''}`}
                onClick={() => (mode === 'group' ? toggleMember(d.id) : startChat(d.id))}
              >
                <Avatar src={d.avatar} name={d.name} size={44} />
                <span className="conv-body">
                  <span className="conv-name">{d.name}</span>
                  <span className="conv-preview">{d.specialty}</span>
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
