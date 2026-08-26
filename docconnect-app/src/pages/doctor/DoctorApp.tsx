import { Route, Routes, useLocation } from 'react-router-dom';
import TabBar from '../../components/doctor/TabBar';
import Home from './Home';
import Network from './Network';
import CreatePost from './CreatePost';
import Notifications from './Notifications';
import Messages from './Messages';
import Chat from './Chat';
import Discover from './Discover';
import DoctorProfile from './DoctorProfile';
import Jobs from './Jobs';
import JobDetail from './JobDetail';
import ApplyJob from './ApplyJob';
import ApplicationSubmitted from './ApplicationSubmitted';
import MyApplications from './MyApplications';
import ApplicationDetail from './ApplicationDetail';
import MyProfile from './MyProfile';
import AvailabilityStatus from './AvailabilityStatus';
import LocumBoard from './LocumBoard';
import CmeTracker from './CmeTracker';
import Settings from './Settings';
import Saved from './Saved';
import EditProfile from './EditProfile';
import Connections from './Connections';
import Search from './Search';
import HospitalProfile from './HospitalProfile';
import StoryComposer from './StoryComposer';
import HelpCenter from './HelpCenter';
import './Doctor.css';

/** Routes that own the full height — a chat composer or a wizard footer
 *  replaces the tab bar rather than stacking on top of it. */
const FULLSCREEN = ['/app/chat/', '/app/create', '/app/apply', '/app/submitted', '/app/profile/edit', '/app/story/new'];

const DoctorApp = () => {
  const { pathname } = useLocation();
  const showTabs =
    !FULLSCREEN.some((p) => pathname.includes(p)) && !pathname.includes('/apply');

  return (
    <div className="doctor-app">
      <Routes>
        <Route index element={<Home />} />
        <Route path="network" element={<Network />} />
        <Route path="create" element={<CreatePost />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="messages" element={<Messages />} />
        <Route path="chat/:id" element={<Chat />} />
        <Route path="discover" element={<Discover />} />
        <Route path="doctor/:id" element={<DoctorProfile />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetail />} />
        <Route path="jobs/:id/apply" element={<ApplyJob />} />
        <Route path="submitted" element={<ApplicationSubmitted />} />
        <Route path="applications" element={<MyApplications />} />
        <Route path="applications/:id" element={<ApplicationDetail />} />
        <Route path="profile" element={<MyProfile />} />
        <Route path="availability" element={<AvailabilityStatus />} />
        <Route path="locum" element={<LocumBoard />} />
        <Route path="cme" element={<CmeTracker />} />
        <Route path="settings" element={<Settings />} />
        <Route path="saved" element={<Saved />} />
        <Route path="profile/edit" element={<EditProfile />} />
        <Route path="connections" element={<Connections />} />
        <Route path="search" element={<Search />} />
        <Route path="hospital/:id" element={<HospitalProfile />} />
        <Route path="story/new" element={<StoryComposer />} />
        <Route path="help" element={<HelpCenter />} />
      </Routes>

      {showTabs && <TabBar />}
    </div>
  );
};

export default DoctorApp;
