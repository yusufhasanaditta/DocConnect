import { Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';
import LoginFlow from './pages/LoginFlow';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/auth/*" element={<LoginFlow />} />
      </Routes>
    </div>
  );
}

export default App;
