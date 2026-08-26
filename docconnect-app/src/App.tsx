import { Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';
import LoginFlow from './pages/LoginFlow';
import DoctorApp from './pages/doctor/DoctorApp';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/auth/*" element={<LoginFlow />} />
        <Route path="/app/*" element={<DoctorApp />} />
      </Routes>
    </div>
  );
}

export default App;
