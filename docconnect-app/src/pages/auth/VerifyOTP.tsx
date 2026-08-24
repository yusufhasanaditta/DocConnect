import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const VerifyOTP: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const identifier = location.state?.identifier || '+880 1712 345678';
  const [otp, setOtp] = useState<string[]>(['', '', '', '']);
  const [error, setError] = useState(false);

  const handleKeyPress = (key: string | number) => {
    setError(false);
    if (key === '⌫') {
      setOtp(prev => {
        const newOtp = [...prev];
        const lastFilledIndex = newOtp.findLastIndex(d => d !== '');
        if (lastFilledIndex !== -1) newOtp[lastFilledIndex] = '';
        return newOtp;
      });
    } else {
      setOtp(prev => {
        const newOtp = [...prev];
        const firstEmptyIndex = newOtp.findIndex(d => d === '');
        if (firstEmptyIndex !== -1) newOtp[firstEmptyIndex] = key.toString();
        return newOtp;
      });
    }
  };

  useEffect(() => {
    const enteredOtp = otp.join('');
    if (enteredOtp.length === 4) {
      if (enteredOtp === '1234') {
        // Go to success screen for OTP verification
        setTimeout(() => navigate('/auth/success', { state: { type: 'verification' } }), 300);
      } else {
        setError(true);
      }
    }
  }, [otp, navigate]);

  return (
    <div className="page-transition" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      <h2 className="auth-title">Verify your number</h2>
      <p className="auth-subtitle">We've sent a 4-digit OTP to<br/><strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{identifier}</strong></p>
      
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '16px' }}>
        {otp.map((digit, index) => {
          const isActive = index === otp.findIndex(d => d === '') || (index === 3 && otp[3] !== '');
          return (
            <input
              key={index}
              className="otp-box"
              type="text"
              maxLength={1}
              value={digit}
              readOnly
              style={{
                width: '52px',
                height: '64px',
                textAlign: 'center',
                fontSize: '28px',
                fontWeight: '700',
                borderRadius: '12px',
                border: `2px solid ${error ? 'var(--danger-color)' : digit ? 'var(--primary-color)' : isActive ? 'var(--primary-light)' : 'var(--border-color)'}`,
                backgroundColor: error ? '#fef2f2' : isActive ? 'white' : '#fafbfc',
                outline: 'none',
                color: error ? 'var(--danger-color)' : 'var(--text-primary)',
                boxShadow: isActive && !error ? '0 0 0 4px var(--primary-light)' : 'none',
                transition: 'all 0.2s ease',
                transform: digit ? 'scale(1.02)' : 'scale(1)'
              }}
            />
          );
        })}
      </div>
      
      <div style={{ height: '24px', marginBottom: '32px' }}>
        {error ? (
          <p style={{ color: 'var(--danger-color)', fontSize: '14px', textAlign: 'center', margin: 0, fontWeight: 500, animation: 'fadeInSlide 0.3s' }}>
            Invalid OTP. Use demo OTP 1234.
          </p>
        ) : null}
      </div>
      
      <div style={{ textAlign: 'center', marginBottom: 'auto' }}>
        <span style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>Resend OTP in <span style={{ color: 'var(--primary-color)', fontWeight: 600 }}>00:45</span></span>
      </div>
      
      {/* Premium Custom Keypad */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '40px', marginBottom: '8px' }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((key, i) => (
          <button 
            key={i}
            className={`keypad-btn ${key !== '' ? 'active-key' : ''}`}
            onClick={key !== '' ? () => handleKeyPress(key) : undefined}
            style={{
              height: '64px',
              fontSize: '28px',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: key !== '' ? 'white' : 'transparent',
              borderRadius: '16px',
              boxShadow: key !== '' ? '0 4px 12px rgba(0,0,0,0.04)' : 'none',
              color: 'var(--text-primary)',
              cursor: key !== '' ? 'pointer' : 'default',
              transition: 'all 0.15s ease'
            }}
          >
            {key}
          </button>
        ))}
      </div>
      <style>
        {`
          .active-key:active {
            transform: scale(0.92);
            background-color: var(--secondary-color) !important;
          }
          .active-key:hover {
            box-shadow: var(--shadow-sm) !important;
          }
        `}
      </style>
    </div>
  );
};

export default VerifyOTP;
