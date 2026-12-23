import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, HeartPulse, Stethoscope } from 'lucide-react';

type Account = 'patient' | 'doctor' | 'hospital';

const OPTIONS: { type: Account; Icon: typeof Stethoscope; title: string; blurb: string }[] = [
  {
    type: 'patient',
    Icon: HeartPulse,
    title: 'I need care',
    blurb: 'Find a doctor, book and follow your serial. No account needed to look',
  },
  {
    type: 'doctor',
    Icon: Stethoscope,
    title: 'I am a Doctor',
    blurb: 'Join as a medical professional to connect with peers',
  },
  {
    type: 'hospital',
    Icon: Building2,
    title: 'I am a Hospital / Clinic',
    blurb: 'Create an institution account to recruit professionals',
  },
];

const AccountType = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Account | null>(null);

  const handleSelect = (type: Account) => {
    setSelected(type);
    // Brief pause so the selected state is visible before the route changes.
    setTimeout(() => (type === 'patient' ? navigate('/care') : navigate('/auth/identify', { state: { accountType: type } })), 250);
  };

  return (
    <div className="auth-screen page-transition">
      <h2 className="auth-title">I am creating account as</h2>
      <p className="auth-subtitle">Choose the option that best<br />describes you</p>

      <div className="account-type-list">
        {OPTIONS.map(({ type, Icon, title, blurb }) => (
          <button
            key={type}
            type="button"
            className={`account-type-card${selected === type ? ' is-selected' : ''}`}
            onClick={() => handleSelect(type)}
            aria-pressed={selected === type}
          >
            <span className="account-type-icon">
              <Icon size={28} strokeWidth={2} aria-hidden="true" />
            </span>
            <span>
              <h3>{title}</h3>
              <p>{blurb}</p>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AccountType;
