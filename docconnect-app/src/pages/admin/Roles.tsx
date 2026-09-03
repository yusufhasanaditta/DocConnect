import { useState } from 'react';
import { Check, Minus, ShieldCheck, UserPlus } from 'lucide-react';
import { Avatar } from '../../components/doctor/Primitives';
import { PageHead, Panel, Pill, Toast } from '../../components/admin/ui';
import { ADMIN_ROLES, ADMIN_TEAM, PERMISSION_MODULES, type AdminRole } from '../../data/adminData';

const LEVELS: Array<'none' | 'view' | 'manage'> = ['none', 'view', 'manage'];
const LEVEL_ICON = { none: <Minus size={12} />, view: <Check size={12} />, manage: <ShieldCheck size={12} /> };

const Roles = () => {
  const [roles, setRoles] = useState<AdminRole[]>(ADMIN_ROLES);
  const [active, setActive] = useState(ADMIN_ROLES[1].id);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const role = roles.find((r) => r.id === active)!;
  const cycle = (mod: string) => {
    if (role.name === 'Owner') { flash('Owner permissions are fixed'); return; }
    setRoles((l) => l.map((r) => {
      if (r.id !== active) return r;
      const cur = r.perms[mod];
      const next = LEVELS[(LEVELS.indexOf(cur) + 1) % LEVELS.length];
      return { ...r, perms: { ...r.perms, [mod]: next } };
    }));
  };

  return (
    <div className="ad-page">
      <PageHead
        title="Roles & Access"
        subtitle="Who on the admin team can see and do what."
        actions={<button type="button" className="ad-btn ad-btn--primary" onClick={() => flash('Invite link copied')}><UserPlus size={15} /> Invite admin</button>}
      />

      <div className="ad-cols ad-cols--1-1">
        <Panel title="Admin team">
          <div className="ad-card-list">
            {ADMIN_TEAM.map((m) => (
              <div key={m.id} className="ad-team-row">
                <Avatar src={m.avatar} name={m.name} size={38} />
                <div className="ad-team-body"><b>{m.name}</b><span>{m.role} · active {m.lastActive}</span></div>
                <Pill tone={m.twoFA ? 'green' : 'red'}>{m.twoFA ? '2FA on' : 'No 2FA'}</Pill>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Roles">
          <div className="ad-role-tabs">
            {roles.map((r) => (
              <button key={r.id} type="button" className={`ad-role-tab${active === r.id ? ' is-active' : ''}`} onClick={() => setActive(r.id)}>
                {r.name}<em>{r.members}</em>
              </button>
            ))}
          </div>
          <p className="ad-muted">Tap a cell to cycle none → view → manage.</p>
        </Panel>
      </div>

      <Panel title={`${role.name} — permission matrix`}>
        <div className="ad-scroll-x">
          <table className="dt-table ad-perm-table">
            <thead><tr><th>Module</th><th className="dt-c">Access</th></tr></thead>
            <tbody>
              {PERMISSION_MODULES.map((mod) => {
                const lvl = role.perms[mod];
                return (
                  <tr key={mod}>
                    <td className="dt-grow">{mod}</td>
                    <td className="dt-c">
                      <button type="button" className={`ad-perm ad-perm--${lvl}`} onClick={() => cycle(mod)}>
                        {LEVEL_ICON[lvl]} {lvl}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <button type="button" className="ad-btn ad-btn--primary" onClick={() => flash('Role saved')}>Save role</button>
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default Roles;
