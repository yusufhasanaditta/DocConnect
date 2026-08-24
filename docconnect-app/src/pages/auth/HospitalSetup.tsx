import React from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';

const Step1 = () => {
  const navigate = useNavigate();
  return (
    <div className="page-transition" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <h2 className="auth-title" style={{ fontSize: '20px' }}>Hospital basic<br/>information</h2>
      <p className="auth-subtitle">Please provide your hospital details</p>
      
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#f0f4f8', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <span style={{ color: 'var(--text-light)', fontSize: '12px', textAlign: 'center' }}>Logo/<br/>Photo</span>
          <div style={{ position: 'absolute', bottom: 0, right: 0, width: '24px', height: '24px', backgroundColor: 'var(--primary-color)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', border: '2px solid white' }}>+</div>
        </div>
      </div>
      
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Hospital/Clinic Name</label>
        <input type="text" className="form-input" placeholder="Enter hospital name" />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Type of Institution</label>
        <select className="form-input" style={{ appearance: 'none' }}>
          <option>Select institution type</option>
          <option>General Hospital</option>
          <option>Specialized Clinic</option>
          <option>Diagnostic Center</option>
          <option>Maternity Home</option>
        </select>
      </div>
      
      <div style={{ marginTop: 'auto', paddingTop: '24px', display: 'flex', gap: '12px' }}>
        <button className="btn-outline-gray" onClick={() => navigate('../step2')} style={{ flex: 1 }}>Skip</button>
        <button className="btn-primary" onClick={() => navigate('../step2')} style={{ flex: 2 }}>Next</button>
      </div>
    </div>
  );
};

const Step2 = () => {
  const navigate = useNavigate();
  return (
    <div className="page-transition" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <h2 className="auth-title" style={{ fontSize: '20px' }}>Location<br/>information</h2>
      <p className="auth-subtitle">Where is your hospital located?</p>
      
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>City/District</label>
        <select className="form-input" style={{ appearance: 'none' }}>
          <option>Select city</option>
          <option>Dhaka</option>
          <option>Chattogram</option>
          <option>Sylhet</option>
          <option>Rajshahi</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Complete Address</label>
        <textarea className="form-input" rows={3} placeholder="Enter full address including area, road, block etc." style={{ resize: 'none' }} />
      </div>
      
      <div style={{ marginTop: 'auto', paddingTop: '24px', display: 'flex', gap: '12px' }}>
        <button className="btn-outline-gray" onClick={() => navigate('../step3')} style={{ flex: 1 }}>Skip</button>
        <button className="btn-primary" onClick={() => navigate('../step3')} style={{ flex: 2 }}>Next</button>
      </div>
    </div>
  );
};

const Step3 = () => {
  const navigate = useNavigate();
  return (
    <div className="page-transition" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <h2 className="auth-title" style={{ fontSize: '20px' }}>Verification<br/>details</h2>
      <p className="auth-subtitle">Add details to verify your hospital</p>
      
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Registration / License Number</label>
        <input type="text" className="form-input" placeholder="e.g. DGHS Registration No." />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Official Contact Number</label>
        <input type="text" className="form-input" placeholder="Hospital reception or admin phone" />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Official Email (Optional)</label>
        <input type="email" className="form-input" placeholder="admin@hospital.com" />
      </div>
      
      <div style={{ marginTop: 'auto', paddingTop: '24px', display: 'flex', gap: '12px' }}>
        <button className="btn-outline-gray" onClick={() => navigate('/auth/success', { state: { type: 'registration' } })} style={{ flex: 1 }}>Skip</button>
        <button className="btn-primary" onClick={() => navigate('/auth/success', { state: { type: 'registration' } })} style={{ flex: 2 }}>Submit & Continue</button>
      </div>
    </div>
  );
};

const HospitalSetup: React.FC = () => {
  const location = useLocation();
  const step = location.pathname.split('/').pop()?.replace('step', '') || '1';
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <div style={{ marginBottom: '32px' }}>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px', fontWeight: 500 }}>Step {step} of 3</p>
        <div style={{ display: 'flex', gap: '8px', height: '6px' }}>
          {[1, 2, 3].map(i => (
            <div 
              key={i} 
              style={{ 
                flex: 1, 
                backgroundColor: i <= parseInt(step) ? 'var(--primary-color)' : 'var(--border-color)',
                borderRadius: '10px',
                transition: 'background-color 0.4s ease'
              }} 
            />
          ))}
        </div>
      </div>
      
      <Routes>
        <Route path="step1" element={<Step1 />} />
        <Route path="step2" element={<Step2 />} />
        <Route path="step3" element={<Step3 />} />
      </Routes>
    </div>
  );
};

export default HospitalSetup;
