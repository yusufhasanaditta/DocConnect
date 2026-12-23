import { useState } from 'react';
import {
  Building2, CalendarDays, Check, Clock, Mail, MessageCircle, Phone,
  ShieldCheck, Trash2, UserPlus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { TEAM, type TeamMember } from '../../data/hospitalData';

const ACCESS_TONE: Record<string, string> = { Admin: 'accent', Editor: 'info', Viewer: 'muted' };

const ROLES = [
  { id: 'Admin', note: 'Full access, including billing and team management' },
  { id: 'Editor', note: 'Post jobs, manage applicants and reply to messages' },
  { id: 'Viewer', note: 'Read-only access to jobs and applicants' },
];

const Team = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState<TeamMember[]>(TEAM);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Editor');
  const [viewId, setViewId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState(false);

  const viewing = members.find((m) => m.id === viewId) ?? null;

  const setMemberAccess = (id: string, access: TeamMember['access']) =>
    setMembers((list) => list.map((m) => (m.id === id ? { ...m, access } : m)));

  const removeMember = (id: string) => {
    setMembers((list) => list.filter((m) => m.id !== id));
    setViewId(null);
  };

  return (
    <>
      <div className="screen screen--wide">
        <TopBar
          title="Team Members"
          subtitle={`${members.length} people`}
          right={
            <button type="button" className="text-link" onClick={() => setInviteOpen(true)}>
              <UserPlus size={15} aria-hidden="true" /> Invite
            </button>
          }
        />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <SectionHeader title="People with access" />
          <div className="card-list">
            {members.map((t) => (
              <button
                key={t.id}
                type="button"
                className="team-row"
                onClick={() => { setViewId(t.id); setEditRole(false); }}
              >
                <Avatar src={t.avatar} name={t.name} size={44} />
                <div className="team-body">
                  <p className="team-name">{t.name}</p>
                  <p className="team-role">{t.role} &middot; {t.department}</p>
                </div>
                <Tag tone={ACCESS_TONE[t.access]}>{t.access}</Tag>
              </button>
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

      {viewing && (
        <Sheet
          title="Team member"
          onClose={() => setViewId(null)}
          footer={
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn-outline-gray"
                style={{ flex: 1 }}
                onClick={() => { setViewId(null); navigate(`/hospital/chat/${viewing.id}`); }}
              >
                <MessageCircle size={16} aria-hidden="true" /> Message
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={() => setEditRole((v) => !v)}
              >
                {editRole ? 'Close roles' : 'Change role'}
              </button>
            </div>
          }
        >
          <div className="team-profile-head">
            <Avatar src={viewing.avatar} name={viewing.name} size={64} />
            <p className="team-profile-name">{viewing.name}</p>
            <p className="team-profile-role">{viewing.role}</p>
            <Tag tone={ACCESS_TONE[viewing.access]}>{viewing.access} access</Tag>
          </div>

          <p className="prose" style={{ marginTop: 4 }}>{viewing.bio}</p>

          <div className="spec-grid card" style={{ padding: '2px 14px', marginTop: 12 }}>
            <div className="spec-row">
              <Building2 size={16} aria-hidden="true" />
              <span className="spec-label">Department</span>
              <span className="spec-value">{viewing.department}</span>
            </div>
            <div className="spec-row">
              <Mail size={16} aria-hidden="true" />
              <span className="spec-label">Email</span>
              <span className="spec-value">{viewing.email}</span>
            </div>
            <div className="spec-row">
              <Phone size={16} aria-hidden="true" />
              <span className="spec-label">Phone</span>
              <span className="spec-value">{viewing.phone}</span>
            </div>
            <div className="spec-row">
              <CalendarDays size={16} aria-hidden="true" />
              <span className="spec-label">Joined</span>
              <span className="spec-value">{viewing.joined}</span>
            </div>
            <div className="spec-row">
              <Clock size={16} aria-hidden="true" />
              <span className="spec-label">Last active</span>
              <span className="spec-value">{viewing.lastActive}</span>
            </div>
          </div>

          {editRole && (
            <>
              <SectionHeader title="Access level" />
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`option-card${viewing.access === r.id ? ' is-selected' : ''}`}
                  onClick={() => setMemberAccess(viewing.id, r.id as TeamMember['access'])}
                  aria-pressed={viewing.access === r.id}
                >
                  <span className="option-body">
                    <span className="option-name">{r.id}</span>
                    <span className="option-note">{r.note}</span>
                  </span>
                  <span className="option-mark">{viewing.access === r.id ? <Check size={13} strokeWidth={3} /> : null}</span>
                </button>
              ))}
            </>
          )}

          <button
            type="button"
            className="settings-row settings-row--danger"
            style={{ marginTop: 14 }}
            onClick={() => removeMember(viewing.id)}
          >
            <Trash2 size={18} aria-hidden="true" />
            <span>Remove from team</span>
          </button>
        </Sheet>
      )}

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
