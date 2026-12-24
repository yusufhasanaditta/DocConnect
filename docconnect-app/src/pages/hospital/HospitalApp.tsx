import { Route, Routes } from 'react-router-dom';
import AppShell from '../../components/shared/AppShell';
import { commandsFromNav } from '../../components/shared/commands';
import { HOSPITAL_NAV } from '../../components/hospital/hospitalNav';
import HospitalSidebar from '../../components/hospital/HospitalSidebar';
import HospitalTabBar from '../../components/hospital/HospitalTabBar';
import HelpCenter from '../doctor/HelpCenter';
import ChangePassword from '../doctor/ChangePassword';
import Dashboard from './Dashboard';
import Jobs from './Jobs';
import JobDetail from './JobDetail';
import PostJob from './PostJob';
import Pipeline from './Pipeline';
import ApplicantProfile from './ApplicantProfile';
import UpdateStatus from './UpdateStatus';
import Interviews from './Interviews';
import ScheduleInterview from './ScheduleInterview';
import InterviewDetail from './InterviewDetail';
import LocumResponses from './LocumResponses';
import Directory from './Directory';
import FindDoctors from './FindDoctors';
import DoctorProfile from './DoctorProfile';
import TalentPool from './TalentPool';
import InviteDoctor from './InviteDoctor';
import Messages from './Messages';
import Chat from './Chat';
import Notifications from './Notifications';
import LocumBoard from './LocumBoard';
import PostLocum from './PostLocum';
import Posts from './Posts';
import CreatePost from './CreatePost';
import Analytics from './Analytics';
import Team from './Team';
import Profile from './Profile';
import EditProfile from './EditProfile';
import Departments from './Departments';
import Settings from './Settings';
import Billing from './Billing';
import LiveStatus from './LiveStatus';
import OpsRoutes from '../ops/OpsRoutes';
import CareProvider from '../../context/CareProvider';
import AlertBanner from '../../components/care/AlertBanner';
import NotFound from '../NotFound';
import { DOCTORS } from '../../data/doctorData';
import './Hospital.css';
import './HospitalDesktop.css';

/** Screens that pin their own bar to the bottom edge. Stacking the tab bar
 *  under those would give two fixed rows, so the header back button is the
 *  only navigation there. Anchored patterns, so a list keeps its tabs while
 *  its detail screen does not. */
const OWN_BOTTOM_BAR = [
  /^\/hospital\/jobs$/,
  // Anchored: /jobs/new and /jobs/:id own a bar, /jobs/:id/pipeline does not.
  /^\/hospital\/jobs\/[^/]+$/,
  /^\/hospital\/jobs\/[^/]+\/edit$/,
  /^\/hospital\/applicants\/[^/]+/,
  /^\/hospital\/doctors\/[^/]+$/,
  /^\/hospital\/interviews\/new$/,
  /^\/hospital\/interviews\/[^/]+$/,
  /^\/hospital\/interviews\/[^/]+\/edit$/,
  /^\/hospital\/chat\/[^/]+$/,
  /^\/hospital\/invite$/,
  /^\/hospital\/locum$/,
  /^\/hospital\/locum\/new$/,
  /^\/hospital\/posts$/,
  /^\/hospital\/posts\/new$/,
  /^\/hospital\/team$/,
  /^\/hospital\/profile\/edit$/,
  /^\/hospital\/departments$/,
  /^\/hospital\/settings\/password$/,
  /^\/hospital\/billing$/,
  /^\/hospital\/live$/,
];

const COMMANDS = [
  ...commandsFromNav(HOSPITAL_NAV),
  { id: 'new-job', label: 'Post a job', note: 'Action', to: '/hospital/jobs/new' },
  { id: 'new-locum', label: 'Post a locum shift', note: 'Action', to: '/hospital/locum/new' },
  { id: 'profile', label: 'Hospital profile', note: 'Page', to: '/hospital/profile' },
  { id: 'help', label: 'Help center', note: 'Page', to: '/hospital/help' },
  ...DOCTORS.map((d) => ({ id: d.id, label: d.name, note: d.specialty, to: `/hospital/doctors/${d.id}` })),
];

const HospitalApp = () => (
  <CareProvider side="hospital">
  <AlertBanner />
  <AppShell
    className="hospital-app"
    nav={HOSPITAL_NAV}
    commands={COMMANDS}
    ownBottomBar={OWN_BOTTOM_BAR}
    sidebar={(openSearch) => <HospitalSidebar onSearch={openSearch} />}
    tabBar={(openSearch) => <HospitalTabBar onSearch={openSearch} />}
    inbox={<Messages />}
  >
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="jobs" element={<Jobs />} />
      <Route path="jobs/new" element={<PostJob />} />
      <Route path="jobs/:id" element={<JobDetail />} />
      <Route path="jobs/:id/edit" element={<PostJob />} />
      <Route path="jobs/:id/pipeline" element={<Pipeline />} />
      <Route path="pipeline" element={<Pipeline />} />
      <Route path="applicants/:id" element={<ApplicantProfile />} />
      <Route path="applicants/:id/status" element={<UpdateStatus />} />
      <Route path="interviews" element={<Interviews />} />
      <Route path="interviews/new" element={<ScheduleInterview />} />
      <Route path="interviews/:id" element={<InterviewDetail />} />
      <Route path="interviews/:id/edit" element={<ScheduleInterview />} />
      <Route path="doctors" element={<FindDoctors />} />
      <Route path="doctors/:id" element={<DoctorProfile />} />
      <Route path="directory" element={<Directory />} />
      <Route path="talent-pool" element={<TalentPool />} />
      <Route path="invite" element={<InviteDoctor />} />
      <Route path="messages" element={<Messages />} />
      <Route path="chat/:id" element={<Chat />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="locum" element={<LocumBoard />} />
      <Route path="locum/new" element={<PostLocum />} />
      <Route path="locum/:id" element={<LocumResponses />} />
      <Route path="posts" element={<Posts />} />
      <Route path="posts/new" element={<CreatePost />} />
      <Route path="analytics" element={<Analytics />} />
      <Route path="team" element={<Team />} />
      <Route path="profile" element={<Profile />} />
      <Route path="profile/edit" element={<EditProfile />} />
      <Route path="departments" element={<Departments />} />
      <Route path="settings" element={<Settings />} />
      <Route path="settings/password" element={<ChangePassword />} />
      <Route path="billing" element={<Billing />} />
      <Route path="help" element={<HelpCenter />} />
      <Route path="clinic/*" element={<OpsRoutes />} />
      <Route path="live" element={<LiveStatus />} />
      <Route path="*" element={<NotFound home="/hospital" />} />
    </Routes>
  </AppShell>
  </CareProvider>
);

export default HospitalApp;
