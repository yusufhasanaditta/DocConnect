import { useMemo } from 'react';
import { Siren } from 'lucide-react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { careNav } from '../../components/care/careNav';
import CareTabBar from '../../components/care/CareTabBar';
import { LangToggle, ThemeToggle } from '../../components/care/PrefToggles';
import AppShell from '../../components/shared/AppShell';
import Sidebar from '../../components/shared/Sidebar';
import { commandsFromNav } from '../../components/shared/commands';
import CareProvider from '../../context/CareProvider';
import { CARE_DOCTORS, CARE_HOSPITALS, SPECIALTIES } from '../../data/careData';
import { useLang } from '../../hooks/usePrefs';
import { areaName } from '../../lib/careStatus';
import NotFound from '../NotFound';
import CareAccount from './CareAccount';
import MedicineBell from '../../components/health/MedicineBell';
import CareAmbulance from './CareAmbulance';
import CareBlood from './CareBlood';
import CareBook from './CareBook';
import CareCall from './CareCall';
import CareCosts from './CareCosts';
import CareDoctorPage from './CareDoctorPage';
import CareEmergency from './CareEmergency';
import CareFamily from './CareFamily';
import CareFeed from './CareFeed';
import CareHealth from './CareHealth';
import CareHome from './CareHome';
import CareHospitalPage from './CareHospitalPage';
import CareNotes from './CareNotes';
import CareNotices from './CareNotices';
import CarePaper from './CarePaper';
import CarePlaces from './CarePlaces';
import CareMedicines from './CareMedicines';
import CareQuestions from './CareQuestions';
import CareReport from './CareReport';
import CareRx from './CareRx';
import CareSearch from './CareSearch';
import CareShare from './CareShare';
import CareSymptoms from './CareSymptoms';
import CareVaccines from './CareVaccines';
import CareVisit from './CareVisit';
import CareVisits from './CareVisits';

const OWN_BOTTOM_BAR = [/^\/care\/(book|call)\/[^/]+$/, /^\/care\/(ambulance|places)$/, /^\/care\/doctor\/[^/]+$/];

const CareShell = () => {
  const lang = useLang();
  const { t, p } = lang;
  const navigate = useNavigate();
  const nav = useMemo(() => careNav(lang), [lang]);
  const commands = useMemo(() => [
    ...commandsFromNav(nav),
    ...CARE_DOCTORS.map((d) => ({ id: d.id, label: p(d.name), note: p(SPECIALTIES[d.specialty]), to: `/care/doctor/${d.id}` })),
    ...CARE_HOSPITALS.map((h) => ({ id: h.id, label: p(h.name), note: p(areaName(h)), to: `/care/hospital/${h.id}` })),
  ], [nav, p]);

  return (
    <AppShell
      className="care-app"
      nav={nav}
      commands={commands}
      ownBottomBar={OWN_BOTTOM_BAR}
      sidebar={(openSearch) => (
        <Sidebar
          groups={nav} badges={{}} onSearch={openSearch}
          action={
            <button type="button" className="side-action side-sos" title={t('Emergency', 'জরুরি')} onClick={() => navigate('/care/emergency')}>
              <Siren size={18} aria-hidden="true" /> <span>{t('Emergency', 'জরুরি')}</span>
            </button>
          }
          account={<div className="side-prefs"><LangToggle /><ThemeToggle /></div>}
        />
      )}
      tabBar={(openSearch) => <CareTabBar groups={nav} onSearch={openSearch} />}
      inbox={null}
    >
      <Routes>
        <Route index element={<CareHome />} />
        <Route path="search" element={<CareSearch />} />
        <Route path="symptoms" element={<CareSymptoms />} />
        <Route path="emergency" element={<CareEmergency />} />
        <Route path="doctor/:id" element={<CareDoctorPage />} />
        <Route path="hospital/:id" element={<CareHospitalPage />} />
        <Route path="book/:id" element={<CareBook />} />
        <Route path="visits" element={<CareVisits />} />
        <Route path="visits/:id" element={<CareVisit />} />
        <Route path="call/:id" element={<CareCall />} />
        <Route path="health" element={<CareHealth />} />
        <Route path="rx/:id" element={<CareRx />} />
        <Route path="report/:id" element={<CareReport />} />
        <Route path="family" element={<CareFamily />} />
        <Route path="blood" element={<CareBlood />} />
        <Route path="ambulance" element={<CareAmbulance />} />
        <Route path="notifications" element={<CareNotices />} />
        <Route path="feed" element={<CareFeed />} />
        <Route path="notes" element={<CareNotes />} />
        <Route path="medicines" element={<CareMedicines />} />
        <Route path="places" element={<CarePlaces />} />
        <Route path="paper/:id" element={<CarePaper />} />
        <Route path="costs" element={<CareCosts />} />
        <Route path="vaccines" element={<CareVaccines />} />
        <Route path="questions" element={<CareQuestions />} />
        <Route path="share" element={<CareShare />} />
        <Route path="me" element={<CareAccount />} />
        <Route path="*" element={<NotFound home="/care" />} />
      </Routes>
    </AppShell>
  );
};

const CareApp = () => <CareProvider side="patient"><MedicineBell /><CareShell /></CareProvider>;

export default CareApp;
