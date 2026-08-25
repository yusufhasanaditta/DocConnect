import { useNavigate, useLocation } from 'react-router-dom';
import OtpScreen from '../../components/OtpScreen';

const ForgotPasswordVerify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const identifier = location.state?.identifier
    ? `+880 ${location.state.identifier}`
    : '+880 1712 345678';

  return (
    <OtpScreen
      title="Verify your identity"
      identifier={identifier}
      onVerified={() =>
        navigate('/auth/forgot-password/new', { state: { identifier: location.state?.identifier } })
      }
    />
  );
};

export default ForgotPasswordVerify;
