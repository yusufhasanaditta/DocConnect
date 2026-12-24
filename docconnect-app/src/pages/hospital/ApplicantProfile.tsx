import { useState } from 'react';
import { CalendarPlus, CheckCircle2, Phone, UserX } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { ApplicantFace } from '../../components/jobs/ApplicantCard';
import FileView from '../../components/health/FileView';
import { InterviewCard, JobTalk, StageLog, StageTag } from '../../components/jobs/JobBits';
import { SPECIALTIES, careDoctor, type Pair } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useHiring } from '../../hooks/useJobs';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { JOB_STAGE } from '../../lib/careStatus';
import type { JobStage } from '../../lib/clinicTypes';
import { NEXT_STAGE } from '../../lib/selfRules';

const WORDS: Partial<Record<JobStage, Pair>> = {
  Shortlisted: ['You are on our shortlist. We will contact you about the next step.', 'আপনি আমাদের বাছাই তালিকায় আছেন। পরের ধাপ জানানো হবে।'],
  Offered: ['We would like to offer you this post. The letter will follow.', 'আমরা আপনাকে এই পদে নিতে চাই। চিঠি পাঠানো হবে।'],
  Hired: ['Welcome to the team.', 'আমাদের দলে স্বাগতম।'],
  Rejected: ['Thank you for applying. We chose someone else this time.', 'আবেদনের জন্য ধন্যবাদ। এবার আমরা অন্য একজনকে নিয়েছি।'],
};
const NOTICE: Record<string, Pair> = { Now: ['Now', 'এখনই'], '30 days': ['After 30 days', '৩০ দিন পরে'], '60 days': ['After 60 days', '৬০ দিন পরে'] };

/** One application: who, what they sent, where it stands, and the next step. */
const ApplicantProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { t, p, n } = useLang();
  const { act } = useCare();
  const x = useHiring().applies.find((a) => a.id === id);
  const [to, setTo] = useState<JobStage>();
  const [note, setNote] = useState('');
  if (!x) return <div className="screen"><TopBar title={t('Applicant', 'আবেদনকারী')} /><EmptyState icon={<UserX size={26} />} title={t('Applicant not found', 'আবেদনকারীকে পাওয়া যায়নি')} note={t('They may have withdrawn.', 'তিনি হয়তো আবেদন তুলে নিয়েছেন।')} /></div>;
  const d = careDoctor(x.doctorId);
  const pick = (s: JobStage) => { if (s === 'Interview') navigate(`/hospital/interviews/new?applicant=${x.id}`); else { setTo(s); setNote(p(WORDS[s] ?? ['', ''])); } };
  const save = async () => { if (to && await act({ type: 'job.stage', id: x.id, stage: to, note })) { toast(p(JOB_STAGE[to].label)); setTo(undefined); } };
  const facts = [
    [t('Experience', 'অভিজ্ঞতা'), t(`${x.years} years`, `${n(x.years)} বছর`)], [t('Can start', 'শুরু করতে পারবেন'), p(NOTICE[x.notice] ?? [x.notice, x.notice])],
    ...(d ? [[t('Specialty', 'বিশেষত্ব'), p(SPECIALTIES[d.specialty])], [t('Degrees', 'ডিগ্রি'), d.degrees], [t('BMDC number, as given', 'বিএমডিসি নম্বর, যেমন দিয়েছেন'), d.bmdc]] : []),
  ];
  return (
    <div className="screen">
      <TopBar title={t('Applicant', 'আবেদনকারী')} />
      <div className="screen-pad work-page">
        <article className="c-card ref-card">
          <header><ApplicantFace apply={x} size={56} /><span><strong>{d ? p(d.name) : x.name}</strong>{d ? <small>{p(d.title)}</small> : null}<small><Link to={`/hospital/jobs/${x.jobId}`}>{x.jobTitle}</Link></small></span><StageTag stage={x.stage} /></header>
          <dl className="fact-list">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <a className="c-btn c-btn--soft" href={`tel:+88${x.phone}`}><Phone size={17} aria-hidden="true" /> {n(x.phone)}</a>
        </article>
        {NEXT_STAGE[x.stage].length ? (
          <section className="c-card c-form">
            <h2 className="c-h2">{t('Next step', 'পরের ধাপ')}</h2>
            <div className="doc-actions">{NEXT_STAGE[x.stage].filter((s) => s !== x.stage).map((s) => <button key={s} type="button" className={`c-btn ${s === 'Rejected' ? 'c-btn--quiet' : 'c-btn--soft'}`} aria-pressed={to === s} onClick={() => pick(s)}>{p(JOB_STAGE[s].label)}</button>)}</div>
            {to ? <><label className="c-field"><span>{t('What the doctor reads', 'ডাক্তার যা পড়বেন')}</span><textarea className="form-input" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label><button type="button" className="c-btn c-btn--primary" onClick={save}>{t('Save and tell the doctor', 'রাখুন ও ডাক্তারকে জানান')}</button></> : null}
          </section>
        ) : null}
        {x.interview ? <InterviewCard at={x.interview} /> : null}
        {x.interview && x.stage === 'Interview' ? <div className="doc-actions"><Link className="c-btn c-btn--soft" to={`/hospital/interviews/new?applicant=${x.id}`}><CalendarPlus size={17} aria-hidden="true" /> {t('Change the time', 'সময় বদলান')}</Link>{x.interview.met ? null : <button type="button" className="c-btn c-btn--quiet" onClick={() => act({ type: 'job.met', id: x.id })}><CheckCircle2 size={17} aria-hidden="true" /> {t('Mark as held', 'হয়ে গেছে')}</button>}</div> : null}
        <section className="c-card c-form">
          <h2 className="c-h2">{t('What they sent', 'যা পাঠিয়েছেন')}</h2>
          {x.note ? <p>{x.note}</p> : null}
          {x.files.map((f) => <FileView key={f.id} id={f.id} label={f.name} />)}
          {x.files.length ? null : <p className="c-sub">{t('No CV was added.', 'সিভি যোগ করা হয়নি।')}</p>}
        </section>
        <JobTalk apply={x} side="place" />
        <section className="c-card"><h2 className="c-h2">{t('History', 'আগের ধাপ')}</h2><StageLog apply={x} /></section>
      </div>
    </div>
  );
};

export default ApplicantProfile;
