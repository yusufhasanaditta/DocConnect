import { useState } from 'react';
import { FileText } from 'lucide-react';
import { EmptyState, FilterChips, TopBar } from '../../components/doctor/Primitives';
import { ApplicationCard } from '../../components/doctor/Cards';
import { APPLICATIONS, type ApplicationStage } from '../../data/doctorData';

const STAGES: readonly ApplicationStage[] = ['Applied', 'Shortlisted', 'Interview', 'Hired', 'Rejected'];

const MyApplications = () => {
  const [stage, setStage] = useState<ApplicationStage | null>(null);
  const results = APPLICATIONS.filter((a) => stage === null || a.stage === stage);

  return (
    <div className="screen screen--wide">
      <TopBar title="My Applications" subtitle={`${APPLICATIONS.length} total`} />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <div style={{ marginBottom: 16 }}>
          <FilterChips options={STAGES} active={stage} onChange={setStage} allLabel={`All (${APPLICATIONS.length})`} />
        </div>

        {results.length ? (
          <div className="card-list">
            {results.map((a) => (
              <ApplicationCard key={a.id} application={a} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<FileText size={26} />} title="Nothing here yet" note="No applications at this stage." />
        )}
      </div>
    </div>
  );
};

export default MyApplications;
