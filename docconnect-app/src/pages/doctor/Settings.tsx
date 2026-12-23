import {
  Banknote, Bell, Bookmark, CalendarDays, ChevronRight, CircleHelp, FileBadge, FileText, Lock, LogOut, Mail, ShieldCheck, User,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, TopBar, Verified } from '../../components/doctor/Primitives';
import ThemeRow from '../../components/shared/ThemeRow';
import StatusCards from '../../components/doctor/StatusCards';
import { useMe, useSwitch } from '../../context/selectors';

const Settings = () => {
  const navigate = useNavigate();
  const me = useMe();
  const [pushOn, togglePush] = useSwitch('doctor.push');
  const [emailOn, toggleEmail] = useSwitch('doctor.email');

  return (
    <div className="screen">
      <TopBar title="Settings"  />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <button
          type="button"
          className="settings-row"
          onClick={() => navigate('/app/profile')}
          style={{ padding: 14, gap: 14 }}
        >
          <Avatar src={me.avatar} name={me.name} size={50} />
          <span style={{ flex: 1, textAlign: 'left' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15, fontWeight: 700 }}>
              {me.name}
              <Verified size={15} />
            </span>
            <span style={{ display: 'block', fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 400 }}>
              {me.title} &middot; BMDC {me.bmdc}
            </span>
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>

        <p className="settings-label">Status</p>
        <StatusCards />

        <p className="settings-label">Account</p>
        <button type="button" className="settings-row" onClick={() => navigate('/app/profile/edit')}>
          <User size={18} aria-hidden="true" />
          <span>Edit Profile</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/availability')}>
          <ShieldCheck size={18} aria-hidden="true" />
          <span>Availability &amp; Privacy</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/schedule')}>
          <CalendarDays size={18} aria-hidden="true" />
          <span>Shifts &amp; Chambers</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/pay')}>
          <Banknote size={18} aria-hidden="true" />
          <span>Shift Pay</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/renewals')}>
          <FileBadge size={18} aria-hidden="true" />
          <span>Renewals</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/applications')}>
          <FileText size={18} aria-hidden="true" />
          <span>My Applications</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/app/settings/password')}>
          <Lock size={18} aria-hidden="true" />
          <span>Change Password</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>

        <button type="button" className="settings-row" onClick={() => navigate('/app/saved')}>
          <Bookmark size={18} aria-hidden="true" />
          <span>Saved Items</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>

        <button type="button" className="settings-row" onClick={() => navigate('/app/notifications')}>
          <Bell size={18} aria-hidden="true" />
          <span>Notifications</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>

        <p className="settings-label">Preferences</p>
        <ThemeRow />
        <button type="button" className="settings-row" onClick={togglePush} aria-pressed={pushOn}>
          <Bell size={18} aria-hidden="true" />
          <span>Push Notifications</span>
          <span className={`toggle${pushOn ? ' is-on' : ''}`} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={toggleEmail} aria-pressed={emailOn}>
          <Mail size={18} aria-hidden="true" />
          <span>Email Digest</span>
          <span className={`toggle${emailOn ? ' is-on' : ''}`} aria-hidden="true" />
        </button>

        <p className="settings-label">Support</p>
        <button type="button" className="settings-row" onClick={() => navigate('/app/help')}>
          <CircleHelp size={18} aria-hidden="true" />
          <span>Help Center</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>

        <div style={{ marginTop: 20 }}>
          <button type="button" className="settings-row settings-row--danger" onClick={() => navigate('/')}>
            <LogOut size={18} aria-hidden="true" /> Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
