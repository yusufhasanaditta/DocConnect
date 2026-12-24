import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TopBar } from '../../components/doctor/Primitives';
import { useCare } from '../../context/careContext';
import { DEPARTMENTS } from '../../data/hospitalData';
import { useHiring } from '../../hooks/useJobs';
import { useNow } from '../../hooks/useNow';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import { JOB_TYPE } from '../../lib/careStatus';
import type { JobPost } from '../../lib/clinicTypes';

const TYPES = Object.keys(JOB_TYPE) as JobPost['type'][];

const PostJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { t, p } = useLang();
  const { act } = useCare();
  const today = dhakaDate(useNow());
  const old = useHiring().jobs.find((j) => j.id === id);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const lines = (k: string) => get(k).split('\n').map((x) => x.trim()).filter(Boolean);
    const state = (get('state') || 'Active') as JobPost['state'];
    const done = await act({ type: 'job.save', job: { id: old?.id, title: get('title'), department: get('department'), type: get('type') as JobPost['type'], location: get('location'), experience: get('experience'), qualification: get('qualification'), vacancies: Number(get('vacancies')), salary: get('salary'), deadline: get('deadline'), overview: get('overview'), requirements: lines('requirements'), responsibilities: lines('responsibilities'), state } });
    if (!done) return;
    toast(state === 'Active' ? t('Doctors can see this job now', 'ডাক্তাররা এখন চাকরিটি দেখতে পাচ্ছেন') : t('Saved', 'রাখা হয়েছে'));
    navigate(old ? `/hospital/jobs/${old.id}` : '/hospital/jobs', { replace: true });
  };
  const departments = [...new Set([...DEPARTMENTS.map((d) => d.name), ...(old ? [old.department] : [])])];
  return (
    <>
      <div className="screen">
        <TopBar title={old ? t('Edit job', 'চাকরি বদলান') : t('Post a job', 'চাকরি দিন')} />
        <form id="job" key={old?.id ?? 'new'} className="screen-pad work-page c-form" onSubmit={submit}>
          <section className="c-card c-form">
            <h2 className="c-h2">{t('The post', 'পদ')}</h2>
            <label className="c-field"><span>{t('Job title', 'পদের নাম')}</span><input className="form-input" name="title" required maxLength={120} defaultValue={old?.title} /></label>
            <div className="two-col">
              <label className="c-field"><span>{t('Department', 'বিভাগ')}</span><select className="form-input" name="department" required defaultValue={old?.department ?? ''}><option value="">{t('Choose', 'বেছে নিন')}</option>{departments.map((d) => <option key={d}>{d}</option>)}</select></label>
              <label className="c-field"><span>{t('Kind', 'ধরন')}</span><select className="form-input" name="type" defaultValue={old?.type}>{TYPES.map((x) => <option key={x} value={x}>{p(JOB_TYPE[x])}</option>)}</select></label>
              <label className="c-field"><span>{t('Posts', 'পদ সংখ্যা')}</span><input className="form-input" name="vacancies" type="number" min={1} max={500} required defaultValue={old?.vacancies ?? 1} /></label>
              <label className="c-field"><span>{t('Last day to apply', 'আবেদনের শেষ দিন')}</span><input className="form-input" name="deadline" type="date" min={old?.deadline && old.deadline < today ? old.deadline : today} defaultValue={old?.deadline} /></label>
              <label className="c-field"><span>{t('Pay', 'বেতন')}</span><input className="form-input" name="salary" maxLength={80} placeholder="৳ 75,000 / month" defaultValue={old?.salary} /></label>
              <label className="c-field"><span>{t('Place', 'জায়গা')}</span><input className="form-input" name="location" required maxLength={80} defaultValue={old?.location ?? 'Dhaka'} /></label>
            </div>
          </section>
          <section className="c-card c-form">
            <h2 className="c-h2">{t('Who you need', 'কাকে দরকার')}</h2>
            <div className="two-col">
              <label className="c-field"><span>{t('Experience', 'অভিজ্ঞতা')}</span><input className="form-input" name="experience" maxLength={60} placeholder="3+ years" defaultValue={old?.experience} /></label>
              <label className="c-field"><span>{t('Degree', 'ডিগ্রি')}</span><input className="form-input" name="qualification" maxLength={120} placeholder="MBBS, FCPS" defaultValue={old?.qualification} /></label>
            </div>
            <label className="c-field"><span>{t('About the job', 'চাকরির কথা')}</span><textarea className="form-input" name="overview" rows={4} maxLength={2000} defaultValue={old?.overview} /></label>
            <label className="c-field"><span>{t('What you ask for, one on each line', 'যা চান, প্রতি লাইনে একটি')}</span><textarea className="form-input" name="requirements" rows={4} defaultValue={old?.requirements.join('\n')} /></label>
            <label className="c-field"><span>{t('The work, one on each line', 'কাজ, প্রতি লাইনে একটি')}</span><textarea className="form-input" name="responsibilities" rows={4} defaultValue={old?.responsibilities.join('\n')} /></label>
          </section>
        </form>
      </div>
      <div className="sticky-actions">
        {old && old.state !== 'Draft' ? null : <button type="submit" form="job" name="state" value="Draft" className="btn-outline-gray">{t('Save as a draft', 'খসড়া রাখুন')}</button>}
        <button type="submit" form="job" name="state" value={old?.state === 'Closed' ? 'Closed' : 'Active'} className="btn-primary">{old && old.state !== 'Draft' ? t('Save', 'রাখুন') : t('Publish', 'প্রকাশ করুন')}</button>
      </div>
    </>
  );
};

export default PostJob;
