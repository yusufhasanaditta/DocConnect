import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import type { Message } from '../../lib/careTypes';

interface ThreadProps {
  messages: Message[];
  /** Whose side of the conversation this is. */
  me: Message['from'];
  note: string;
  onSend: (text: string) => Promise<unknown>;
}

/** A real conversation between a patient and a doctor, used on both sides. */
const Thread = ({ messages, me, note, onSend }: ThreadProps) => {
  const { t, ago } = useLang();
  const now = useNow();
  const end = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState('');
  const count = messages.length;

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [count]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    // A failed send puts the words back instead of losing them.
    if (!(await onSend(text))) setDraft((d) => d || text);
  };

  return (
    <>
      <div className="thread" role="log" aria-label={t('Conversation', 'কথোপকথন')}>
        <p className="c-hint thread-note">{note}</p>
        {messages.map((m) => (
          <div key={m.id} className={`talk${m.from === me ? ' talk--me' : ''}`}>
            <p>{m.text}</p><small>{ago(m.at, Math.max(now, m.at))}</small>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="care-bar thread-bar" onSubmit={send}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={1000} placeholder={t('Write a message', 'বার্তা লিখুন')} aria-label={t('Message', 'বার্তা')} />
        <button type="submit" className="c-btn c-btn--primary c-btn--icon" disabled={!draft.trim()} aria-label={t('Send', 'পাঠান')}><Send size={19} /></button>
      </form>
    </>
  );
};

export default Thread;
