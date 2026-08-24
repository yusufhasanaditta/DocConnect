import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Building2, Users } from 'lucide-react';
import './Welcome.css';

const Welcome: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="welcome-page page-transition">
      <div className="welcome-header">
        <h1 className="brand-logo">Doc<span>Connect</span></h1>
        <p className="brand-tagline">A professional network<br/>for doctors and hospitals</p>
      </div>

      <div className="welcome-illustration">
        <div className="illustration-circle">
          {/* Using icons as placeholder for the doctor image in the design */}
          <div className="floating-icon icon-1"><Stethoscope size={24} /></div>
          <div className="floating-icon icon-2"><Building2 size={24} /></div>
          <div className="floating-icon icon-3"><Users size={24} /></div>
          <img 
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=400&h=400&auto=format&fit=crop" 
            alt="Doctor" 
            className="doctor-img"
          />
        </div>
      </div>

      <div className="welcome-content">
        <h2>Connect. Collaborate. Grow.</h2>
        <p>Join thousands of verified doctors and hospitals across the country.</p>
        
        <div className="welcome-actions">
          <button 
            className="btn-primary"
            onClick={() => navigate('/auth/account-type')}
          >
            Get Started
          </button>
          
          <p className="login-prompt">
            Already have an account? <button className="text-btn" onClick={() => navigate('/auth/account-type')}>Login</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
