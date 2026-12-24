import { Fragment, useState } from 'react';
import { Navigate, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import AvatarUpload from '../../components/AvatarUpload';
import ChipGroup from '../../components/ChipGroup';
import StepProgress from '../../components/StepProgress';
import WizardActions from '../../components/WizardActions';

const TOTAL_STEPS = 4;

const SPECIALIZATIONS = [
  'Cardiologist', 'Dermatologist', 'Pediatrician', 'Neurologist', 'Orthopedic',
  'General Physician', 'Gynecologist', 'Psychiatrist', 'Oncologist',
];

const Step1 = () => {
  const navigate = useNavigate();
  const [specializations, setSpecializations] = useState<string[]>(['Cardiologist']);
  const [bmdc, setBmdc] = useState('');
  const [error, setError] = useState('');
  // A shape check only. Nobody is called verified until a person has looked it up.
  const next = () => (/^[AD]?-?\d{3,7}$/i.test(bmdc.trim()) ? navigate('../step2') : setError('Enter your BMDC number, for example A-12345. An account cannot be opened without it.'));

  const toggle = (option: string) =>
    setSpecializations((prev) =>
      prev.includes(option) ? prev.filter((s) => s !== option) : [...prev, option]
    );

  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Let&apos;s start with<br />basic information</h2>
      <p className="auth-subtitle">Please provide your basic details</p>

      <AvatarUpload label="Photo" />

      <div className="form-group">
        <label className="form-label" htmlFor="full-name">Full Name</label>
        <input id="full-name" type="text" className="form-input" placeholder="Enter your full name" autoComplete="name" />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="bmdc">BMDC Registration No.</label>
        <input id="bmdc" type="text" className="form-input" placeholder="Enter your BMDC number" required value={bmdc} onChange={(e) => { setBmdc(e.target.value); setError(''); }} aria-invalid={Boolean(error)} aria-describedby={error ? 'bmdc-error' : undefined} />
        {error ? <p id="bmdc-error" className="field-error" role="alert">{error}</p> : null}
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="degrees">Degrees / Qualifications</label>
        <input id="degrees" type="text" className="form-input" placeholder="e.g. MBBS, FCPS, MD" />
      </div>
      <div className="form-group">
        <span className="form-label">Specialization (Select multiple)</span>
        <ChipGroup
          options={SPECIALIZATIONS}
          selected={specializations}
          onToggle={toggle}
          label="Specialization"
        />
      </div>

      <WizardActions onNext={next} />
    </div>
  );
};

const Step2 = () => {
  const navigate = useNavigate();
  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Contact &amp; Location<br />information</h2>
      <p className="auth-subtitle">Add your contact and location</p>

      <div className="form-group">
        <label className="form-label" htmlFor="bio">About Me (Bio)</label>
        <textarea id="bio" className="form-input" placeholder="Write a short professional bio..." />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="phone-ro">Phone Number</label>
        <input id="phone-ro" type="tel" className="form-input" defaultValue="+880 1712 345678" readOnly />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="email-ro">Email Address</label>
        <input id="email-ro" type="email" className="form-input" defaultValue="farhana@example.com" readOnly />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="location">Current Location</label>
        <select id="location" className="form-input" defaultValue="">
          <option value="" disabled>Select your location</option>
          <option>Dhaka, Bangladesh</option>
          <option>Chattogram, Bangladesh</option>
        </select>
      </div>

      <WizardActions onSkip={() => navigate('../step3')} onNext={() => navigate('../step3')} />
    </div>
  );
};

const Step3 = () => {
  const navigate = useNavigate();
  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Professional<br />information</h2>
      <p className="auth-subtitle">Tell us about your experience</p>

      <div className="form-group">
        <label className="form-label" htmlFor="experience">Years of Experience</label>
        <select id="experience" className="form-input" defaultValue="">
          <option value="" disabled>Select experience</option>
          <option>1-3 Years</option>
          <option>4-6 Years</option>
          <option>6+ Years</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="affiliation">Current Affiliation</label>
        <input id="affiliation" type="text" className="form-input" placeholder="Hospital / Clinic name" />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="employment">Employment Type</label>
        <select id="employment" className="form-input" defaultValue="">
          <option value="" disabled>Select type</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Locum</option>
        </select>
      </div>

      <WizardActions onSkip={() => navigate('../step4')} onNext={() => navigate('../step4')} />
    </div>
  );
};

const REVIEW: [string, string][] = [
  ['Name', 'Dr. Farihana Islam'],
  ['BMDC No.', 'A-123456'],
  ['Specialization', 'Cardiologist'],
  ['Location', 'Dhaka, Bangladesh'],
  ['Experience', '6+ Years'],
];

const Step4 = () => {
  const navigate = useNavigate();
  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">Almost done!</h2>
      <p className="auth-subtitle">Review your details before continuing</p>

      <div className="review-card">
        <dl className="review-grid">
          {REVIEW.map(([term, value]) => (
            <Fragment key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </Fragment>
          ))}
        </dl>
      </div>

      <WizardActions
        onNext={() => navigate('/auth/success', { state: { type: 'registration' } })}
        nextLabel="Submit & Continue"
      />
    </div>
  );
};

const DoctorSetup = () => {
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
        <Route path="step4" element={<Step4 />} />
      </Routes>
    </div>
  );
};

export default DoctorSetup;
