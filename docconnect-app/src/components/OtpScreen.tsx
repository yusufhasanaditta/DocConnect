import { useEffect, useRef, useState } from 'react';
import { Delete } from 'lucide-react';

const OTP_LENGTH = 4;
const DEMO_OTP = '1234';
const BACKSPACE = 'backspace';

const KEYPAD: (number | typeof BACKSPACE | null)[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, BACKSPACE,
];

interface OtpScreenProps {
  title: string;
  identifier: string;
  onVerified: () => void;
}

/** Four-digit OTP entry with a custom keypad.
 *  Shared by sign-up verification and password-reset verification, which
 *  previously kept two near-identical copies that compressed differently. */
const OtpScreen = ({ title, identifier, onVerified }: OtpScreenProps) => {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Validation runs in the event handler rather than an effect, so entering
  // the last digit does not trigger a second render pass to check it.
  const commit = (next: string[]) => {
    setDigits(next);
    if (next.some((d) => d === '')) return;

    if (next.join('') === DEMO_OTP) {
      timer.current = window.setTimeout(onVerified, 300);
    } else {
      setError(true);
    }
  };

  const handleKey = (key: number | typeof BACKSPACE) => {
    setError(false);
    const next = [...digits];

    if (key === BACKSPACE) {
      const last = next.findLastIndex((d) => d !== '');
      if (last === -1) return;
      next[last] = '';
      setDigits(next);
      return;
    }

    const slot = next.findIndex((d) => d === '');
    if (slot === -1) return;
    next[slot] = String(key);
    commit(next);
  };

  const activeIndex = digits.findIndex((d) => d === '');

  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">{title}</h2>
      <p className="auth-subtitle">
        We&apos;ve sent a {OTP_LENGTH}-digit OTP to
        <br />
        <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{identifier}</strong>
      </p>

      <div className="otp-row" role="group" aria-label="One-time passcode">
        {digits.map((digit, index) => {
          const isActive = index === activeIndex || (activeIndex === -1 && index === OTP_LENGTH - 1);
          const state = error ? 'is-error' : digit ? 'is-filled' : isActive ? 'is-active' : '';
          return (
            <input
              key={index}
              className={`otp-box ${state}`.trim()}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              readOnly
              aria-label={`Digit ${index + 1}`}
            />
          );
        })}
      </div>

      <div className="otp-message" aria-live="polite">
        {error ? <p className="otp-error-text">Invalid OTP. Use demo OTP {DEMO_OTP}.</p> : null}
      </div>

      <p className="otp-resend">
        Resend OTP in <strong>00:45</strong>
      </p>

      <div className="otp-keypad">
        {KEYPAD.map((key, i) =>
          key === null ? (
            <span key={i} className="keypad-spacer" aria-hidden="true" />
          ) : (
            <button
              key={i}
              type="button"
              className="keypad-btn"
              onClick={() => handleKey(key)}
              aria-label={key === BACKSPACE ? 'Delete last digit' : String(key)}
            >
              {key === BACKSPACE ? <Delete size={26} strokeWidth={2} /> : key}
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default OtpScreen;
