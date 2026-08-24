import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';

const CheckAccount: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const identifier = location.state?.identifier || '';

  useEffect(() => {
    // Simulate API call for checking account
    const timer = setTimeout(() => {
      // If the identifier contains 'new' or starts with a generic number for testing
      if (identifier.includes('new') || identifier === '1234567890') {
        navigate('/auth/verify', { state: { identifier, accountType: location.state?.accountType } });
      } else {
        navigate('/auth/password', { state: { identifier, accountType: location.state?.accountType } });
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigate, identifier]);

  return (
    <div className="page-transition" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      
      <div style={{ 
        width: '80px', height: '80px', borderRadius: '50%', 
        backgroundColor: '#fff5f0', display: 'flex', alignItems: 'center', 
        justifyContent: 'center', marginBottom: '24px', position: 'relative'
      }}>
        <div style={{ position: 'absolute', width: '100%', height: '100%', border: '2px solid transparent', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <Search size={32} color="var(--primary-color)" />
      </div>
      
      <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Checking your account...</h2>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Please wait a moment</p>
      
      <style>
        {`
          @keyframes spin { 100% { transform: rotate(360deg); } }
        `}
      </style>
    </div>
  );
};

export default CheckAccount;
