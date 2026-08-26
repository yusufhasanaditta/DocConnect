import { useState } from 'react';
import { Briefcase, MoreVertical, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, FilterChips, SearchField, TopBar } from '../../components/doctor/Primitives';
import { DeadlineChip, DepartmentMark, FillBar } from '../../components/hospital/HospitalBits';
import { HOSPITAL_JOBS, type JobState } from '../../data/hospitalData';

const STATES: readonly JobState[] = ['Active', 'Draft', 'Closed'];

const STATE_TONE: Record<JobState, string> = { Active: 'success', Draft: 'muted', Closed: 'danger' };

const Jobs = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [state, setState] = useState<JobState | null>(null);

  const results = HOSPITAL_JOBS.filter((j) => {
    const match = `${j.title} ${j.department}`.toLowerCase().includes(query.toLowerCase());
    return match && (state === null || j.state === state);
  });

  return (
    <>
      <div className="screen">
        <TopBar title="My Jobs" subtitle={`${HOSPITAL_JOBS.length} posted`} />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <SearchField placeholder="Search your job posts..." value={query} onChange={setQuery} />

          <div style={{ margin: '12px 0 16px' }}>
            <FilterChips options={STATES} active={state} onChange={setState} allLabel={`All (${HOSPITAL_JOBS.length})`} />
          </div>

          {results.length ? (
            <div className="card-list">
              {results.map((j) => (
                <article key={j.id} className="hjob-card">
                  <button type="button" className="hjob-main" onClick={() => navigate(`/hospital/jobs/${j.id}`)}>
                    <DepartmentMark department={j.department} />
                    <span className="hjob-body">
                      <span className="hjob-title">{j.title}</span>
                      <span className="hjob-meta">{j.department} &middot; {j.type}</span>
                      <span className="hjob-meta">{j.location} &middot; {j.vacancies} {j.vacancies === 1 ? 'vacancy' : 'vacancies'}</span>
                    </span>
                    <span className="hjob-flags">
                      <span className={`tag tone-${STATE_TONE[j.state]}`}>{j.state}</span>
                      <DeadlineChip jobId={j.id} state={j.state} />
                    </span>
                  </button>

                  <div className="hjob-stats">
                    {[
                      { v: j.applications, l: 'Applications' },
                      { v: j.shortlisted, l: 'Shortlisted' },
                      { v: j.interview, l: 'Interview' },
                    ].map((s) => (
                      <button
                        key={s.l}
                        type="button"
                        className="hjob-stat"
                        onClick={() => navigate(`/hospital/jobs/${j.id}/pipeline`)}
                      >
                        <span className="hjob-stat-value">{s.v}</span>
                        <span className="hjob-stat-label">{s.l}</span>
                      </button>
                    ))}
                  </div>

                  <div className="hjob-fill">
                    <FillBar job={j} />
                  </div>

                  <footer className="hjob-foot">
                    <span className="hjob-posted">
                      {j.state === 'Draft' ? j.posted : `Posted ${j.posted}`}
                    </span>
                    <button type="button" className="icon-btn" aria-label={`Options for ${j.title}`}>
                      <MoreVertical size={17} />
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Briefcase size={26} />} title="No job posts" note="Post a role to start receiving applications." />
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-primary" onClick={() => navigate('/hospital/jobs/new')}>
          <Plus size={18} aria-hidden="true" /> Post New Job
        </button>
      </div>
    </>
  );
};

export default Jobs;
