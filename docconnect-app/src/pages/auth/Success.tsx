import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';

const Success: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const type = location.state?.type || 'login';
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Stagger the text/button animation slightly after the icon
    const timer = setTimeout(() => setShowContent(true), 400);
    return () => clearTimeout(timer);
  }, []);
  
  const content = {
    registration: {
      title: 'Welcome to\nDocConnect!',
      subtitle: 'Your account has been created successfully.\n\nYou can now explore, connect and grow with the community.',
      btn: 'Go to Home',
      action: () => navigate('/') 
    },
    verification: {
      title: 'Phone number\nverified!',
      subtitle: 'Your number has been verified successfully',
      btn: 'Continue',
      action: () => navigate('/auth/create-password')
    },
    login: {
      title: 'Login\nSuccessful!',
      subtitle: 'Welcome back to DocConnect.',
      btn: 'Go to Home',
      action: () => navigate('/') 
    },
    'password-reset': {
      title: 'Password Reset\nSuccessful!',
      subtitle: 'You can now login with your\nnew password',
      btn: 'Back to Login',
      action: () => navigate('/auth/identify')
    }
  }[type as 'registration' | 'verification' | 'login' | 'password-reset'];

  return (
    <div className="page-transition" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 0' }}>
      
      <div className="success-icon-container">
        <div className="ripple ripple-1"></div>
        <div className="ripple ripple-2"></div>
        <div className="success-circle">
          <Check size={48} strokeWidth={3} color="white" />
        </div>
      </div>
      
      <div style={{ opacity: showContent ? 1 : 0, transform: showContent ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)', display: 'flex', flexDirection: 'column', flex: 1, width: '100%' }}>
        <h2 className="auth-title" style={{ whiteSpace: 'pre-line', marginBottom: '16px', fontSize: '32px' }}>
          {content.title}
        </h2>
        
        <p className="auth-subtitle" style={{ whiteSpace: 'pre-line', marginBottom: 'auto', fontSize: '16px', padding: '0 24px' }}>
          {content.subtitle}
        </p>
        
        <div style={{ width: '100%', marginTop: '48px' }}>
          <button className="btn-primary" onClick={content.action}>
            {content.btn}
          </button>
        </div>
      </div>

      <style>
        {`
          .success-icon-container {
            position: relative;
            width: 120px;
            height: 120px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 48px;
            margin-top: 24px;
          }

          .success-circle {
            width: 88px;
            height: 88px;
            background: linear-gradient(135deg, var(--primary-color) 0%, #ff823b 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            z-index: 10;
            box-shadow: 0 12px 32px rgba(255, 106, 19, 0.3);
            animation: popIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          }

          .ripple {
            position: absolute;
            border-radius: 50%;
            background-color: var(--primary-color);
            opacity: 0;
            z-index: 1;
          }

          .ripple-1 {
            width: 100%;
            height: 100%;
            animation: rippleAnim 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            animation-delay: 0.4s;
          }

          .ripple-2 {
            width: 100%;
            height: 100%;
            animation: rippleAnim 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            animation-delay: 1.2s;
          }

          @keyframes popIn {
            0% { transform: scale(0); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }

          @keyframes rippleAnim {
            0% { transform: scale(0.8); opacity: 0.3; }
            100% { transform: scale(1.6); opacity: 0; }
          }
          
          @media (max-height: 650px) {
            .success-icon-container { margin-bottom: 24px !important; width: 80px !important; height: 80px !important; }
            .success-circle { width: 64px !important; height: 64px !important; }
            .success-circle svg { width: 32px !important; height: 32px !important; }
            h2.auth-title { font-size: 24px !important; margin-bottom: 8px !important; }
            p.auth-subtitle { font-size: 14px !important; }
            .btn-primary { margin-top: 16px !important; }
          }
        `}
      </style>
    </div>
  );
};

export default Success;
