import { Suspense, useLayoutEffect } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import AdminGate from '../../components/admin/AdminGate';
import AdminShell from '../../components/admin/AdminShell';
import { SampleNote, Skeleton } from '../../components/admin/Bits';
import { lazyPage } from '../../lib/lazyPage';
import { forceDark } from '../../lib/prefs';
import './Admin.css';
import './Console.css';

const Overview = lazyPage(() => import('./Overview'));
const Hospitals = lazyPage(() => import('./Hospitals'));
const Doctors = lazyPage(() => import('./Doctors'));
const Patients = lazyPage(() => import('./Patients'));
const Appointments = lazyPage(() => import('./Appointments'));
const Payments = lazyPage(() => import('./Payments'));
const Pharmacy = lazyPage(() => import('./Pharmacy'));
const Emergency = lazyPage(() => import('./Emergency'));
const Reports = lazyPage(() => import('./Reports'));
const Roles = lazyPage(() => import('./Roles'));
const Activity = lazyPage(() => import('./Activity'));
const Medicines = lazyPage(() => import('./Medicines'));
const SmsAdmin = lazyPage(() => import('./SmsAdmin'));
const Subscriptions = lazyPage(() => import('./Subscriptions'));
const Applications = lazyPage(() => import('./Applications'));
const Visitors = lazyPage(() => import('./Visitors'));
const Seo = lazyPage(() => import('./Seo'));
const Directory = lazyPage(() => import('./Directory'));
const AdminSettings = lazyPage(() => import('./AdminSettings'));
/* Pages that still run on the invented records of adminData. */
const Analytics = lazyPage(() => import('./Analytics'));
const NetworkDoctors = lazyPage(() => import('./NetworkDoctors'));
const DoctorDetail = lazyPage(() => import('./DoctorDetail'));
const NetworkHospitals = lazyPage(() => import('./NetworkHospitals'));
const HospitalDetail = lazyPage(() => import('./HospitalDetail'));
const Jobs = lazyPage(() => import('./Jobs'));
const JobDetail = lazyPage(() => import('./JobDetail'));
const Content = lazyPage(() => import('./Content'));
const ContentDetail = lazyPage(() => import('./ContentDetail'));
const Moderation = lazyPage(() => import('./Moderation'));
const ReportDetail = lazyPage(() => import('./ReportDetail'));
const Verifications = lazyPage(() => import('./Verifications'));
const VerificationDetail = lazyPage(() => import('./VerificationDetail'));
const Revenue = lazyPage(() => import('./Revenue'));
const Announcements = lazyPage(() => import('./Announcements'));
const AnnouncementCompose = lazyPage(() => import('./AnnouncementCompose'));
const Support = lazyPage(() => import('./Support'));
const TicketDetail = lazyPage(() => import('./TicketDetail'));
const Risk = lazyPage(() => import('./Risk'));
const Experiments = lazyPage(() => import('./Experiments'));

const Sample = () => <><div className="ad-sample-top"><SampleNote /></div><Outlet /></>;

const AdminApp = () => {
  useLayoutEffect(() => { forceDark(true); return () => forceDark(false); }, []);
  return (
    <AdminGate><AdminShell>
      <Suspense fallback={<Skeleton />}>
        <Routes>
          <Route index element={<Overview />} />
          <Route path="hospitals" element={<Hospitals />} />
          <Route path="tenants" element={<Navigate to="/admin/hospitals" replace />} />
          <Route path="doctors" element={<Doctors />} />
          <Route path="patients" element={<Patients />} />
          <Route path="appointments" element={<Appointments />} />
          <Route path="payments" element={<Payments />} />
          <Route path="pharmacy" element={<Pharmacy />} />
          <Route path="emergency" element={<Emergency />} />
          <Route path="reports" element={<Reports />} />
          <Route path="roles" element={<Roles />} />
          <Route path="activity" element={<Activity />} />
          <Route path="medicines" element={<Medicines />} />
          <Route path="messages" element={<SmsAdmin />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="applications" element={<Applications />} />
          <Route path="visitors" element={<Visitors />} />
          <Route path="seo" element={<Seo />} />
          <Route path="directory" element={<Directory />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="health" element={<Navigate to="/admin/settings" replace />} />
          <Route element={<Sample />}>
            <Route path="analytics" element={<Analytics />} />
            <Route path="network/doctors" element={<NetworkDoctors />} />
            <Route path="network/hospitals" element={<NetworkHospitals />} />
            <Route path="doctors/:id" element={<DoctorDetail />} />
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
            <Route path="experiments" element={<Experiments />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </AdminShell></AdminGate>
  );
};

export default AdminApp;
