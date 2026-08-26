import { useState } from 'react';
import { Users } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState, SearchField, TopBar } from '../../components/doctor/Primitives';
import { ApplicantRow, PipelineBar } from '../../components/hospital/HospitalBits';
import { HOSPITAL_JOBS, PIPELINE_STAGES, applicantsFor, type Stage } from '../../data/hospitalData';

/** Hiring pipeline for one job: pick a stage, see who is in it. */
const Pipeline = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [stage, setStage] = useState<Stage>('Applied');
  const [query, setQuery] = useState('');

  const job = HOSPITAL_JOBS.find((j) => j.id === id);
  const seeded = applicantsFor(id ?? '');
  // Local overrides so triaging from the list moves people between stages.
  const [moved, setMoved] = useState<Record<string, Stage>>({});
  const all = seeded.map((a) => ({ ...a, stage: moved[a.id] ?? a.stage }));

  const counts = PIPELINE_STAGES.reduce(
    (acc, s) => ({ ...acc, [s]: all.filter((a) => a.stage === s).length }),
    {} as Record<Stage, number>
  );

  const results = all.filter(
    (a) =>
      a.stage === stage &&
      `${a.name} ${a.specialty}`.toLowerCase().includes(query.toLowerCase())
  );

  const rejected = all.filter((a) => a.stage === 'Rejected');

  return (
    <div className="screen">
      <TopBar
        title={job?.title ?? 'Applicants'}
        subtitle={job ? `${all.length} applicants · ${job.department}` : undefined}
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <PipelineBar counts={counts} active={stage} onPick={setStage} />

        <div style={{ margin: '14px 0' }}>
          <SearchField placeholder="Search applicants..." value={query} onChange={setQuery} />
        </div>

        {results.length ? (
          <div className="card-list">
            {results.map((a) => (
              <ApplicantRow
                key={a.id}
                applicant={a}
                showStage={false}
                onOpen={() => navigate(`/hospital/applicants/${a.id}`)}
                onAdvance={
                  stage === 'Hired'
                    ? undefined
                    : () => setMoved({ ...moved, [a.id]: PIPELINE_STAGES[PIPELINE_STAGES.indexOf(stage) + 1] })
                }
                onReject={() => setMoved({ ...moved, [a.id]: 'Rejected' })}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Users size={26} />}
            title={`No one at ${stage}`}
            note="Applicants move here as you advance them through the pipeline."
          />
        )}

        {stage === 'Applied' && rejected.length > 0 && (
          <>
            <p className="settings-label">Not selected ({rejected.length})</p>
            <div className="card-list">
              {rejected.map((a) => (
                <ApplicantRow
                  key={a.id}
                  applicant={a}
                  onOpen={() => navigate(`/hospital/applicants/${a.id}`)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Pipeline;
