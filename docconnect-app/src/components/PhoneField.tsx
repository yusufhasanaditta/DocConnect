import { BdFlagIcon } from './BrandIcons';

export const PHONE_LENGTH = 10;

interface PhoneFieldProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  autoFocus?: boolean;
}

/** +880 phone entry. Digits only, capped at the national subscriber length.
 *  inputMode="numeric" brings up the number pad on mobile. */
const PhoneField = ({ value, onChange, label, autoFocus }: PhoneFieldProps) => (
  <div className="form-group">
    {label ? <label className="form-label" htmlFor="phone">{label}</label> : null}
    <div className="field-wrap">
      <span className="dial-prefix">
        <BdFlagIcon />
        +880
      </span>
      <input
        id="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        aria-label="Phone number"
        className="form-input has-dial-prefix"
        placeholder="1712 345678"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, PHONE_LENGTH))}
        maxLength={PHONE_LENGTH}
        autoFocus={autoFocus}
      />
    </div>
  </div>
);

export default PhoneField;
