import { Route, Routes } from 'react-router-dom';
import AdminGate from '../../components/admin/AdminGate';
import AdminShell from '../../components/admin/AdminShell';
import Overview from './Overview';
import Analytics from './Analytics';
import Doctors from './Doctors';
import DoctorDetail from './DoctorDetail';
import Hospitals from './Hospitals';
import Medicines from './Medicines';
import Tenants from './Tenants';
import HospitalDetail from './HospitalDetail';
import Jobs from './Jobs';
import JobDetail from './JobDetail';
import Content from './Content';
import ContentDetail from './ContentDetail';
import Moderation from './Moderation';
import ReportDetail from './ReportDetail';
import Verifications from './Verifications';
import VerificationDetail from './VerificationDetail';
import Revenue from './Revenue';
import Announcements from './Announcements';
import AnnouncementCompose from './AnnouncementCompose';
import Support from './Support';
import TicketDetail from './TicketDetail';
import Risk from './Risk';
import Health from './Health';
import Experiments from './Experiments';
import Activity from './Activity';
import Roles from './Roles';
import SmsAdmin from './SmsAdmin';
import AdminSettings from './AdminSettings';
import './Admin.css';

const AdminApp = () => (
  <AdminGate><AdminShell>
    <Routes>
      <Route index element={<Overview />} />
      <Route path="analytics" element={<Analytics />} />
      <Route path="doctors" element={<Doctors />} />
      <Route path="doctors/:id" element={<DoctorDetail />} />
      <Route path="hospitals" element={<Hospitals />} />
      <Route path="medicines" element={<Medicines />} />
      <Route path="tenants" element={<Tenants />} />
      <Route path="hospitals/:id" element={<HospitalDetail />} />
      <Route path="jobs" element={<Jobs />} />
      <Route path="jobs/:id" element={<JobDetail />} />
      <Route path="content" element={<Content />} />
      <Route path="content/:id" element={<ContentDetail />} />
      <Route path="moderation" element={<Moderation />} />
      <Route path="moderation/:id" element={<ReportDetail />} />
      <Route path="verifications" element={<Verifications />} />
      <Route path="verifications/:id" element={<VerificationDetail />} />
      <Route path="revenue" element={<Revenue />} />
      <Route path="announcements" element={<Announcements />} />
      <Route path="announcements/new" element={<AnnouncementCompose />} />
      <Route path="support" element={<Support />} />
      <Route path="support/:id" element={<TicketDetail />} />
      <Route path="risk" element={<Risk />} />
      <Route path="health" element={<Health />} />
      <Route path="experiments" element={<Experiments />} />
      <Route path="messages" element={<SmsAdmin />} />
      <Route path="activity" element={<Activity />} />
      <Route path="roles" element={<Roles />} />
      <Route path="settings" element={<AdminSettings />} />
    </Routes>
  </AdminShell></AdminGate>
);

export default AdminApp;
