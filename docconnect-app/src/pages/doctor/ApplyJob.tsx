import { useState } from 'react';
import { Check, FileText, Plus, Upload, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { JOBS, ME } from '../../data/doctorData';

const STEPS = ['Basic Info', 'Resume', 'Review'] as const;

const INITIAL_DOCS = [
  { id: 'cv', name: 'Farhana_Islam_CV.pdf', meta: 'PDF · 1.2 MB', primary: true },
  { id: 'bmdc', name: 'BMDC Certificate', meta: 'BMDC_Cert.pdf' },
  { id: 'exp', name: 'Experience Certificate', meta: 'Experience.pdf' },
  { id: 'fcps', name: 'Academic Certificate', meta: 'FCPS_Certificate.pdf' },
];

const Stepper = ({ current }: { current: number }) => (
  <div className="stepper" aria-label={`Step ${current + 1} of ${STEPS.length}`}>
    {STEPS.map((label, i) => (
      <div key={label} style={{ display: 'contents' }}>
        {i > 0 && <span className={`stepper-line${i <= current ? ' is-done' : ''}`} aria-hidden="true" />}
        <div className={`stepper-node${i === current ? ' is-active' : i < current ? ' is-done' : ''}`}>
          <span className="stepper-dot">{i < current ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
          <span className="stepper-label">{label}</span>
        </div>
      </div>
    ))}
  </div>
);

const ApplyJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const job = JOBS.find((j) => j.id === id);

  const [step, setStep] = useState(0);
  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [confirmed, setConfirmed] = useState(false);
  const [form, setForm] = useState({
    name: ME.name,
    email: 'farhana.islam@gmail.com',
    phone: '+880 1712 345678',
    location: 'Dhaka, Bangladesh',
    experience: '6 Years',
    position: ME.title,
    notice: '30 Days',
  });

  if (!job) {
    return (
      <div className="screen">
        <TopBar title="Apply" />
        <EmptyState icon={<FileText size={26} />} title="Job not found" note="This posting may have been closed." />
      </div>
    );
  }

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const back = () => (step === 0 ? navigate(-1) : setStep(step - 1));
  const next = () => (step === STEPS.length - 1 ? navigate('/app/submitted') : setStep(step + 1));

  const review: [string, string][] = [
    ['Full Name', form.name],
    ['Email', form.email],
    ['Phone Number', form.phone],
    ['Experience', form.experience],
    ['Current Position', form.position],
    ['Notice Period', form.notice],
    ['Resume', docs[0]?.name ?? '—'],
  ];

  return (
    <>
      <div className="screen">
        <TopBar title="Apply for Job" subtitle={job.title} onBack={back} />
        <Stepper current={step} />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          {step === 0 && (
            <>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 14 }}>Basic Information</h2>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-name">Full Name</label>
                <input id="ap-name" className="form-input" value={form.name} onChange={set('name')} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-email">Email</label>
                <input id="ap-email" type="email" className="form-input" value={form.email} onChange={set('email')} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-phone">Phone Number</label>
                <input id="ap-phone" type="tel" className="form-input" value={form.phone} onChange={set('phone')} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-loc">Current Location</label>
                <select id="ap-loc" className="form-input" value={form.location} onChange={set('location')}>
                  <option>Dhaka, Bangladesh</option>
                  <option>Chattogram, Bangladesh</option>
                  <option>Sylhet, Bangladesh</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-exp">Total Experience</label>
                <input id="ap-exp" className="form-input" value={form.experience} onChange={set('experience')} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-pos">Current Position</label>
                <input id="ap-pos" className="form-input" value={form.position} onChange={set('position')} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-notice">Notice Period</label>
                <select id="ap-notice" className="form-input" value={form.notice} onChange={set('notice')}>
                  <option>Immediate</option>
                  <option>30 Days</option>
                  <option>60 Days</option>
                </select>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 14 }}>Upload Resume / CV</h2>
              <div className="card-list">
                {docs.map((d) => (
                  <div key={d.id} className="file-row">
                    <span className="file-icon"><FileText size={19} aria-hidden="true" /></span>
                    <span className="file-body">
                      <span className="file-name">{d.name}</span>
                      <span className="file-meta">{d.meta}</span>
                    </span>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove ${d.name}`}
                      onClick={() => setDocs(docs.filter((x) => x.id !== d.id))}
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 12 }}>
                <button type="button" className="upload-drop">
                  <Upload size={18} aria-hidden="true" /> Browse File
                </button>
              </div>

              <p className="settings-label">Additional Documents (Optional)</p>
              <button type="button" className="settings-row">
                <Plus size={18} aria-hidden="true" />
                <span>Add Another Document</span>
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 14 }}>Review Your Application</h2>
              <div className="card" style={{ padding: 14, marginBottom: 14 }}>
                <p className="detail-title" style={{ fontSize: 15 }}>{job.title}</p>
                <p className="detail-sub" style={{ fontSize: 13 }}>{job.department} · {job.hospital}</p>
              </div>

              <dl className="card" style={{ padding: '2px 14px' }}>
                {review.map(([k, v]) => (
                  <div key={k} className="review-row">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>

              <button
                type="button"
                className={`option-card${confirmed ? ' is-selected' : ''}`}
                style={{ marginTop: 14 }}
                onClick={() => setConfirmed(!confirmed)}
                aria-pressed={confirmed}
              >
                <span className="option-mark">{confirmed ? <Check size={13} strokeWidth={3} /> : null}</span>
                <span className="option-body">
                  <span className="option-note" style={{ marginTop: 0 }}>
                    I confirm that all the information provided is true.
                  </span>
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={back}>
          Back
        </button>
        <button
          type="button"
          className="btn-primary"
          style={{ flex: 2 }}
          onClick={next}
          disabled={step === 2 && !confirmed}
        >
          {step === STEPS.length - 1 ? 'Submit Application' : 'Next'}
        </button>
      </div>
    </>
  );
};

export default ApplyJob;
