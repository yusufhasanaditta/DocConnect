import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface PasswordFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  autoComplete?: 'current-password' | 'new-password';
}

export const PASSWORD_MAX = 16;

/** Lock-prefixed password input with a show/hide toggle.
 *  Used on five screens; the toggle keeps its own local visibility state. */
const PasswordField = ({
  id,
  value,
  onChange,
  label,
  placeholder = '••••••••••••',
  autoComplete = 'current-password',
}: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="form-group">
      {label ? <label className="form-label" htmlFor={id}>{label}</label> : null}
      <div className="field-wrap">
        <span className="field-icon">
          <Lock size={20} strokeWidth={2} />
        </span>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className="form-input has-icon-left has-icon-right"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={PASSWORD_MAX}
          autoComplete={autoComplete}
          aria-label={label ?? 'Password'}
        />
        <button
          type="button"
          className="field-icon-right"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={20} strokeWidth={2} /> : <Eye size={20} strokeWidth={2} />}
        </button>
      </div>
    </div>
  );
};

export default PasswordField;
