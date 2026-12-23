import {
  BarChart3, Bell, Building2, ChevronRight, CircleHelp, CreditCard, FileText,
  Lock, LogOut, Mail, ShieldCheck, Stethoscope, Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, TopBar, Verified } from '../../components/doctor/Primitives';
import ThemeRow from '../../components/shared/ThemeRow';
import { useHospital, useSwitch } from '../../context/selectors';

const Settings = () => {
  const navigate = useNavigate();
  const hospital = useHospital();
  const [pushOn, togglePush] = useSwitch('hospital.push');
  const [emailOn, toggleEmail] = useSwitch('hospital.email');
  const [publicProfile, togglePublic] = useSwitch('hospital.public');

  return (
    <div className="screen">
      <TopBar title="Settings" />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <button
          type="button"
          className="settings-row"
          onClick={() => navigate('/hospital/profile')}
          style={{ padding: 14, gap: 14 }}
        >
          <Avatar src={hospital.logo} name={hospital.name} size={50} hospital />
          <span style={{ flex: 1, textAlign: 'left' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 15, fontWeight: 700 }}>
              {hospital.name}
              <Verified size={15} />
            </span>
            <span style={{ display: 'block', fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 400 }}>
              {hospital.role}, ID {hospital.id}
            </span>
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>

        <p className="settings-label">Hospital</p>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/profile/edit')}>
          <Building2 size={18} aria-hidden="true" />
          <span>Hospital Information</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/departments')}>
          <Stethoscope size={18} aria-hidden="true" />
          <span>Manage Departments</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/team')}>
          <Users size={18} aria-hidden="true" />
          <span>Team Members</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/billing')}>
          <CreditCard size={18} aria-hidden="true" />
          <span>Subscription &amp; Billing</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>

        <p className="settings-label">Recruiting</p>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/posts')}>
          <FileText size={18} aria-hidden="true" />
          <span>Hospital Posts</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/talent-pool')}>
          <Users size={18} aria-hidden="true" />
          <span>Talent Pool</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/analytics')}>
          <BarChart3 size={18} aria-hidden="true" />
          <span>Analytics &amp; Reports</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/notifications')}>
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
        <button
          type="button"
          className="settings-row"
          onClick={togglePublic}
          aria-pressed={publicProfile}
        >
          <ShieldCheck size={18} aria-hidden="true" />
          <span>Public hospital profile</span>
          <span className={`toggle${publicProfile ? ' is-on' : ''}`} aria-hidden="true" />
        </button>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/settings/password')}>
          <Lock size={18} aria-hidden="true" />
          <span>Change Password</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>

        <p className="settings-label">Support</p>
        <button type="button" className="settings-row" onClick={() => navigate('/hospital/help')}>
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
