import { useState } from 'react';
import {
  Bell, Bookmark, ChevronRight, CircleHelp, FileText, Lock, LogOut, Mail, ShieldCheck, User,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, TopBar, Verified } from '../../components/doctor/Primitives';
import { ME } from '../../data/doctorData';

const Settings = () => {
  const navigate = useNavigate();
  const [pushOn, setPushOn] = useState(true);
  const [emailOn, setEmailOn] = useState(false);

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
          <Avatar src={ME.avatar} name={ME.name} size={50} />
          <span style={{ flex: 1, textAlign: 'left' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15, fontWeight: 700 }}>
              {ME.name}
              <Verified size={15} />
            </span>
            <span style={{ display: 'block', fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 400 }}>
              {ME.title} &middot; BMDC {ME.bmdc}
            </span>
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>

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
        <button type="button" className="settings-row" onClick={() => setPushOn(!pushOn)} aria-pressed={pushOn}>
          <Bell size={18} aria-hidden="true" />
          <span>Push Notifications</span>
          <span className={`toggle${pushOn ? ' is-on' : ''}`} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => setEmailOn(!emailOn)} aria-pressed={emailOn}>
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
