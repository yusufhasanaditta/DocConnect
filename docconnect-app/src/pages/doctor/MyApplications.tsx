import { useState } from 'react';
import { FileText } from 'lucide-react';
import { EmptyState, TopBar } from '../../components/doctor/Primitives';
import { ApplicationCard } from '../../components/doctor/Cards';
import { PickRow } from '../../components/jobs/JobBits';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { JOB_STAGE } from '../../lib/careStatus';
import type { JobStage } from '../../lib/clinicTypes';

const MyApplications = () => {
  const { t, n } = useLang();
  const { applies } = useCare().view;
  const [stage, setStage] = useState<JobStage | null>(null);
  const stages = (Object.keys(JOB_STAGE) as JobStage[]).filter((s) => applies.some((a) => a.stage === s));
  const shown = applies.filter((a) => !stage || a.stage === stage).sort((a, b) => b.at - a.at);
  return (
    <div className="screen screen--wide">
      <TopBar title={t('My applications', 'আমার আবেদন')} subtitle={t(`${applies.length} in all`, `মোট ${n(applies.length)}টি`)} />
      <div className="screen-pad screen-top">
        {stages.length > 1 ? <div className="job-filters"><PickRow name={t('Stage', 'ধাপ')} all={t('All', 'সব')} value={stage} onChange={setStage} options={stages.map((s) => [s, JOB_STAGE[s].label, applies.filter((a) => a.stage === s).length])} /></div> : null}
        {shown.length ? <div className="card-list">{shown.map((a) => <ApplicationCard key={a.id} apply={a} />)}</div>
          : <EmptyState icon={<FileText size={26} />} title={t('Nothing here yet', 'এখনো কিছু নেই')} note={t('Jobs you apply for show up here with their status.', 'যেসব চাকরিতে আবেদন করবেন, অবস্থাসহ এখানে দেখা যাবে।')} />}
      </div>
    </div>
  );
};

export default MyApplications;
