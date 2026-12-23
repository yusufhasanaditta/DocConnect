import { useState } from 'react';
import { Users } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, SearchField, TopBar } from '../../components/doctor/Primitives';
import HiringBoard from '../../components/hospital/HiringBoard';
import { ApplicantRow, PipelineBar } from '../../components/hospital/HospitalBits';
import { useApplicants, useHospitalJobs } from '../../context/selectors';
import { PIPELINE_STAGES, type Stage } from '../../data/hospitalData';
import { useIsDesktop } from '../../hooks/useMediaQuery';
import { useToast } from '../../hooks/useToast';

/** Hiring pipeline for one job: a board on a desktop, one stage at a time on
 *  a phone. Both change the same saved stages. */
const Pipeline = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isDesktop = useIsDesktop();
  const { applicants, setStage: moveTo } = useApplicants(id);
  const [stage, setStage] = useState<Stage>('Applied');
  const [query, setQuery] = useState('');
  const job = useHospitalJobs().find((j) => j.id === id);

  const found = applicants.filter((a) => `${a.name} ${a.specialty}`.toLowerCase().includes(query.trim().toLowerCase()));
  const counts = Object.fromEntries(
    PIPELINE_STAGES.map((s) => [s, applicants.filter((a) => a.stage === s).length])
  ) as Record<Stage, number>;
  const results = found.filter((a) => a.stage === stage);
  const rejected = found.filter((a) => a.stage === 'Rejected');

  const move = (applicantId: string, to: Stage) => {
    moveTo(applicantId, to);
    if (!isDesktop) toast(to === 'Rejected' ? 'Marked as not selected' : `Moved to ${to}`);
  };

  return (
    <div className="screen screen--wide">
      <TopBar title={job?.title ?? 'Hiring pipeline'} subtitle={`${applicants.length} applicants${job ? `, ${job.department}` : ' across all jobs'}`} />

      <div className="screen-pad screen-top">
        {isDesktop ? null : <PipelineBar counts={counts} active={stage} onPick={setStage} />}
        <div className="board-search">
          <SearchField placeholder="Search applicants" value={query} onChange={setQuery} />
        </div>

        {isDesktop ? <HiringBoard applicants={found} onMove={move} /> : results.length ? (
          <div className="card-list">
            {results.map((a) => (
              <ApplicantRow
                key={a.id}
                applicant={a}
                showStage={false}
                onOpen={() => navigate(`/hospital/applicants/${a.id}`)}
                onAdvance={stage === 'Hired' ? undefined : () => move(a.id, PIPELINE_STAGES[PIPELINE_STAGES.indexOf(stage) + 1])}
                onReject={() => move(a.id, 'Rejected')}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon={<Users size={26} />} title={`No one at ${stage}`} note="Applicants move here as you advance them through the pipeline." />
        )}

        {rejected.length > 0 && (isDesktop || stage === 'Applied') && (
          <>
            <p className="settings-label">Not selected ({rejected.length})</p>
            <div className="card-list">
              {rejected.map((a) => (
                <ApplicantRow key={a.id} applicant={a} onOpen={() => navigate(`/hospital/applicants/${a.id}`)} onRestore={() => move(a.id, 'Applied')} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Pipeline;
