import { useState } from 'react';
import { Check, Eye, EyeOff, Lock } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';

const RULES = [
  { id: 'len', label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { id: 'num', label: 'Contains a number', test: (v: string) => /\d/.test(v) },
  { id: 'case', label: 'Upper and lower case letters', test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
];

const ChangePassword = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const settingsPath = pathname.startsWith('/hospital') ? '/hospital/settings' : '/app/settings';
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);

  const passed = RULES.filter((r) => r.test(next));
  const strongEnough = passed.length === RULES.length;
  const matches = next.length > 0 && next === confirm;
  const canSubmit = current.length > 0 && strongEnough && matches;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setDone(true);
  };

  if (done) {
    return (
      <div className="screen">
        <TopBar title="Change Password" />
        <div className="screen-pad" style={{ paddingTop: 40, textAlign: 'center' }}>
          <span className="success-badge" aria-hidden="true"><Check size={30} strokeWidth={3} /></span>
          <h2 className="section-title" style={{ marginTop: 16 }}>Password updated</h2>
          <p className="muted-text" style={{ marginTop: 6 }}>
            Use your new password the next time you sign in.
          </p>
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: 24, width: '100%' }}
            onClick={() => navigate(settingsPath)}
          >
            Back to Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <form className="screen" onSubmit={submit}>
        <TopBar title="Change Password" />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <div className="help-hero">
            <span className="help-hero-icon"><Lock size={22} aria-hidden="true" /></span>
            <div>
              <p className="help-hero-title">Keep your account secure</p>
              <p className="help-hero-note">Choose a password you do not use anywhere else.</p>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 16 }}>
            <label className="form-label" htmlFor="cp-current">Current password</label>
            <input
              id="cp-current"
              type={show ? 'text' : 'password'}
              className="form-input"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="cp-new">New password</label>
            <div className="input-affix">
              <input
                id="cp-new"
                type={show ? 'text' : 'password'}
                className="form-input"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="input-affix-btn"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <ul className="pw-rules">
            {RULES.map((r) => {
              const ok = r.test(next);
              return (
                <li key={r.id} className={`pw-rule${ok ? ' is-ok' : ''}`}>
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                  {r.label}
                </li>
              );
            })}
          </ul>

          <div className="form-group">
            <label className="form-label" htmlFor="cp-confirm">Confirm new password</label>
            <input
              id="cp-confirm"
              type={show ? 'text' : 'password'}
              className="form-input"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
            {confirm.length > 0 && !matches && (
              <p className="field-hint" style={{ color: 'var(--danger-color)' }}>Passwords do not match.</p>
            )}
          </div>
        </div>
      </form>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button type="button" className="btn-primary" style={{ flex: 2 }} disabled={!canSubmit} onClick={submit}>
          Update Password
        </button>
      </div>
    </>
  );
};

export default ChangePassword;
