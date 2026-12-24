import { useState } from 'react';
import { Check, MailOpen, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, SectionHeader, TopBar, Verified } from '../../components/doctor/Primitives';
import { useDiscoverableDoctors, useHospital } from '../../context/selectors';
import { findDoctor } from '../../data/directoryData';
import { useHiring } from '../../hooks/useJobs';
import { useToast } from '../../hooks/useToast';

const MAX = 200;

/** Invite a doctor to apply for a specific opening. Pre-selects the doctor
 *  when arriving from their profile. */
const InviteDoctor = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preset = params.get('doctor');

  const toast = useToast();
  const hospital = useHospital();
  const doctors = useDiscoverableDoctors();
  const openJobs = useHiring().jobs.filter((j) => j.state === 'Active');
  const [doctorId, setDoctorId] = useState(preset ?? '');
  const [jobId, setJobId] = useState(openJobs[0]?.id ?? '');
  const [note, setNote] = useState('');
  const [query, setQuery] = useState('');

  const doctor = doctors.find((d) => d.id === doctorId) ?? findDoctor(doctorId);
  const job = openJobs.find((j) => j.id === jobId);
  const matches = query
    ? doctors.filter((d) => d.name.toLowerCase().includes(query.toLowerCase())).slice(0, 4)
    : [];

  return (
    <>
      <div className="screen">
        <TopBar title="Invite a Doctor" />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <div className="invite-hero">
            <span className="invite-hero-icon">
              <MailOpen size={26} aria-hidden="true" />
            </span>
            <p className="invite-hero-title">Invite a doctor to apply</p>
            <p className="invite-hero-note">
              Send a direct invitation for one of your open positions. The doctor gets a
              notification and can apply in one tap.
            </p>
          </div>

          <SectionHeader title="Position" />
          {openJobs.map((j) => (
            <button
              key={j.id}
              type="button"
              className={`option-card${jobId === j.id ? ' is-selected' : ''}`}
              onClick={() => setJobId(j.id)}
              aria-pressed={jobId === j.id}
            >
              <Avatar src={hospital.logo} name={hospital.name} size={38} hospital />
              <span className="option-body">
                <span className="option-name">{j.title}</span>
                <span className="option-note">{j.department} Department, {j.type}</span>
              </span>
              <span className="option-mark">{jobId === j.id ? <Check size={13} strokeWidth={3} /> : null}</span>
            </button>
          ))}

          <SectionHeader title="Doctor" />
          {doctor ? (
            <div className="applicant-strip">
              <Avatar src={doctor.avatar} name={doctor.name} size={44} />
              <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                <p className="applicant-name">
                  {doctor.name}
                  <Verified size={13} />
                </p>
                <p className="applicant-meta">{doctor.specialty}, {doctor.years} yrs</p>
              </div>
              <button type="button" className="section-action" onClick={() => setDoctorId('')}>
                Change
              </button>
            </div>
          ) : (
            <>
              <div className="search-field">
                <Search size={18} aria-hidden="true" />
                <input
                  className="search-input"
                  placeholder="Search doctor by name..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search doctor by name"
                />
              </div>
              {matches.length > 0 && (
                <ul className="mention-list" style={{ borderRadius: 14, marginTop: 8, border: '1px solid var(--border-color)' }}>
                  {matches.map((d) => (
                    <li key={d.id}>
                      <button
                        type="button"
                        className="mention-opt"
                        onClick={() => { setDoctorId(d.id); setQuery(''); }}
                      >
                        <Avatar src={d.avatar} name={d.name} size={32} />
                        <span>
                          <span className="mention-name">{d.name}</span>
                          <span className="mention-role">{d.specialty}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          <SectionHeader title="Personal message (optional)" />
          <textarea
            className="form-input"
            style={{ minHeight: 110 }}
            placeholder="Add a personal note explaining why this role suits them..."
            value={note}
            maxLength={MAX}
            onChange={(e) => setNote(e.target.value)}
            aria-label="Personal message"
          />
          <p className="composer-count">{note.length}/{MAX}</p>
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" onClick={() => navigate(-1)}>
          Cancel
        </button>
        <button
          type="button"
          className="btn-primary"
          disabled={!doctor || !job}
          onClick={() => { toast(`Invitation sent to ${doctor?.name}`); navigate('/hospital/doctors'); }}
        >
          Send Invitation
        </button>
      </div>
    </>
  );
};

export default InviteDoctor;
