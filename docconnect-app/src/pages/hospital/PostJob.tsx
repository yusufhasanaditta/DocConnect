import { useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { useAppState } from '../../context/AppStateContext';
import { useHospitalJobs } from '../../context/selectors';
import { useToast } from '../../hooks/useToast';
import { DEPARTMENTS, type HospitalJob } from '../../data/hospitalData';

const STEPS = ['Job Info', 'Requirements', 'Details', 'Review'] as const;
const TYPES = ['Full-time', 'Part-time', 'Locum'] as const;

const Stepper = ({ current }: { current: number }) => (
  <div className="stepper" aria-label={`Step ${current + 1} of ${STEPS.length}`}>
    {STEPS.map((label, i) => (
      <div key={label} style={{ display: 'contents' }}>
        {i > 0 && <span className={`stepper-line${i <= current ? ' is-done' : ''}`} aria-hidden="true" />}
        <div className={`stepper-node${i === current ? ' is-active' : i < current ? ' is-done' : ''}`}>
          <span className="stepper-dot">{i < current ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
          <span className="stepper-label">{label}</span>
        </div>
      </div>
    ))}
  </div>
);

const PostJob = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const toast = useToast();
  const { update } = useAppState();
  const editing = useHospitalJobs().find((j) => j.id === id);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: editing?.title ?? '',
    department: editing?.department ?? '',
    type: (editing?.type as (typeof TYPES)[number]) ?? 'Full-time',
    experience: editing?.experience ?? '',
    vacancies: editing?.vacancies ?? 1,
    qualification: editing?.qualification ?? '',
    salary: editing?.salary && editing.salary !== 'Negotiable' ? editing.salary : '',
    location: editing?.location ?? 'Dhaka',
    deadline: editing?.deadline ?? '',
    overview: editing?.overview ?? '',
    requirements: editing?.requirements.join('\n') ?? '',
    responsibilities: editing?.responsibilities.join('\n') ?? '',
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm({ ...form, [k]: v });

  const canAdvance =
    step === 0 ? form.title.trim().length > 0 && form.department !== '' : true;

  const back = () => (step === 0 ? navigate(-1) : setStep(step - 1));
  const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);
  const publish = () => {
    const job: HospitalJob = {
      ...(editing ?? {
        id: crypto.randomUUID(), state: 'Active', applications: 0, shortlisted: 0, interview: 0, hired: 0,
        posted: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      }),
      title: form.title.trim(), department: form.department, type: form.type, location: form.location,
      experience: form.experience || 'Any', vacancies: form.vacancies, qualification: form.qualification || 'MBBS',
      salary: form.salary || 'Negotiable', deadline: form.deadline || undefined, overview: form.overview.trim(),
      requirements: lines(form.requirements), responsibilities: lines(form.responsibilities),
    };
    update((s) => ({
      hospitalJobs: editing ? s.hospitalJobs.map((j) => (j.id === job.id ? job : j)) : [job, ...s.hospitalJobs],
    }));
    toast(editing ? 'Job updated' : 'Job posted');
    navigate(editing ? `/hospital/jobs/${editing.id}` : '/hospital/jobs');
  };
  const next = () => (step === STEPS.length - 1 ? publish() : setStep(step + 1));

  const review: [string, string][] = [
    ['Job Title', form.title || '—'],
    ['Department', form.department || '—'],
    ['Employment Type', form.type],
    ['Experience', form.experience || '—'],
    ['Vacancies', String(form.vacancies)],
    ['Qualification', form.qualification || '—'],
    ['Salary', form.salary || 'Negotiable'],
    ['Location', form.location],
    ['Deadline', form.deadline || '—'],
  ];

  return (
    <>
      <div className="screen">
        <TopBar title={editing ? 'Edit Job' : 'Post a Job'} subtitle={STEPS[step]} onBack={back} />
        <Stepper current={step} />

        <div className="screen-pad" style={{ paddingTop: 16 }}>
          {step === 0 && (
            <>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 4 }}>Job Information</h2>
              <p className="prose" style={{ marginBottom: 14 }}>Fill in the basic details of the job position.</p>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-title">Job Title</label>
                <input
                  id="pj-title"
                  className="form-input"
                  placeholder="e.g. Consultant Cardiologist"
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-dept">Department</label>
                <select id="pj-dept" className="form-input" value={form.department} onChange={(e) => set('department', e.target.value)}>
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => <option key={d.id}>{d.name}</option>)}
                </select>
              </div>

              <div className="form-group">
                <span className="form-label">Employment Type</span>
                <div className="seg-group" role="group" aria-label="Employment type">
                  {TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`seg-btn${form.type === t ? ' is-on' : ''}`}
                      onClick={() => set('type', t)}
                      aria-pressed={form.type === t}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-exp">Experience Required</label>
                <select id="pj-exp" className="form-input" value={form.experience} onChange={(e) => set('experience', e.target.value)}>
                  <option value="">Select experience</option>
                  <option>1+ Years</option>
                  <option>3+ Years</option>
                  <option>5+ Years</option>
                  <option>10+ Years</option>
                </select>
              </div>

              <div className="form-group">
                <span className="form-label">Number of Vacancies</span>
                <div className="stepper-field">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => set('vacancies', Math.max(1, form.vacancies - 1))}
                    aria-label="Fewer vacancies"
                  >
                    <Minus size={17} />
                  </button>
                  <span className="stepper-value">{form.vacancies}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => set('vacancies', form.vacancies + 1)}
                    aria-label="More vacancies"
                  >
                    <Plus size={17} />
                  </button>
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 4 }}>Requirements</h2>
              <p className="prose" style={{ marginBottom: 14 }}>What the candidate must bring to the role.</p>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-qual">Qualification</label>
                <input
                  id="pj-qual"
                  className="form-input"
                  placeholder="e.g. FCPS / MD in Cardiology"
                  value={form.qualification}
                  onChange={(e) => set('qualification', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-req">Requirements</label>
                <textarea
                  id="pj-req"
                  className="form-input"
                  style={{ minHeight: 110 }}
                  placeholder="One per line — BMDC registration, years of experience, certifications..."
                  value={form.requirements}
                  onChange={(e) => set('requirements', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-resp">Responsibilities</label>
                <textarea
                  id="pj-resp"
                  className="form-input"
                  style={{ minHeight: 110 }}
                  placeholder="One per line — clinical duties, supervision, on-call..."
                  value={form.responsibilities}
                  onChange={(e) => set('responsibilities', e.target.value)}
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 4 }}>Job Details</h2>
              <p className="prose" style={{ marginBottom: 14 }}>Compensation, location and how long the post stays open.</p>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-sal">Salary</label>
                <input
                  id="pj-sal"
                  className="form-input"
                  placeholder="e.g. Negotiable, or ৳ 90,000 / month"
                  value={form.salary}
                  onChange={(e) => set('salary', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-loc">Location</label>
                <select id="pj-loc" className="form-input" value={form.location} onChange={(e) => set('location', e.target.value)}>
                  <option>Dhaka</option>
                  <option>Chattogram</option>
                  <option>Sylhet</option>
                  <option>Rajshahi</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-dead">Application Deadline</label>
                <input
                  id="pj-dead"
                  type="date"
                  className="form-input"
                  value={form.deadline}
                  onChange={(e) => set('deadline', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pj-ovr">Job Overview</label>
                <textarea
                  id="pj-ovr"
                  className="form-input"
                  style={{ minHeight: 110 }}
                  placeholder="A short summary of the role and the team."
                  value={form.overview}
                  onChange={(e) => set('overview', e.target.value)}
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="section-title" style={{ textAlign: 'left', marginBottom: 4 }}>Review &amp; Publish</h2>
              <p className="prose" style={{ marginBottom: 14 }}>Check the details before this goes live to doctors.</p>

              <dl className="card" style={{ padding: '2px 14px' }}>
                {review.map(([k, v]) => (
                  <div key={k} className="review-row">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>

              <SectionHeader title="Visibility" />
              <p className="prose">
                This post will appear in doctor job search and be sent to matching doctors who are
                open to opportunities in {form.department || 'this department'}.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-outline-gray" onClick={back}>
          {step === 0 ? 'Cancel' : 'Back'}
        </button>
        <button type="button" className="btn-primary" onClick={next} disabled={!canAdvance}>
          {step === STEPS.length - 1 ? (editing ? 'Save Changes' : 'Publish Job') : 'Next'}
        </button>
      </div>
    </>
  );
};

export default PostJob;
