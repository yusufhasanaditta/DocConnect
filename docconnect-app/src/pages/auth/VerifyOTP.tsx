import { useNavigate, useLocation } from 'react-router-dom';
import OtpScreen from '../../components/OtpScreen';

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const identifier = location.state?.identifier
    ? `+880 ${location.state.identifier}`
    : '+880 1712 345678';

  return (
    <OtpScreen
      title="Verify your number"
      identifier={identifier}
      onVerified={() =>
        navigate('/auth/success', {
          state: { type: 'verification', accountType: location.state?.accountType },
        })
      }
    />
  );
};

export default VerifyOTP;
