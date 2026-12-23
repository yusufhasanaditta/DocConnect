import { useState } from 'react';
import { Check, UserX } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, EmptyState, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import { useApplicants } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';
import { PIPELINE_STAGES, stageTone, type Stage } from '../../data/hospitalData';

const STEPS = ['Status', 'Message', 'Review'] as const;

const TEMPLATE: Record<Stage, string> = {
  Applied: 'Thank you for applying. We have received your application and will be in touch.',
  Shortlisted: 'We are pleased to let you know your profile has been shortlisted. Our team will contact you shortly to arrange the next step.',
  Interview: 'We would like to invite you to an interview. Please let us know which times suit you this week.',
  Offered: 'Congratulations. We would like to offer you the position and will send the formal letter shortly.',
  Hired: 'Welcome to the team. We have received your signed offer and will be in touch about your joining date.',
  Rejected: 'Thank you for your interest. On this occasion we have decided to progress other candidates, but we will keep your profile on file.',
};

const UpdateStatus = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { applicants, setStage: saveStage } = useApplicants();
  const applicant = applicants.find((a) => a.id === id);

  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<Stage>(applicant?.stage ?? 'Applied');
  const [note, setNote] = useState(TEMPLATE[applicant?.stage ?? 'Applied']);
  const [notify, setNotify] = useState(true);

  if (!applicant) {
    return (
      <div className="screen">
        <TopBar title="Update Status" />
        <EmptyState icon={<UserX size={26} />} title="Applicant not found" note="This application may have been withdrawn." />
      </div>
    );
  }

  const options: Stage[] = [...PIPELINE_STAGES, 'Rejected'];
  const back = () => (step === 0 ? navigate(-1) : setStep(step - 1));
  const next = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    saveStage(applicant.id, stage);
    toast(stage === 'Rejected' ? 'Marked as not selected' : `Moved to ${stage}`);
    navigate(`/hospital/applicants/${applicant.id}`, { replace: true });
  };

  const pick = (s: Stage) => {
    setStage(s);
    setNote(TEMPLATE[s]);
  };

  return (
    <>
      <div className="screen">
        <TopBar title="Update Status" subtitle={applicant.name} onBack={back} />

        <div className="stepper" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
          {STEPS.map((label, i) => (
            <div key={label} style={{ display: 'contents' }}>
              {i > 0 && <span className={`stepper-line${i <= step ? ' is-done' : ''}`} aria-hidden="true" />}
              <div className={`stepper-node${i === step ? ' is-active' : i < step ? ' is-done' : ''}`}>
                <span className="stepper-dot">{i < step ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
                <span className="stepper-label">{label}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          <div className="applicant-strip">
            <Avatar src={applicant.avatar} name={applicant.name} size={42} />
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <p className="applicant-name">{applicant.name}</p>
              <p className="applicant-meta">{applicant.specialty}</p>
            </div>
            <Tag tone={stageTone[applicant.stage]}>{applicant.stage}</Tag>
          </div>

          {step === 0 && (
            <>
              <SectionHeader title="Move to" />
              {options.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`option-card${stage === s ? ' is-selected' : ''}`}
                  onClick={() => pick(s)}
                  aria-pressed={stage === s}
                >
                  <span className={`tag tone-${stageTone[s]}`}>{s}</span>
                  <span className="option-body">
                    <span className="option-note" style={{ marginTop: 0 }}>{TEMPLATE[s].slice(0, 62)}…</span>
                  </span>
                  <span className="option-mark">{stage === s ? <Check size={13} strokeWidth={3} /> : null}</span>
                </button>
              ))}
            </>
          )}

          {step === 1 && (
            <>
              <SectionHeader title="Message to the applicant" />
              <p className="prose" style={{ marginBottom: 10 }}>
                Edit the template or write your own. This is what {applicant.name.split(' ')[1]} will see.
              </p>
              <textarea
                className="form-input"
                style={{ minHeight: 150 }}
                value={note}
                maxLength={300}
                onChange={(e) => setNote(e.target.value)}
                aria-label="Message to the applicant"
              />
              <p className="composer-count">{note.length}/300</p>

              <button
                type="button"
                className="settings-row"
                onClick={() => setNotify(!notify)}
                aria-pressed={notify}
              >
                <span>Notify by push and email</span>
                <span className={`toggle${notify ? ' is-on' : ''}`} aria-hidden="true" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <SectionHeader title="Review" />
              <dl className="card" style={{ padding: '2px 14px' }}>
                <div className="review-row"><dt>Applicant</dt><dd>{applicant.name}</dd></div>
                <div className="review-row"><dt>From</dt><dd>{applicant.stage}</dd></div>
                <div className="review-row"><dt>To</dt><dd>{stage}</dd></div>
                <div className="review-row"><dt>Notify</dt><dd>{notify ? 'Push and email' : 'In-app only'}</dd></div>
              </dl>

              <SectionHeader title="Message preview" />
              <div className="preview-bubble">{note}</div>
            </>
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" onClick={back}>
          {step === 0 ? 'Cancel' : 'Back'}
        </button>
        <button type="button" className="btn-primary" onClick={next}>
          {step === STEPS.length - 1 ? 'Confirm Update' : 'Next'}
        </button>
      </div>
    </>
  );
};

export default UpdateStatus;
