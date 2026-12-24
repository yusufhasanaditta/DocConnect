import { useState } from 'react';
import { FileText, Undo2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Avatar, EmptyState, TopBar } from '../../components/doctor/Primitives';
import FileView from '../../components/health/FileView';
import { InterviewCard, JobTalk, StageLog, StageTag } from '../../components/jobs/JobBits';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useStamp } from '../../hooks/useStamp';
import { useToast } from '../../hooks/useToast';

const ApplicationDetail = () => {
  const { id } = useParams();
  const { t } = useLang();
  const toast = useToast();
  const stamp = useStamp();
  const { view, act } = useCare();
  const [sure, setSure] = useState(false);
  const x = view.applies.find((a) => a.id === id);
  if (!x) return <div className="screen"><TopBar title={t('Application', 'আবেদন')} /><EmptyState icon={<FileText size={26} />} title={t('Application not found', 'আবেদনটি পাওয়া যায়নি')} note={t('Your other applications are under Jobs.', 'আপনার অন্য আবেদন চাকরির পাতায় আছে।')} /></div>;
  const withdraw = async () => { if (await act({ type: 'job.withdraw', id: x.id })) toast(t('Application withdrawn', 'আবেদন তুলে নেওয়া হয়েছে')); };
  return (
    <div className="screen">
      <TopBar title={t('My application', 'আমার আবেদন')} />
      <div className="detail-hero">
        <Avatar name={x.place} size={50} hospital />
        <div className="grow"><h2 className="detail-title"><Link to={`/app/jobs/${x.jobId}`}>{x.jobTitle}</Link></h2><p className="detail-sub">{x.place}</p><p className="detail-meta">{t('Sent', 'পাঠানো')} {stamp(x.at)}</p></div>
        <StageTag stage={x.stage} />
      </div>
      <div className="screen-pad work-page">
        {x.interview && x.stage !== 'Withdrawn' ? <InterviewCard at={x.interview} /> : null}
        <section className="c-card"><h2 className="c-h2">{t('What has happened', 'যা যা হয়েছে')}</h2><StageLog apply={x} /></section>
        <JobTalk apply={x} side="doctor" />
        <section className="c-card c-form">
          <h2 className="c-h2">{t('What you sent', 'যা পাঠিয়েছেন')}</h2>
          {x.note ? <p>{x.note}</p> : null}
          {x.files.map((f) => <FileView key={f.id} id={f.id} label={f.name} />)}
          {x.note || x.files.length ? null : <p className="c-sub">{t('No CV or note was added.', 'কোনো সিভি বা লেখা যোগ করা হয়নি।')}</p>}
        </section>
        {x.stage === 'Hired' || x.stage === 'Withdrawn' ? null : sure
          ? <div className="two-col"><button type="button" className="c-btn c-btn--quiet" onClick={() => setSure(false)}>{t('Keep it', 'থাক')}</button><button type="button" className="c-btn c-btn--danger" onClick={withdraw}>{t('Withdraw', 'তুলে নিন')}</button></div>
          : <button type="button" className="c-btn c-btn--quiet c-btn--block" onClick={() => setSure(true)}><Undo2 size={17} aria-hidden="true" /> {t('Withdraw this application', 'আবেদন তুলে নিন')}</button>}
      </div>
    </div>
  );
};

export default ApplicationDetail;
