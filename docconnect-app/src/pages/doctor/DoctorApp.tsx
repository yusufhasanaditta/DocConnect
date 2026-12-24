import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from '../../components/shared/AppShell';
import { commandsFromNav } from '../../components/shared/commands';
import DoctorSidebar from '../../components/doctor/DoctorSidebar';
import { DOCTOR_NAV } from '../../components/doctor/doctorNav';
import TabBar from '../../components/doctor/TabBar';
import Home from './Home';
import Network from './Network';
import CreatePost from './CreatePost';
import Notifications from './Notifications';
import Messages from './Messages';
import Chat from './Chat';
import Discover from './Discover';
import SpotlightsList from './SpotlightsList';
import QuickActions from './QuickActions';
import DoctorProfile from './DoctorProfile';
import Jobs from './Jobs';
import JobDetail from './JobDetail';
import ApplyJob from './ApplyJob';
import MyApplications from './MyApplications';
import ApplicationDetail from './ApplicationDetail';
import MyProfile from './MyProfile';
import AvailabilityStatus from './AvailabilityStatus';
import LocumBoard from './LocumBoard';
import Schedule from './Schedule';
import CmeTracker from './CmeTracker';
import ShiftPay from './ShiftPay';
import Renewals from './Renewals';
import Settings from './Settings';
import ChangePassword from './ChangePassword';
import Directory from './Directory';
import Saved from './Saved';
import EditProfile from './EditProfile';
import Search from './Search';
import HospitalProfile from './HospitalProfile';
import StoryComposer from './StoryComposer';
import HelpCenter from './HelpCenter';
import PostInsights from './PostInsights';
import Patients from './Patients';
import PatientPage from './PatientPage';
import Chambers from './Chambers';
import Medicines from './Medicines';
import Consult from './Consult';
import LabInbox from './LabInbox';
import Practice from './Practice';
import RecordPaper from './RecordPaper';
import OpsRoutes from '../ops/OpsRoutes';
import DemoDoctor from '../../components/doctor/DemoDoctor';
import ReferralPage from './ReferralPage';
import Referrals from './Referrals';
import Safety from './Safety';
import CareProvider from '../../context/CareProvider';
import PresenceSync from '../../components/care/PresenceSync';
import NotFound from '../NotFound';
import { useOpenJobs } from '../../hooks/useJobs';
import { DOCTORS } from '../../data/doctorData';

/** Screens that pin their own bar to the bottom edge — a chat composer, a
 *  wizard footer, or an action bar like Connect / Follow / Apply. Stacking the
 *  tab bar under those gives two fixed rows at once, so on these the header's
 *  back button is the only navigation.
 *
 *  Matched as anchored patterns, not substrings: /app/jobs keeps its tabs
 *  while /app/jobs/j1 does not, and the same for /app/profile vs
 *  /app/profile/edit. */
const OWN_BOTTOM_BAR = [
  /^\/app\/chat\/[^/]+$/,
  /^\/app\/create$/,
  /^\/app\/story\/new$/,
  /^\/app\/profile\/edit$/,
  /^\/app\/settings\/password$/,
  /^\/app\/jobs\/[^/]+/,
  /^\/app\/doctor\/[^/]+$/,
  /^\/app\/hospital\/[^/]+$/,
  /^\/app\/applications\/[^/]+$/,
  /^\/app\/posts\/[^/]+\/insights$/,
];

const COMMANDS = [
  ...commandsFromNav(DOCTOR_NAV),
  { id: 'profile', label: 'My profile', note: 'Page', to: '/app/profile' },
  { id: 'applications', label: 'My applications', note: 'Page', to: '/app/applications' },
  { id: 'create', label: 'Create a post', note: 'Action', to: '/app/create' },
  { id: 'help', label: 'Help center', note: 'Page', to: '/app/help' },
  ...DOCTORS.map((d) => ({ id: d.id, label: d.name, note: d.specialty, to: `/app/doctor/${d.id}` })),
];

const Shell = () => {
  const jobs = useOpenJobs();
  return (
  <AppShell
    nav={DOCTOR_NAV}
    commands={[...COMMANDS, ...jobs.map((j) => ({ id: j.id, label: j.title, note: `Job at ${j.place}`, to: `/app/jobs/${j.id}` }))]}
    ownBottomBar={OWN_BOTTOM_BAR}
    sidebar={(openSearch) => <DoctorSidebar onSearch={openSearch} />}
    tabBar={(openSearch) => <TabBar onSearch={openSearch} />}
    inbox={<Messages />}
  >
    <DemoDoctor />
    <Routes>
      <Route index element={<Home />} />
      <Route path="network" element={<Network />} />
      <Route path="create" element={<CreatePost />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="messages" element={<Messages />} />
      <Route path="chat/:id" element={<Chat />} />
      <Route path="discover" element={<Discover />} />
      <Route path="spotlights" element={<SpotlightsList />} />
      <Route path="quick-actions" element={<QuickActions />} />
      <Route path="doctor/:id" element={<DoctorProfile />} />
      <Route path="jobs" element={<Jobs />} />
      <Route path="jobs/:id" element={<JobDetail />} />
      <Route path="jobs/:id/apply" element={<ApplyJob />} />
      <Route path="submitted" element={<Navigate to="/app/applications" replace />} />
      <Route path="applications" element={<MyApplications />} />
      <Route path="applications/:id" element={<ApplicationDetail />} />
      <Route path="profile" element={<MyProfile />} />
      <Route path="availability" element={<AvailabilityStatus />} />
      <Route path="locum" element={<LocumBoard />} />
      <Route path="schedule" element={<Schedule />} />
      <Route path="cme" element={<CmeTracker />} />
      <Route path="pay" element={<ShiftPay />} />
      <Route path="renewals" element={<Renewals />} />
      <Route path="settings" element={<Settings />} />
      <Route path="settings/password" element={<ChangePassword />} />
      <Route path="saved" element={<Saved />} />
      <Route path="profile/edit" element={<EditProfile />} />
      <Route path="connections" element={<Navigate to="/app/network" replace />} />
      <Route path="directory" element={<Directory />} />
      <Route path="search" element={<Search />} />
      <Route path="hospital/:id" element={<HospitalProfile />} />
      <Route path="story/new" element={<StoryComposer />} />
      <Route path="help" element={<HelpCenter />} />
      <Route path="insights" element={<PostInsights />} />
      <Route path="posts/:id/insights" element={<PostInsights />} />
      <Route path="patients" element={<Patients />} />
      <Route path="patients/:id" element={<PatientPage />} />
      <Route path="consult/:id" element={<Consult />} />
      <Route path="record/:kind/:id" element={<RecordPaper />} />
      <Route path="medicines" element={<Medicines />} />
      <Route path="labs" element={<LabInbox />} />
      <Route path="chambers" element={<Chambers />} />
      <Route path="practice" element={<Practice />} />
      <Route path="clinic/*" element={<OpsRoutes />} />
      <Route path="referrals" element={<Referrals />} />
      <Route path="referrals/:id" element={<ReferralPage />} />
      <Route path="safety" element={<Safety />} />
      <Route path="*" element={<NotFound home="/app" />} />
    </Routes>
  </AppShell>
  );
};

const DoctorApp = () => <CareProvider side="doctor"><PresenceSync /><Shell /></CareProvider>;

export default DoctorApp;
