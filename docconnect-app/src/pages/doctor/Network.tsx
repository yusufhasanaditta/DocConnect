import { useState } from 'react';
import { ChevronRight, Hospital, MessageCircle, UserPlus, Users } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import PersonRow from '../../components/doctor/PersonRow';
import { EmptyState, SearchField, TopBar } from '../../components/doctor/Primitives';
import { useInvitations, useMe } from '../../context/selectors';
import type { Doctor } from '../../data/doctorData';
import { useNetwork } from '../../hooks/useNetwork';
import { useToast } from '../../hooks/useToast';

const TABS = ['connected', 'following', 'invites', 'find'] as const;
type Tab = (typeof TABS)[number];

/** The real lists behind each number: who you are connected to, who you
 *  follow, who is asking, and everyone else. */
const Network = () => {
  const toast = useToast();
  const me = useMe();
  const net = useNetwork();
  const { pending, answer } = useInvitations();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const tab = TABS.find((x) => x === params.get('tab')) ?? 'connected';
  const names: Record<Tab, string> = { connected: `Connected ${net.connected.length}`, following: `Following ${net.following.length}`, invites: `Invites${pending.length ? ` ${pending.length}` : ''}`, find: 'Find' };
  const match = (d: Doctor) => `${d.name} ${d.specialty} ${d.location}`.toLowerCase().includes(query.trim().toLowerCase());
  const city = me.location.split(',')[0];
  const others = net.all.filter((d) => d.id !== me.id && !net.isConnected(d.id) && !pending.some((x) => x.id === d.id)).sort((a, b) => Number(b.location.startsWith(city)) - Number(a.location.startsWith(city)));
  const list = (tab === 'connected' ? net.connected : tab === 'following' ? net.following : others).filter(match);
  const resolve = (id: string, name: string, yes: boolean) => { answer(id, yes); toast(yes ? `You are now connected with ${name}` : 'Invitation declined'); };

  const action = (d: Doctor) => {
    if (tab === 'connected') return <Link to={`/app/chat/${d.id}`} className="c-btn c-btn--soft c-btn--icon" aria-label={`Message ${d.name}`}><MessageCircle size={19} /></Link>;
    if (tab === 'following') return <button type="button" className="c-btn c-btn--soft" onClick={() => net.follow(d.id)}>Unfollow</button>;
    const asked = net.asked.includes(d.id);
    return <button type="button" className={`c-btn ${asked ? 'c-btn--soft' : 'c-btn--primary'}`} aria-pressed={asked} onClick={() => net.connect(d.id)}>{asked ? 'Requested' : 'Connect'}</button>;
  };

  return (
    <div className="screen screen--wide">
      <TopBar title="My network" right={<button type="button" className="icon-btn" onClick={() => setParams({ tab: 'find' })} aria-label="Find doctors"><UserPlus size={20} /></button>} />
      <div className="screen-pad work-page">
        <nav className="tabs-row" aria-label="My network">{TABS.map((x) => <button key={x} type="button" aria-pressed={tab === x} onClick={() => { setQuery(''); setParams({ tab: x }, { replace: true }); }}>{names[x]}</button>)}</nav>
        {tab === 'invites' ? (pending.length ? (
          <ul className="person-list">
            {pending.map((r) => (
              <PersonRow key={r.id} doctor={{ ...net.all.find((d) => d.id === r.id)!, ...r }} note={`${r.mutual} mutual connections`}>
                <button type="button" className="c-btn c-btn--quiet" onClick={() => resolve(r.id, r.name, false)}>Decline</button>
                <button type="button" className="c-btn c-btn--primary" onClick={() => resolve(r.id, r.name, true)}>Accept</button>
              </PersonRow>
            ))}
          </ul>
        ) : <EmptyState icon={<UserPlus size={26} />} title="No invitations waiting" note="When a colleague asks to connect, you answer here." />) : (
          <>
            <SearchField placeholder="Name, specialty or city" value={query} onChange={setQuery} />
            {list.length ? <ul className="person-list">{list.map((d) => <PersonRow key={d.id} doctor={d} note={tab === 'following' && net.isConnected(d.id) ? 'Also connected' : undefined}>{action(d)}</PersonRow>)}</ul>
              : <EmptyState icon={<Users size={26} />} title={query ? 'No doctor by that name' : 'Nobody here yet'} note={query ? 'Try part of the name, or the specialty.' : 'Use Find to look for colleagues.'} />}
          </>
        )}
        <Link to="/app/directory" className="c-card c-link-row"><Hospital size={20} aria-hidden="true" /><span><strong>Directory</strong><small>Every hospital and department, and your own hospital</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
      </div>
    </div>
  );
};

export default Network;
