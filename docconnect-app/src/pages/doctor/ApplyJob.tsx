import { useState, type FormEvent } from 'react';
import { FileText, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import UploadField from '../../components/health/UploadField';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useOpenJobs } from '../../hooks/useJobs';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import type { JobApply } from '../../lib/clinicTypes';

const ApplyJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { t, n, p } = useLang();
  const { view, act } = useCare();
  const job = useOpenJobs().find((j) => j.id === id);
  const last = view.applies[0];
  const [cv, setCv] = useState<JobApply['files'][number]>();
  const [more, setMore] = useState<JobApply['files']>([]);
  const [busy, setBusy] = useState(false);
  if (!job) return <div className="screen"><TopBar title={t('Apply', 'আবেদন')} /><EmptyState icon={<FileText size={26} />} title={t('This job is closed', 'চাকরিটি বন্ধ')} note={t('Other open jobs are on the Jobs page.', 'খোলা অন্য চাকরি চাকরির পাতায় আছে।')} /></div>;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const done = await act({ type: 'job.apply', jobId: job.id, note: String(f.get('note')), phone: String(f.get('phone')), years: Number(f.get('years')), notice: String(f.get('notice')), files: [...(cv ? [cv] : []), ...more] });
    setBusy(false);
    if (!done) return;
    toast(t('Application sent', 'আবেদন পাঠানো হয়েছে'));
    const mine = done.applies.find((x) => x.jobId === job.id && x.stage !== 'Withdrawn');
    navigate(mine ? `/app/applications/${mine.id}` : '/app/applications', { replace: true });
  };
  return (
    <>
      <div className="screen">
        <TopBar title={t('Apply', 'আবেদন')} subtitle={`${job.title}, ${job.place}`} />
        <form id="apply" className="screen-pad work-page c-form" onSubmit={submit}>
          <section className="c-card c-form">
            <h2 className="c-h2">{p(careDoctor(view.me.id)?.name ?? [view.me.name, view.me.name])}</h2>
            <p className="c-sub">{t('Your name, degrees and BMDC number go from your profile.', 'আপনার নাম, ডিগ্রি ও বিএমডিসি নম্বর প্রোফাইল থেকে যাবে।')}</p>
            <div className="two-col">
              <label className="c-field"><span>{t('Mobile number', 'মোবাইল নম্বর')}</span><input className="form-input" name="phone" type="tel" inputMode="numeric" required pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX" defaultValue={last?.phone} /></label>
              <label className="c-field"><span>{t('Years of experience', 'অভিজ্ঞতা (বছর)')}</span><input className="form-input" name="years" type="number" min={0} max={70} required defaultValue={last?.years ?? careDoctor(view.me.id)?.years} /></label>
            </div>
            <label className="c-field"><span>{t('When you can start', 'কবে থেকে পারবেন')}</span><select className="form-input" name="notice" defaultValue="30 days"><option value="Now">{t('Now', 'এখনই')}</option><option value="30 days">{t('After 30 days', '৩০ দিন পরে')}</option><option value="60 days">{t('After 60 days', '৬০ দিন পরে')}</option></select></label>
          </section>
          <section className="c-card c-form">
            <h2 className="c-h2">{t('Your CV', 'আপনার সিভি')}</h2>
            <UploadField value={cv?.id ?? ''} onChange={(file, name) => setCv({ id: file, name })} label={t('Add your CV', 'সিভি দিন')} />
          </section>
          <section className="c-card c-form">
            <h2 className="c-h2">{t('Certificates, if you want', 'সনদ, চাইলে')}</h2>
            {more.map((f) => <div key={f.id} className="file-row"><span className="file-icon"><FileText size={19} aria-hidden="true" /></span><span className="file-body"><span className="file-name">{f.name}</span></span><button type="button" className="icon-btn" aria-label={t(`Remove ${f.name}`, `${f.name} সরান`)} onClick={() => setMore(more.filter((x) => x !== f))}><X size={17} /></button></div>)}
            {more.length < 5 ? <UploadField value="" onChange={(file, name) => setMore((m) => [...m, { id: file, name }])} label={t('Add a certificate', 'সনদ যোগ করুন')} /> : <p className="c-hint">{t('Five at most.', `সর্বোচ্চ ${n(5)}টি।`)}</p>}
          </section>
          <section className="c-card">
            <label className="c-field"><span>{t('Why you suit this job', 'কেন আপনি এই পদের জন্য উপযুক্ত')}</span><textarea className="form-input" name="note" rows={5} maxLength={3000} /></label>
          </section>
          <p className="c-hint">{t(`Only ${job.place} sees this application.`, `আবেদনটি শুধু ${job.place} দেখবে।`)}</p>
        </form>
      </div>
      <div className="sticky-actions"><button type="submit" form="apply" className="btn-primary" disabled={busy}>{busy ? t('Sending', 'পাঠানো হচ্ছে') : t('Send application', 'আবেদন পাঠান')}</button></div>
    </>
  );
};

export default ApplyJob;
