import { useState } from 'react';
import { Check, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { Avatar, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { TEAM } from '../../data/hospitalData';

const ACCESS_TONE: Record<string, string> = { Admin: 'accent', Editor: 'info', Viewer: 'muted' };

const ROLES = [
  { id: 'Admin', note: 'Full access, including billing and team management' },
  { id: 'Editor', note: 'Post jobs, manage applicants and reply to messages' },
  { id: 'Viewer', note: 'Read-only access to jobs and applicants' },
];

const Team = () => {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Editor');

  return (
    <>
      <div className="screen">
        <TopBar
          title="Team Members"
          subtitle={`${TEAM.length} people`}
          right={
            <button type="button" className="text-link" onClick={() => setInviteOpen(true)}>
              <UserPlus size={15} aria-hidden="true" /> Invite
            </button>
          }
        />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <SectionHeader title="People with access" />
          <div className="card-list">
            {TEAM.map((t) => (
              <article key={t.id} className="team-row">
                <Avatar src={t.avatar} name={t.name} size={44} />
                <div className="team-body">
                  <p className="team-name">{t.name}</p>
                  <p className="team-role">{t.role}</p>
                </div>
                <Tag tone={ACCESS_TONE[t.access]}>{t.access}</Tag>
              </article>
            ))}
          </div>

          <SectionHeader title="What each role can do" />
          <div className="card" style={{ padding: '4px 14px' }}>
            {ROLES.map((r) => (
              <div key={r.id} className="spec-row">
                <ShieldCheck size={17} aria-hidden="true" />
                <span className="spec-label">
                  <strong style={{ color: 'var(--text-primary)' }}>{r.id}</strong> — {r.note}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-primary" onClick={() => setInviteOpen(true)}>
          <UserPlus size={17} aria-hidden="true" /> Invite Team Member
        </button>
      </div>

      {inviteOpen && (
        <Sheet
          title="Invite team member"
          onClose={() => setInviteOpen(false)}
          footer={
            <button
              type="button"
              className="btn-primary"
              disabled={!email.includes('@')}
              onClick={() => { setInviteOpen(false); setEmail(''); }}
            >
              <Mail size={17} aria-hidden="true" /> Send Invitation
            </button>
          }
        >
          <div className="form-group">
            <label className="form-label" htmlFor="tm-email">Work email</label>
            <input
              id="tm-email"
              type="email"
              className="form-input"
              placeholder="name@hospital.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <SectionHeader title="Access level" />
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`option-card${role === r.id ? ' is-selected' : ''}`}
              onClick={() => setRole(r.id)}
              aria-pressed={role === r.id}
            >
              <span className="option-body">
                <span className="option-name">{r.id}</span>
                <span className="option-note">{r.note}</span>
              </span>
              <span className="option-mark">{role === r.id ? <Check size={13} strokeWidth={3} /> : null}</span>
            </button>
          ))}
        </Sheet>
      )}
    </>
  );
};

export default Team;
