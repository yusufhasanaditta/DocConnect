import { useState } from 'react';
import { Navigate, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import AvatarUpload from '../../components/AvatarUpload';
import StepProgress from '../../components/StepProgress';
import WizardActions from '../../components/WizardActions';

const TOTAL_STEPS = 3;

const Step1 = () => {
  const navigate = useNavigate();
  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Hospital basic<br />information</h2>
      <p className="auth-subtitle">Please provide your hospital details</p>

      <AvatarUpload label="Logo" />

      <div className="form-group">
        <label className="form-label" htmlFor="hospital-name">Hospital/Clinic Name</label>
        <input id="hospital-name" type="text" className="form-input" placeholder="Enter hospital name" />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="institution-type">Type of Institution</label>
        <select id="institution-type" className="form-input" defaultValue="">
          <option value="" disabled>Select institution type</option>
          <option>General Hospital</option>
          <option>Specialized Clinic</option>
          <option>Diagnostic Center</option>
          <option>Maternity Home</option>
        </select>
      </div>

      <WizardActions onSkip={() => navigate('../step2')} onNext={() => navigate('../step2')} />
    </div>
  );
};

const Step2 = () => {
  const navigate = useNavigate();
  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Location<br />information</h2>
      <p className="auth-subtitle">Where is your hospital located?</p>

      <div className="form-group">
        <label className="form-label" htmlFor="city">City/District</label>
        <select id="city" className="form-input" defaultValue="">
          <option value="" disabled>Select city</option>
          <option>Dhaka</option>
          <option>Chattogram</option>
          <option>Sylhet</option>
          <option>Rajshahi</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="address">Complete Address</label>
        <textarea
          id="address"
          className="form-input"
          rows={3}
          placeholder="Enter full address including area, road, block etc."
        />
      </div>

      <WizardActions onSkip={() => navigate('../step3')} onNext={() => navigate('../step3')} />
    </div>
  );
};

const Step3 = () => {
  const navigate = useNavigate();
  const [license, setLicense] = useState('');
  const [error, setError] = useState('');
  const finish = () => {
    if (license.trim().length < 4) return setError('Enter the DGHS licence number. A hospital cannot be opened without it.');
    navigate('/auth/success', { state: { type: 'registration', accountType: 'hospital' } });
  };

  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Verification<br />details</h2>
      <p className="auth-subtitle">Add details to verify your hospital</p>

      <div className="form-group">
        <label className="form-label" htmlFor="license">Registration / License Number</label>
        <input id="license" type="text" className="form-input" placeholder="e.g. DGHS Registration No." required maxLength={40} value={license} onChange={(e) => { setLicense(e.target.value); setError(''); }} aria-invalid={Boolean(error)} aria-describedby={error ? 'license-error' : undefined} />
        {error ? <p id="license-error" className="field-error" role="alert">{error}</p> : null}
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="official-phone">Official Contact Number</label>
        <input id="official-phone" type="tel" inputMode="tel" className="form-input" placeholder="Hospital reception or admin phone" />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="official-email">Official Email (Optional)</label>
        <input id="official-email" type="email" className="form-input" placeholder="admin@hospital.com" />
      </div>

      <WizardActions onNext={finish} nextLabel="Submit & Continue" />
    </div>
  );
};

const HospitalSetup = () => {
  const location = useLocation();
  const step = Number(location.pathname.split('/').pop()?.replace('step', '')) || 1;

  return (
    <div className="wizard">
      <StepProgress current={step} total={TOTAL_STEPS} />
      <Routes>
        <Route index element={<Navigate to="step1" replace />} />
        <Route path="step1" element={<Step1 />} />
        <Route path="step2" element={<Step2 />} />
        <Route path="step3" element={<Step3 />} />
      </Routes>
    </div>
  );
};

export default HospitalSetup;
