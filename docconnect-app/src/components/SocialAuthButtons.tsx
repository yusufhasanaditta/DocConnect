import { AppleIcon, GoogleIcon } from './BrandIcons';
import { useToast } from '../hooks/useToast';

/** Google / Apple sign-in pair. Previously duplicated on two screens with
 *  different markup and different button classes, so the two rendered
 *  inconsistently on small viewports. */
const SocialAuthButtons = () => {
  const toast = useToast();
  // No identity provider is configured yet, so say so instead of doing nothing.
  const unavailable = (provider: string) => () => toast(`${provider} sign-in is not available yet. Use your phone number.`);

  return (
    <div className="social-btns">
      <button type="button" className="social-btn" onClick={unavailable('Google')}>
        <GoogleIcon />
        Continue with Google
      </button>
      <button type="button" className="social-btn" onClick={unavailable('Apple')}>
        <AppleIcon />
        Continue with Apple
      </button>
    </div>
  );
};

export default SocialAuthButtons;
