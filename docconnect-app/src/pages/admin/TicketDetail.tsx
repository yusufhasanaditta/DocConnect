import { useState } from 'react';
import { Send } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { DetailHead, KeyVal, NotFound, Panel, Pill, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { CANNED_REPLIES, TICKETS, type Ticket, type TicketStatus } from '../../data/adminData';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const found = TICKETS.find((t) => t.id === id);
  const [ticket, setTicket] = useState<Ticket | undefined>(found);
  const [reply, setReply] = useState('');
  const [toast, setToast] = useState('');

  if (!ticket) return <NotFound what="Ticket" />;
  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const setStatus = (s: TicketStatus) => { setTicket((t) => (t ? { ...t, status: s } : t)); flash(`Marked ${s}`); };

  const send = () => {
    if (!reply.trim() || !ticket) return;
    setTicket({ ...ticket, messages: [...ticket.messages, { from: 'agent', text: reply, time: 'just now' }], status: 'Pending' });
    setReply('');
    flash('Reply sent');
  };

  return (
    <div className="ad-page">
      <DetailHead
        onBack={() => navigate('/admin/support')}
        avatar={<Avatar src={ticket.avatar} name={ticket.requester} size={48} />}
        title={ticket.subject}
        subtitle={`${ticket.id} · ${ticket.requester} · updated ${ticket.updated}`}
        badges={<><Pill tone={toneFor(ticket.priority)}>{ticket.priority}</Pill><Pill tone={toneFor(ticket.status)}>{ticket.status}</Pill><Pill tone={ticket.slaHrs < 0 ? 'red' : 'slate'}>{ticket.slaHrs}h SLA</Pill></>}
        actions={
          <>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { setTicket({ ...ticket, assignee: 'You' }); flash('Assigned to you'); }}>Assign to me</button>
            {ticket.status !== 'Solved'
              ? <button type="button" className="ad-btn ad-btn--primary" onClick={() => setStatus('Solved')}>Mark solved</button>
              : <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setStatus('Open')}>Reopen</button>}
          </>
        }
      />

      <div className="ad-cols ad-cols--2-1">
        <Panel title="Conversation">
          <div className="ad-thread">
            {ticket.messages.map((m, i) => (
              <div key={i} className={`ad-msg ad-msg--${m.from}`}>
                <p>{m.text}</p>
                <span>{m.from === 'agent' ? 'Support' : ticket.requester} · {m.time}</span>
              </div>
            ))}
          </div>
          <div className="ad-canned">
            {CANNED_REPLIES.map((c) => (
              <button key={c} type="button" onClick={() => setReply(c)}>{c.slice(0, 42)}…</button>
            ))}
          </div>
          <div className="ad-reply">
            <textarea className="ad-textarea" rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a reply…" />
            <button type="button" className="ad-btn ad-btn--primary" disabled={!reply.trim()} onClick={send}><Send size={14} /> Send</button>
          </div>
        </Panel>
        <Panel title="Requester">
          <KeyVal rows={[
            ['Name', ticket.requester],
            ['Type', ticket.type],
            ['Priority', ticket.priority],
            ['Assignee', ticket.assignee],
            ['SLA', `${ticket.slaHrs}h`],
            ['Status', ticket.status],
          ]} />
          <button type="button" className="ad-btn ad-btn--ghost ad-w-full" onClick={() => navigate('/admin/doctors')}>Open account</button>
        </Panel>
      </div>

      <Toast text={toast} />
    </div>
  );
};

export default TicketDetail;
