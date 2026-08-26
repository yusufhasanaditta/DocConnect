import { useState } from 'react';
import { CheckCheck, MoreVertical, Paperclip, Send } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import { CHAT_THREAD, CONVERSATIONS, DOCTORS } from '../../data/doctorData';

const Chat = () => {
  const { id } = useParams();
  const [draft, setDraft] = useState('');
  const [thread, setThread] = useState(CHAT_THREAD);

  const conv = CONVERSATIONS.find((c) => c.id === id);
  const doctor = DOCTORS.find((d) => d.id === id);
  const name = conv?.name ?? doctor?.name ?? 'Conversation';
  const role = conv?.role ?? doctor?.specialty ?? '';
  const avatar = conv?.avatar || doctor?.avatar;
  const isHospital = Boolean(conv?.isHospital);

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
            <button type="button" className="icon-btn" aria-label="Conversation options">
              <MoreVertical size={19} />
            </button>
          }
        />

        <div className="screen-pad" style={{ paddingTop: 12, display: 'flex', flexDirection: 'column' }}>
          <span className="chat-day">Today</span>
          {thread.map((m) => (
            <div key={m.id} className={`bubble bubble--${m.from}`}>
              {m.text}
              <span className="bubble-time">
                {m.time}
                {m.from === 'me' ? <CheckCheck size={13} style={{ marginLeft: 4, verticalAlign: -2 }} aria-label="Delivered" /> : null}
              </span>
            </div>
          ))}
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
