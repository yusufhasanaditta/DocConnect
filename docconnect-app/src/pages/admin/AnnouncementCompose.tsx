import { useState } from 'react';
import { Megaphone, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DetailHead, Panel, Toast } from '../../components/admin/ui';
import { ANNOUNCE_CHANNELS, AUDIENCE_SEGMENTS } from '../../data/adminData';

const AUDIENCE_SIZE: Record<string, number> = {
  'All users': 8729, 'All doctors': 8412, 'All hospitals': 317, 'Active doctors': 5120,
  'Unverified doctors': 1204, 'Suspended accounts': 63, 'Enterprise hospitals': 18, 'Free hospitals': 203,
};

const AnnouncementCompose = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState(AUDIENCE_SEGMENTS[0]);
  const [channels, setChannels] = useState<string[]>(['Banner']);
  const [when, setWhen] = useState('');
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const toggle = (c: string) => setChannels((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));
  const ready = title.trim() && body.trim() && channels.length > 0;
  const reach = AUDIENCE_SIZE[audience] ?? 0;

  return (
    <div className="ad-page">
      <DetailHead onBack={() => navigate('/admin/announcements')} title="New announcement" subtitle="Compose and target a broadcast" />

      <div className="ad-cols ad-cols--2-1">
        <Panel title="Message">
          <label className="ad-field">
            <span>Title</span>
            <input className="ad-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Scheduled maintenance Saturday" maxLength={80} />
          </label>
          <label className="ad-field">
            <span>Body</span>
            <textarea className="ad-textarea" rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Keep it short and specific…" maxLength={400} />
          </label>
          <label className="ad-field">
            <span>Send</span>
            <select className="ad-input" value={when} onChange={(e) => setWhen(e.target.value)}>
              <option value="">Immediately</option>
              <option>In 1 hour</option>
              <option>Tonight, 2 AM</option>
              <option>Tomorrow, 9 AM</option>
            </select>
          </label>
        </Panel>

        <Panel title="Targeting">
          <label className="ad-field">
            <span>Audience</span>
            <select className="ad-input" value={audience} onChange={(e) => setAudience(e.target.value)}>
              {AUDIENCE_SEGMENTS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <p className="ad-inline-metric">Estimated reach: <b>{reach.toLocaleString()}</b></p>

          <span className="ad-field-label">Channels</span>
          <div className="ad-chip-row">
            {ANNOUNCE_CHANNELS.map((c) => (
              <button key={c} type="button" className={`ad-chip${channels.includes(c) ? ' is-on' : ''}`} onClick={() => toggle(c)}>
                {c}
              </button>
            ))}
          </div>

          <div className="ad-preview-card">
            <span className="ad-ic ad-ic--violet"><Megaphone size={14} /></span>
            <div>
              <b>{title || 'Announcement title'}</b>
              <p>{body || 'Your message preview appears here.'}</p>
            </div>
          </div>
        </Panel>
      </div>

      <div className="ad-form-actions">
        <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { flash('Saved to drafts'); }}>Save draft</button>
        <button type="button" className="ad-btn ad-btn--primary" disabled={!ready} onClick={() => { flash(when ? 'Scheduled' : 'Broadcast sent'); navigate('/admin/announcements'); }}>
          <Send size={14} /> {when ? 'Schedule' : 'Send now'}
        </button>
      </div>

      <Toast text={toast} />
    </div>
  );
};

export default AnnouncementCompose;
