import { useState } from 'react';
import { MessageCircle, SquarePen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, FilterChips, SearchField, TopBar, Verified } from '../../components/doctor/Primitives';
import { HOSPITAL_CONVERSATIONS } from '../../data/hospitalData';

const FILTERS = ['Unread', 'Applicants', 'Team'] as const;

const Messages = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);

  const results = HOSPITAL_CONVERSATIONS.filter((c) => {
    if (!`${c.name} ${c.preview}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === 'Unread') return c.unread > 0;
    if (filter === 'Applicants') return c.group === 'Applicants';
    if (filter === 'Team') return c.group === 'Team';
    return true;
  });

  const unread = HOSPITAL_CONVERSATIONS.filter((c) => c.unread > 0).length;

  return (
    <div className="screen">
      <TopBar
        title="Messages"
        subtitle={unread ? `${unread} unread` : 'All caught up'}
        right={
          <button type="button" className="icon-btn" aria-label="New message">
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
            <button key={c.id} type="button" className="conv-row" onClick={() => navigate(`/hospital/chat/${c.id}`)}>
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
              {c.unread ? <span className="conv-unread">{c.unread}</span> : null}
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
    </div>
  );
};

export default Messages;
