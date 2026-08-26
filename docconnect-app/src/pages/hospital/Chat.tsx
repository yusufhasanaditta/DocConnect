import { useEffect, useRef, useState } from 'react';
import { CheckCheck, MoreVertical, Paperclip, Send } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import { DOCTORS } from '../../data/doctorData';
import { APPLICANTS, HOSPITAL_CONVERSATIONS } from '../../data/hospitalData';

const SEED = [
  { id: 'm1', from: 'them' as const, text: 'Thank you for considering my profile.\nI am very interested in the Consultant Cardiologist position.', time: '10:30 AM' },
  { id: 'm2', from: 'me' as const, text: 'Thank you for applying. Your profile has been shortlisted.\nAre you available for an interview this week?', time: '10:34 AM' },
  { id: 'm3', from: 'them' as const, text: 'Yes, Wednesday or Thursday morning would work well for me.', time: '10:36 AM' },
];

const Chat = () => {
  const { id } = useParams();
  const [draft, setDraft] = useState('');
  const [thread, setThread] = useState(SEED);
  const endRef = useRef<HTMLDivElement>(null);

  const conv = HOSPITAL_CONVERSATIONS.find((c) => c.id === id);
  const doctor = DOCTORS.find((d) => d.id === id);
  const applicant = APPLICANTS.find((a) => a.id === id);
  const name = conv?.name ?? doctor?.name ?? applicant?.name ?? 'Conversation';
  const role = conv?.role ?? doctor?.specialty ?? applicant?.specialty ?? '';
  const avatar = conv?.avatar || doctor?.avatar || applicant?.avatar;
  const isTeam = Boolean(conv?.isTeam);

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
          avatar={{ src: avatar, name, hospital: isTeam }}
          right={
            <button type="button" className="icon-btn" aria-label="Conversation options">
              <MoreVertical size={19} />
            </button>
          }
        />

        <div className="screen-pad chat-thread">
          <span className="chat-day">Today</span>
          {thread.map((m) => (
            <div key={m.id} className={`msg msg--${m.from}`}>
              <div className={`bubble bubble--${m.from}`}>{m.text}</div>
              <span className="msg-meta">
                {m.time}
                {m.from === 'me' ? <CheckCheck size={13} className="msg-tick" aria-label="Delivered" /> : null}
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
