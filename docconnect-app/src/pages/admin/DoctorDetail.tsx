import { useState } from 'react';
import {
  Ban, BadgeCheck, CircleCheck, KeyRound, Mail, MessageSquare, ShieldAlert, Trash2,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { BarsV } from '../../components/admin/Charts';
import {
  DetailHead, KeyVal, NotFound, Panel, Pill, Tabs, Timeline, Toast,
} from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import {
  ADMIN_ACTIVITY, ADMIN_POSTS, ADMIN_REPORTS, ADMIN_USERS, type AccountStatus, type AdminUser,
} from '../../data/adminData';

const TABS = ['Overview', 'Activity', 'Content', 'Reports', 'Admin actions'];

const DoctorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const found = ADMIN_USERS.find((u) => u.id === id);
  const [user, setUser] = useState<AdminUser | undefined>(found);
  const [tab, setTab] = useState('Overview');
  const [toast, setToast] = useState('');
  const [notes, setNotes] = useState('');

  if (!user) return <NotFound what="Doctor" />;

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const set = (next: Partial<AdminUser>) => setUser((u) => (u ? { ...u, ...next } : u));
  const status = (s: AccountStatus, m: string) => { set({ status: s }); flash(m); };

  const posts = ADMIN_POSTS.slice(0, 3);
  const reports = ADMIN_REPORTS.filter((r) => r.target === user.name).slice(0, 4);
  const acts = ADMIN_ACTIVITY.filter((_, i) => i % 5 === 0).slice(0, 6);

  return (
    <div className="ad-page">
      <DetailHead
        onBack={() => navigate('/admin/network/doctors')}
        avatar={<Avatar src={user.avatar} name={user.name} size={52} />}
        title={<>{user.name} {user.verified && <BadgeCheck size={16} className="dt-verified" aria-label="verified" />}</>}
        subtitle={`${user.specialty} · ${user.city} · ${user.bmdc}`}
        badges={
          <>
            <Pill tone={toneFor(user.status)}>{user.status}</Pill>
            <Pill tone={user.verified ? 'green' : 'amber'}>{user.verified ? 'BMDC verified' : 'Unverified'}</Pill>
            <Pill tone={user.riskScore >= 55 ? 'red' : user.riskScore >= 30 ? 'amber' : 'slate'}>Risk {user.riskScore}</Pill>
          </>
        }
        actions={
          <>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => flash('Message sent')}>
              <MessageSquare size={14} /> Message
            </button>
            {user.status === 'Suspended'
              ? <button type="button" className="ad-btn ad-btn--primary" onClick={() => status('Active', 'Reactivated')}><CircleCheck size={14} /> Reactivate</button>
              : <button type="button" className="ad-btn ad-btn--danger" onClick={() => status('Suspended', 'Suspended')}><Ban size={14} /> Suspend</button>}
          </>
        }
      />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'Overview' && (
        <div className="ad-cols ad-cols--1-1">
          <Panel title="Profile">
            <KeyVal rows={[
              ['Email', user.email],
              ['Phone', user.phone],
              ['BMDC', user.bmdc],
              ['Division', user.city],
              ['Joined', user.joined],
              ['Last active', user.lastActive],
              ['Plan', user.plan],
              ['Connections', user.connections.toLocaleString()],
            ]} />
          </Panel>
          <Panel title="Engagement (30 days)">
            <BarsV data={user.activity30} tone="blue" height={120} />
            <div className="ad-grid ad-grid--stats" style={{ marginTop: 12 }}>
              <div className="ad-mini-stat"><b>{user.posts}</b><span>Posts</span></div>
              <div className="ad-mini-stat"><b>{user.applications}</b><span>Applications</span></div>
              <div className="ad-mini-stat"><b>{user.reports}</b><span>Reports</span></div>
            </div>
          </Panel>
        </div>
      )}

      {tab === 'Activity' && (
        <Panel title="Recent activity">
          <Timeline items={acts.map((a) => ({
            icon: <ShieldAlert size={13} aria-hidden="true" />, tone: 'slate',
            text: <><b>{a.actor}</b> {a.action} this account</>, time: a.time,
          }))} />
        </Panel>
      )}

      {tab === 'Content' && (
        <Panel title="Posts by this doctor">
          <ul className="ad-mini-list">
            {posts.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => navigate(`/admin/content/${p.id}`)}>
                  <span className="ad-mini-body"><b>{p.excerpt.slice(0, 60)}…</b><em>{p.likes} likes · {p.comments} comments · {p.date}</em></span>
                  <Pill tone={toneFor(p.status)}>{p.status}</Pill>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {tab === 'Reports' && (
        <Panel title={`Reports against this doctor (${reports.length})`}>
          {reports.length ? (
            <ul className="ad-mini-list">
              {reports.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => navigate(`/admin/moderation/${r.id}`)}>
                    <span className="ad-mini-body"><b>{r.category}</b><em>{r.detail}</em></span>
                    <Pill tone={toneFor(r.severity)}>{r.severity}</Pill>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="ad-muted">No reports on file.</p>}
        </Panel>
      )}

      {tab === 'Admin actions' && (
        <div className="ad-cols ad-cols--1-1">
          <Panel title="Account controls">
            <div className="ad-action-grid">
              {!user.verified && <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { set({ verified: true, status: 'Active' }); flash('Verified'); }}><BadgeCheck size={14} /> Verify BMDC</button>}
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => flash('Password reset email sent')}><KeyRound size={14} /> Reset password</button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => flash('Verification email sent')}><Mail size={14} /> Resend verification</button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { set({ riskScore: 0 }); flash('Risk cleared'); }}><ShieldAlert size={14} /> Clear risk flag</button>
            </div>
            <button type="button" className="ad-btn ad-btn--danger ad-w-full" onClick={() => { navigate('/admin/network/doctors'); }}>
              <Trash2 size={14} /> Delete account permanently
            </button>
          </Panel>
          <Panel title="Internal notes">
            <textarea className="ad-textarea" rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add a note for other admins…" />
            <button type="button" className="ad-btn ad-btn--primary" onClick={() => flash('Note saved')} disabled={!notes.trim()}>Save note</button>
          </Panel>
        </div>
      )}

      <Toast text={toast} />
    </div>
  );
};

export default DoctorDetail;
