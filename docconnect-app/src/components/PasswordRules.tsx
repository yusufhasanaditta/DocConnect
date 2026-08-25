import { Check } from 'lucide-react';
import { PASSWORD_RULES } from '../utils/password';

/** Live password strength checklist. The rows previously rendered green
 *  unconditionally, which told the user a rule was met before it was. */
const PasswordRules = ({ value }: { value: string }) => (
  <ul className="rule-list">
    {PASSWORD_RULES.map(({ label, test }) => {
      const met = test(value);
      return (
        <li key={label} className={`rule-item${met ? ' is-met' : ''}`}>
          <Check size={16} aria-hidden="true" />
          <span>{label}</span>
          <span className="sr-only">{met ? ' — met' : ' — not met'}</span>
        </li>
      );
    })}
  </ul>
);

export default PasswordRules;
