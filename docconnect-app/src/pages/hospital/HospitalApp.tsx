import { Route, Routes, useLocation } from 'react-router-dom';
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
import '../doctor/Doctor.css';
import './Hospital.css';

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
];

const HospitalApp = () => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, '') || '/hospital';
  const showTabs = !OWN_BOTTOM_BAR.some((r) => r.test(path));

  return (
    <div className="doctor-app hospital-app">
      {/* Keyed on the path so every navigation remounts and replays the
          entrance animation instead of swapping content instantly. */}
      <div className="route-view" key={pathname}>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/new" element={<PostJob />} />
          <Route path="jobs/:id" element={<JobDetail />} />
          <Route path="jobs/:id/edit" element={<PostJob />} />
          <Route path="jobs/:id/pipeline" element={<Pipeline />} />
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
        </Routes>
      </div>

      {showTabs && <HospitalTabBar />}
    </div>
  );
};

export default HospitalApp;
