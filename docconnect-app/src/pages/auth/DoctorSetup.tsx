import React from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';

// Sub-components for each step to keep it organized
const Step1 = () => {
  const navigate = useNavigate();
  return (
    <div className="page-transition" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <h2 className="auth-title" style={{ fontSize: '20px' }}>Let's start with<br/>basic information</h2>
      <p className="auth-subtitle">Please provide your basic details</p>
      
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#f0f4f8', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <span style={{ color: 'var(--text-light)' }}>Photo</span>
          <div style={{ position: 'absolute', bottom: 0, right: 0, width: '24px', height: '24px', backgroundColor: 'var(--primary-color)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', border: '2px solid white' }}>+</div>
        </div>
      </div>
      
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Full Name</label>
        <input type="text" className="form-input" placeholder="Enter your full name" />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>BMDC Registration No.</label>
        <input type="text" className="form-input" placeholder="Enter your BMDC number" />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Degrees / Qualifications</label>
        <input type="text" className="form-input" placeholder="e.g. MBBS, FCPS, MD" />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Specialization (Select multiple)</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {['Cardiologist', 'Dermatologist', 'Pediatrician', 'Neurologist', 'Orthopedic', 'General Physician', 'Gynecologist', 'Psychiatrist', 'Oncologist'].map(spec => (
            <div key={spec} style={{
              padding: '8px 14px',
              borderRadius: '24px',
              border: spec === 'Cardiologist' || spec === 'General Physician' ? '1.5px solid var(--primary-color)' : '1.5px solid var(--border-color)',
              backgroundColor: spec === 'Cardiologist' || spec === 'General Physician' ? 'var(--primary-light)' : 'white',
              color: spec === 'Cardiologist' || spec === 'General Physician' ? 'var(--primary-color)' : 'var(--text-secondary)',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}>
              {spec}
            </div>
          ))}
        </div>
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
      <h2 className="auth-title" style={{ fontSize: '20px' }}>Contact & Location<br/>information</h2>
      <p className="auth-subtitle">Add your contact and location</p>
      
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>About Me (Bio)</label>
        <textarea className="form-input" placeholder="Write a short professional bio..." style={{ resize: 'none', height: '80px', paddingTop: '12px' }}></textarea>
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Phone Number</label>
        <input type="text" className="form-input" defaultValue="+880 1712 345678" readOnly />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Email Address</label>
        <input type="text" className="form-input" defaultValue="farihana.islam@gmail.com" readOnly />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Current Location</label>
        <select className="form-input" style={{ appearance: 'none' }}>
          <option>Select your location</option>
          <option>Dhaka, Bangladesh</option>
          <option>Chattogram, Bangladesh</option>
        </select>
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
      <h2 className="auth-title" style={{ fontSize: '20px' }}>Professional<br/>information</h2>
      <p className="auth-subtitle">Tell us about your experience</p>
      
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Years of Experience</label>
        <select className="form-input" style={{ appearance: 'none' }}>
          <option>Select experience</option>
          <option>1-3 Years</option>
          <option>4-6 Years</option>
          <option>6+ Years</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Current Affiliation</label>
        <input type="text" className="form-input" placeholder="Hospital / Clinic name" />
      </div>
      <div className="form-group">
        <label className="form-label" style={{ fontSize: '12px' }}>Employment Type</label>
        <select className="form-input" style={{ appearance: 'none' }}>
          <option>Select type</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Locum</option>
        </select>
      </div>
      
      <div style={{ marginTop: 'auto', paddingTop: '24px', display: 'flex', gap: '12px' }}>
        <button className="btn-outline-gray" onClick={() => navigate('../step4')} style={{ flex: 1 }}>Skip</button>
        <button className="btn-primary" onClick={() => navigate('../step4')} style={{ flex: 2 }}>Next</button>
      </div>
    </div>
  );
};

const Step4 = () => {
  const navigate = useNavigate();
  return (
    <div className="page-transition" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <h2 className="auth-title" style={{ fontSize: '20px' }}>Almost done!</h2>
      <p className="auth-subtitle">Review your details before continuing</p>
      
      <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '12px', fontSize: '14px' }}>
          <div style={{ color: 'var(--text-secondary)' }}>Name</div>
          <div style={{ fontWeight: 500 }}>Dr. Farihana Islam</div>
          
          <div style={{ color: 'var(--text-secondary)' }}>BMDC No.</div>
          <div style={{ fontWeight: 500 }}>A-123456</div>
          
          <div style={{ color: 'var(--text-secondary)' }}>Specialization</div>
          <div style={{ fontWeight: 500 }}>Cardiologist</div>
          
          <div style={{ color: 'var(--text-secondary)' }}>Location</div>
          <div style={{ fontWeight: 500 }}>Dhaka, Bangladesh</div>
          
          <div style={{ color: 'var(--text-secondary)' }}>Experience</div>
          <div style={{ fontWeight: 500 }}>6+ Years</div>
        </div>
      </div>
      
      <div style={{ marginTop: 'auto', paddingTop: '24px' }}>
        <button className="btn-primary" onClick={() => navigate('/auth/success', { state: { type: 'registration' } })}>Submit & Continue</button>
      </div>
    </div>
  );
};

const DoctorSetup: React.FC = () => {
  const location = useLocation();
  const step = location.pathname.split('/').pop()?.replace('step', '') || '1';
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <div style={{ marginBottom: '32px' }}>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px', fontWeight: 500 }}>Step {step} of 4</p>
        <div style={{ display: 'flex', gap: '8px', height: '6px' }}>
          {[1, 2, 3, 4].map(i => (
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
        <Route path="step4" element={<Step4 />} />
      </Routes>
    </div>
  );
};

export default DoctorSetup;
