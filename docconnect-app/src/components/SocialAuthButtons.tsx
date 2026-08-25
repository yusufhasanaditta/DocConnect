import { AppleIcon, GoogleIcon } from './BrandIcons';

/** Google / Apple sign-in pair. Previously duplicated on two screens with
 *  different markup and different button classes, so the two rendered
 *  inconsistently on small viewports. */
const SocialAuthButtons = () => (
  <div className="social-btns">
    <button type="button" className="social-btn">
      <GoogleIcon />
      Continue with Google
    </button>
    <button type="button" className="social-btn">
      <AppleIcon />
      Continue with Apple
    </button>
  </div>
);

export default SocialAuthButtons;
