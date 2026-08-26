import { useEffect, useRef, useState } from 'react';
import { CheckCheck, MoreVertical, Paperclip, Phone, Send } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import { CHAT_THREAD, CONVERSATIONS, DOCTORS } from '../../data/doctorData';

const Chat = () => {
  const { id } = useParams();
  const [draft, setDraft] = useState('');
  const [thread, setThread] = useState(CHAT_THREAD);
  const endRef = useRef<HTMLDivElement>(null);

  const conv = CONVERSATIONS.find((c) => c.id === id);
  const doctor = DOCTORS.find((d) => d.id === id);
  const name = conv?.name ?? doctor?.name ?? 'Conversation';
  const role = conv?.role ?? doctor?.specialty ?? '';
  const avatar = conv?.avatar || doctor?.avatar;
  const isHospital = Boolean(conv?.isHospital);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [thread]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setThread([...thread, { id: `m${thread.length + 1}`, from: 'me', text, time: 'Now' }]);
    setDraft('');
  };

  return (
    <>
      <div className="screen" style={{ display: 'flex', flexDirection: 'column' }}>
        <TopBar
          title={name}
          subtitle={role}
          avatar={{ src: avatar, name, hospital: isHospital }}
          right={
            <>
              <button type="button" className="icon-btn" aria-label="Call">
                <Phone size={18} />
              </button>
              <button type="button" className="icon-btn" aria-label="Conversation options">
                <MoreVertical size={19} />
              </button>
            </>
          }
        />

        <div className="screen-pad chat-thread">
          <span className="chat-day">Today</span>
          {thread.map((m) => (
            /* Time and receipt sit under the bubble, not inside it, so a long
               message never has to wrap around its own metadata. */
            <div key={m.id} className={`msg msg--${m.from}`}>
              <div className={`bubble bubble--${m.from}`}>{m.text}</div>
              <span className="msg-meta">
                {m.time}
                {m.from === 'me' ? (
                  <CheckCheck size={13} className="msg-tick" aria-label="Delivered" />
                ) : null}
              </span>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </div>

      <form className="composer" onSubmit={send}>
        <button type="button" className="icon-btn" aria-label="Attach a file">
          <Paperclip size={20} />
        </button>
        <input
          className="composer-input"
          placeholder="Type a message..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Message"
        />
        <button type="submit" className="composer-send" disabled={!draft.trim()} aria-label="Send message">
          <Send size={19} />
        </button>
      </form>
    </>
  );
};

export default Chat;
