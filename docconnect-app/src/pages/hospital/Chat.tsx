import { useEffect, useRef, useState } from 'react';
import {
  Ban, BellOff, CheckCheck, FileText, MoreVertical, Paperclip, Send, Trash2,
  TriangleAlert, UserRound,
} from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import ReportFlow from '../../components/doctor/ReportFlow';
import { useInbox } from '../../context/selectors';
import { findDoctor } from '../../data/directoryData';
import { ME } from '../../data/doctorData';
import { APPLICANTS, HOSPITAL_CONVERSATIONS } from '../../data/hospitalData';

interface Message {
  id: string;
  from: 'me' | 'them';
  text?: string;
  time: string;
  image?: string;
  file?: { name: string; size: string };
}

const SEED: Message[] = [
  { id: 'm1', from: 'them', text: 'Thank you for considering my profile.\nI am very interested in the Consultant Cardiologist position.', time: '10:30 AM' },
  { id: 'm2', from: 'me', text: 'Thank you for applying. Your profile has been shortlisted.\nAre you available for an interview this week?', time: '10:34 AM' },
  { id: 'm3', from: 'them', text: 'Yes, Wednesday or Thursday morning would work well for me.', time: '10:36 AM' },
];

const prettySize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const Chat = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const group = state as {
    name?: string;
    role?: string;
    members?: { id: string; name: string; avatar?: string }[];
  } | null;

  const { readConversation } = useInbox('hospital');
  const [draft, setDraft] = useState('');
  const [thread, setThread] = useState<Message[]>(SEED);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const conv = HOSPITAL_CONVERSATIONS.find((c) => c.id === id);
  const doctor = id === ME.id ? { name: ME.name, avatar: ME.avatar, specialty: ME.title } : findDoctor(id);
  const applicant = APPLICANTS.find((a) => a.id === id);
  const isGroup = Boolean(group?.members?.length) || Boolean(conv?.isTeam);
  const name = conv?.name ?? doctor?.name ?? applicant?.name ?? group?.name ?? 'Conversation';
  const role = conv?.role ?? doctor?.specialty ?? applicant?.specialty ?? group?.role
    ?? (group?.members ? `${group.members.length} members` : '');
  const avatar = conv?.avatar || doctor?.avatar || applicant?.avatar;
  const canOpenProfile = Boolean(doctor || applicant) && !conv?.isTeam;

  const openProfile = () => {
    if (!id || !canOpenProfile) return;
    navigate(doctor ? `/hospital/doctors/${id}` : `/hospital/applicants/${id}`);
  };

  useEffect(() => {
    if (id) readConversation(id);
  }, [id, readConversation]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [thread]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setThread((t) => [...t, { id: `m${t.length + 1}`, from: 'me', text, time: 'Now' }]);
    setDraft('');
  };

  const onFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    setThread((t) => [
      ...t,
      {
        id: `m${t.length + 1}`,
        from: 'me',
        time: 'Now',
        ...(isImage
          ? { image: URL.createObjectURL(file) }
          : { file: { name: file.name, size: prettySize(file.size) } }),
      },
    ]);
  };

  return (
    <>
      <div className="screen" style={{ display: 'flex', flexDirection: 'column' }}>
        <TopBar
          title={name}
          subtitle={muted ? `${role}, muted` : role}
          avatar={{ src: avatar, name, hospital: isGroup }}
          onTitleClick={canOpenProfile ? openProfile : undefined}
          right={
            <button
              type="button"
              className="icon-btn"
              aria-label="Conversation options"
              onClick={() => setMenuOpen(true)}
            >
              <MoreVertical size={19} />
            </button>
          }
        />

        <div className="screen-pad chat-thread">
          <span className="chat-day">Today</span>
          {thread.map((m) => (
            <div key={m.id} className={`msg msg--${m.from}`}>
              {m.image ? (
                <img src={m.image} alt="Shared attachment" className={`bubble bubble--${m.from} bubble-img`} />
              ) : m.file ? (
                <span className={`bubble bubble--${m.from} bubble-file`}>
                  <FileText size={20} aria-hidden="true" />
                  <span className="bubble-file-body">
                    <span className="bubble-file-name">{m.file.name}</span>
                    <span className="bubble-file-size">{m.file.size}</span>
                  </span>
                </span>
              ) : (
                <div className={`bubble bubble--${m.from}`}>{m.text}</div>
              )}
              <span className="msg-meta">
                {m.time}
                {m.from === 'me' ? <CheckCheck size={13} className="msg-tick" aria-label="Delivered" /> : null}
              </span>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </div>

      {blocked ? (
        <div className="composer composer--blocked">
          You blocked {name}.{' '}
          <button type="button" className="link-btn" onClick={() => setBlocked(false)}>Unblock</button>
        </div>
      ) : (
        <form className="composer" onSubmit={send}>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,application/pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
            style={{ display: 'none' }}
            onChange={onFilePicked}
          />
          <button
            type="button"
            className="icon-btn"
            aria-label="Attach a file"
            onClick={() => fileRef.current?.click()}
          >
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
      )}

      {menuOpen && (
        <Sheet title={name} onClose={() => setMenuOpen(false)}>
          {canOpenProfile && (
            <button type="button" className="settings-row" onClick={() => { setMenuOpen(false); openProfile(); }}>
              <UserRound size={18} aria-hidden="true" />
              <span>View profile</span>
            </button>
          )}
          <button type="button" className="settings-row" onClick={() => { setMuted((v) => !v); setMenuOpen(false); }}>
            <BellOff size={18} aria-hidden="true" />
            <span>{muted ? 'Unmute notifications' : 'Mute notifications'}</span>
          </button>
          <button type="button" className="settings-row" onClick={() => { setThread([]); setMenuOpen(false); }}>
            <Trash2 size={18} aria-hidden="true" />
            <span>Clear chat</span>
          </button>
          {!isGroup && (
            <button type="button" className="settings-row" onClick={() => { setBlocked((v) => !v); setMenuOpen(false); }}>
              <Ban size={18} aria-hidden="true" />
              <span>{blocked ? `Unblock ${name}` : `Block ${name}`}</span>
            </button>
          )}
          <button
            type="button"
            className="settings-row settings-row--danger"
            onClick={() => { setMenuOpen(false); setReporting(true); }}
          >
            <TriangleAlert size={18} aria-hidden="true" />
            <span>Report</span>
          </button>
        </Sheet>
      )}

      {reporting && <ReportFlow doctorName={name} onClose={() => setReporting(false)} />}
    </>
  );
};

export default Chat;
