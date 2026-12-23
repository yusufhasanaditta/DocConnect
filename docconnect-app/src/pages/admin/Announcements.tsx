import { useState } from 'react';
import { Megaphone, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ANNOUNCEMENTS, type Announcement } from '../../data/adminData';

const SCOPES = ['All', 'Sent', 'Scheduled', 'Draft'] as const;

const Announcements = () => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');
  const [list, setList] = useState<Announcement[]>(ANNOUNCEMENTS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const shown = scope === 'All' ? list : list.filter((a) => a.status === scope);
  const sent = list.filter((a) => a.status === 'Sent');
  const avgOpen = sent.length ? (sent.reduce((s, a) => s + a.openRate, 0) / sent.length).toFixed(1) : '0';

  return (
    <div className="ad-page">
      <PageHead
        title="Announcements"
        subtitle="Broadcast to doctors and hospitals across banner, email and push."
        actions={<button type="button" className="ad-btn ad-btn--primary" onClick={() => navigate('/admin/announcements/new')}><Plus size={15} /> New announcement</button>}
      />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Sent" value={String(sent.length)} tint="green" />
        <StatCard label="Scheduled" value={String(list.filter((a) => a.status === 'Scheduled').length)} tint="amber" />
        <StatCard label="Avg open rate" value={`${avgOpen}%`} tint="blue" />
        <StatCard label="Total reach" value={sent.reduce((s, a) => s + a.reach, 0).toLocaleString()} tint="violet" />
      </div>

      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <div className="ad-card-list">
          {shown.map((a) => (
            <article key={a.id} className="ad-announce">
              <div className="ad-announce-top">
                <span className="ad-ic ad-ic--violet"><Megaphone size={15} /></span>
                <div className="ad-announce-body">
                  <b>{a.title}</b>
                  <p>{a.body}</p>
                  <span className="ad-announce-meta">
                    {a.audience} · {a.channels.join(', ')} · {a.when}
                  </span>
                </div>
                <Pill tone={toneFor(a.status)}>{a.status}</Pill>
              </div>
              {a.status === 'Sent' && (
                <div className="ad-announce-stats">
                  <span><b>{a.reach.toLocaleString()}</b> reach</span>
                  <span><b>{a.openRate}%</b> open</span>
                  <span><b>{a.clickRate}%</b> click</span>
                </div>
              )}
              <div className="ad-announce-actions">
                {a.status === 'Draft' && <button type="button" className="ad-btn ad-btn--primary" onClick={() => { setList((l) => l.map((x) => (x.id === a.id ? { ...x, status: 'Sent', when: 'just now' } : x))); flash('Announcement sent'); }}>Send now</button>}
                {a.status === 'Scheduled' && <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { setList((l) => l.map((x) => (x.id === a.id ? { ...x, status: 'Draft', when: '—' } : x))); flash('Moved to drafts'); }}>Unschedule</button>}
                <button type="button" className="ad-btn ad-btn--ghost" onClick={() => navigate('/admin/announcements/new')}>Duplicate</button>
              </div>
            </article>
          ))}
        </div>
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default Announcements;
