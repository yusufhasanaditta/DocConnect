import { Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';
import LoginFlow from './pages/LoginFlow';
import DoctorApp from './pages/doctor/DoctorApp';
import HospitalApp from './pages/hospital/HospitalApp';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/auth/*" element={<LoginFlow />} />
        <Route path="/app/*" element={<DoctorApp />} />
        <Route path="/hospital/*" element={<HospitalApp />} />
      </Routes>
    </div>
  );
}

export default App;
