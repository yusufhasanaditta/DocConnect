import { useState } from 'react';
import { Database, Download, Globe, KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHead, Panel, Toast } from '../../components/admin/ui';

const ToggleRow = ({
  label, note, on, onToggle,
}: { label: string; note: string; on: boolean; onToggle: () => void }) => (
  <div className="ad-set-row">
    <div><b>{label}</b><span>{note}</span></div>
    <button type="button" className={`ad-switch${on ? ' is-on' : ''}`} onClick={onToggle} aria-pressed={on} aria-label={label} />
  </div>
);

const AdminSettings = () => {
  const navigate = useNavigate();
  const [maintenance, setMaintenance] = useState(false);
  const [signups, setSignups] = useState(true);
  const [autoHide, setAutoHide] = useState(true);
  const [toast, setToast] = useState('');
  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };

  return (
    <div className="ad-page">
      <PageHead title="Console Settings" subtitle="Platform-wide controls and admin account." />

      <div className="ad-cols ad-cols--1-1">
        <Panel title="Platform">
          <ToggleRow label="Maintenance mode" note="Doctors & hospitals see a downtime page; console stays up." on={maintenance} onToggle={() => { setMaintenance((v) => !v); flash(maintenance ? 'Platform live' : 'Maintenance ON'); }} />
          <ToggleRow label="Allow new signups" note="Turn off to freeze registration during an incident." on={signups} onToggle={() => { setSignups((v) => !v); flash('Updated'); }} />
          <ToggleRow label="Auto-hide reported content" note="Hide a post automatically once it hits 4 reports." on={autoHide} onToggle={() => { setAutoHide((v) => !v); flash('Updated'); }} />
          {maintenance && <p className="ad-warn-note"><ShieldAlert size={13} /> Maintenance mode is active.</p>}
        </Panel>

        <Panel title="Data & security">
          <button type="button" className="ad-set-link" onClick={() => flash('Export queued — you will get an email')}>
            <Download size={16} /> <span><b>Export platform data</b><em>Full CSV bundle of users, hospitals, jobs</em></span>
          </button>
          <button type="button" className="ad-set-link" onClick={() => flash('Backup started')}>
            <Database size={16} /> <span><b>Run manual backup</b><em>Last automatic backup: 2 hrs ago</em></span>
          </button>
          <button type="button" className="ad-set-link" onClick={() => flash('New key generated')}>
            <KeyRound size={16} /> <span><b>Rotate API keys</b><em>Invalidates existing integration tokens</em></span>
          </button>
          <button type="button" className="ad-set-link" onClick={() => navigate('/admin/roles')}>
            <Globe size={16} /> <span><b>Manage admin access</b><em>Roles, 2FA and audit</em></span>
          </button>
        </Panel>
      </div>

      <Panel title="Your admin account">
        <div className="ad-me-card">
          <span className="ad-me-avatar ad-me-avatar--lg">SA</span>
          <div><b>Super Admin</b><span>Owner · full access · 2FA enabled</span></div>
          <button type="button" className="ad-btn ad-btn--danger" onClick={() => navigate('/')}><LogOut size={14} /> Sign out</button>
        </div>
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default AdminSettings;
