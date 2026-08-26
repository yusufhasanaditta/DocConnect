import { PartyPopper } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ApplicationSubmitted = () => {
  const navigate = useNavigate();

  return (
    <>
      <div className="result-screen">
        <span className="result-badge">
          <PartyPopper size={44} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <h1 className="result-title">Application sent!</h1>
        <p className="result-note">
          Your application has been submitted successfully. The hospital&apos;s HR team will
          contact you if your profile is shortlisted.
        </p>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate('/app/jobs')}>
          Browse Jobs
        </button>
        <button type="button" className="btn-primary" style={{ flex: 2 }} onClick={() => navigate('/app/applications')}>
          View Applications
        </button>
      </div>
    </>
  );
};

export default ApplicationSubmitted;
