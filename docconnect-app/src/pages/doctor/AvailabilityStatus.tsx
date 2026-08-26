import { useState } from 'react';
import { Check, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { AVAILABILITY, ME, type Availability } from '../../data/doctorData';

const NOTES: Record<Availability, string> = {
  open: 'Actively looking. Your profile appears in hospital talent searches.',
  locum: 'Available for short-term, on-call or part-time shifts.',
  employed: 'Not looking. Hidden from hospital search by default.',
  unspecified: 'No signal shared with hospitals.',
};

const ORDER: Availability[] = ['open', 'locum', 'employed', 'unspecified'];

const AvailabilityStatus = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<Availability>(ME.availability);
  const [visibleToHospitals, setVisible] = useState(true);

  return (
    <>
      <div className="screen">
        <TopBar title="Availability Status" />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6, textAlign: 'left' }}>
            This is the signal hospitals search on. Keep it current so the right
            opportunities reach you.
          </p>

          <SectionHeader title="Set your status" />
          {ORDER.map((key) => (
            <button
              key={key}
              type="button"
              className={`option-card${status === key ? ' is-selected' : ''}`}
              onClick={() => setStatus(key)}
              aria-pressed={status === key}
            >
              <span
                className="status-dot"
                style={{ color: `var(--tone-${AVAILABILITY[key].tone}-fg)`, width: 11, height: 11 }}
                aria-hidden="true"
              />
              <span className="option-body">
                <span className="option-name">{AVAILABILITY[key].label}</span>
                <span className="option-note">{NOTES[key]}</span>
              </span>
              <span className="option-mark">{status === key ? <Check size={13} strokeWidth={3} /> : null}</span>
            </button>
          ))}

          <SectionHeader title="Privacy" />
          <button
            type="button"
            className="settings-row"
            onClick={() => setVisible(!visibleToHospitals)}
            aria-pressed={visibleToHospitals}
          >
            <Eye size={18} aria-hidden="true" />
            <span>Visible to verified hospitals only</span>
            <span className={`toggle${visibleToHospitals ? ' is-on' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-primary" onClick={() => navigate(-1)}>
          Save Status
        </button>
      </div>
    </>
  );
};

export default AvailabilityStatus;
