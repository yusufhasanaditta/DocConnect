import { useState } from 'react';
import { Check, Undo2, Users, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, SearchField, TopBar } from '../../components/doctor/Primitives';
import HiringBoard from '../../components/hospital/HiringBoard';
import ApplicantCard from '../../components/jobs/ApplicantCard';
import { PickRow } from '../../components/jobs/JobBits';
import { useCare } from '../../context/careContext';
import { useHiring } from '../../hooks/useJobs';
import { useIsDesktop } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import { useToast } from '../../hooks/useToast';
import { JOB_STAGE } from '../../lib/careStatus';
import type { JobApply, JobStage } from '../../lib/clinicTypes';
import { NEXT_STAGE, STAGE_ORDER } from '../../lib/selfRules';

/** Everyone who applied, for one job or all: a board on a desktop, one stage
 *  at a time on a phone. The doctor sees each move. */
const Pipeline = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { t, p, n } = useLang();
  const { act } = useCare();
  const isDesktop = useIsDesktop();
  const { jobs, applies } = useHiring(id);
  const [stage, setStage] = useState<JobStage | null>(null);
  const [query, setQuery] = useState('');
  const job = jobs.find((j) => j.id === id);
  const found = applies.filter((a) => `${a.name} ${a.jobTitle}`.toLowerCase().includes(query.trim().toLowerCase()));
  const rejected = found.filter((a) => a.stage === 'Rejected');
  const shown = found.filter((a) => (stage ? a.stage === stage : a.stage !== 'Rejected'));
  const move = async (x: JobApply, to: JobStage) => {
    if (to === 'Interview') { navigate(`/hospital/interviews/new?applicant=${x.id}`); return; }
    if (await act({ type: 'job.stage', id: x.id, stage: to, note: '' })) toast(`${x.name}: ${p(JOB_STAGE[to].label)}`);
  };
  return (
    <div className="screen screen--wide">
      <TopBar title={job?.title ?? t('Applicants', 'আবেদনকারী')} subtitle={t(`${applies.length} ${applies.length === 1 ? 'applicant' : 'applicants'}`, `${n(applies.length)} জন আবেদনকারী`)} />
      <div className="screen-pad screen-top">
        <div className="board-search"><SearchField placeholder={t('Search by name', 'নাম দিয়ে খুঁজুন')} value={query} onChange={setQuery} /></div>
        {isDesktop ? <HiringBoard applies={found} onMove={move} /> : (
          <>
            <div className="job-filters"><PickRow name={t('Stage', 'ধাপ')} all={t('All', 'সব')} value={stage} onChange={setStage} options={STAGE_ORDER.map((s) => [s, JOB_STAGE[s].label, applies.filter((a) => a.stage === s).length])} /></div>
            {shown.length ? <div className="card-list">{shown.map((a) => {
              const next = NEXT_STAGE[a.stage].find((s) => s !== a.stage && s !== 'Rejected');
              return (
                <ApplicantCard key={a.id} apply={a} stage={!stage}>
                  {next ? <>
                    <button type="button" className="invite-btn invite-btn--ghost" onClick={() => move(a, 'Rejected')}><X size={15} aria-hidden="true" /> {t('Not selected', 'নির্বাচিত নন')}</button>
                    <button type="button" className="invite-btn invite-btn--solid" onClick={() => move(a, next)}><Check size={15} aria-hidden="true" /> {p(JOB_STAGE[next].label)}</button>
                  </> : null}
                </ApplicantCard>
              );
            })}</div> : <EmptyState icon={<Users size={26} />} title={t('Nobody at this stage', 'এই ধাপে কেউ নেই')} note={t('Doctors show up here as they apply.', 'ডাক্তাররা আবেদন করলে এখানে দেখা যাবে।')} />}
          </>
        )}
        {rejected.length && !stage ? (
          <>
            <p className="settings-label">{p(JOB_STAGE.Rejected.label)} ({n(rejected.length)})</p>
            <div className="card-list">{rejected.map((a) => <ApplicantCard key={a.id} apply={a}><button type="button" className="invite-btn invite-btn--ghost" onClick={() => move(a, 'Shortlisted')}><Undo2 size={15} aria-hidden="true" /> {t('Shortlist again', 'আবার বাছাই করুন')}</button></ApplicantCard>)}</div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default Pipeline;
