import { useState } from 'react';
import { Bookmark, Briefcase, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, FilterChips, SearchField, TopBar } from '../../components/doctor/Primitives';
import { JobCard } from '../../components/doctor/Cards';
import { JOBS, type JobType } from '../../data/doctorData';

const TYPES: readonly JobType[] = ['Full-time', 'Part-time', 'Locum'];

const Jobs = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<JobType | null>(null);

  const results = JOBS.filter((j) => {
    const matchesQuery = `${j.title} ${j.hospital} ${j.department}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (type === null || j.type === type);
  });

  return (
    <div className="screen screen--wide">
      <TopBar
        title="Jobs"
        right={
          <>
            <button type="button" className="icon-btn" onClick={() => navigate('/app/applications')} aria-label="My applications">
              <FileText size={20} />
            </button>
            <button type="button" className="icon-btn" onClick={() => navigate('/app/saved')} aria-label="Saved jobs">
              <Bookmark size={20} />
            </button>
          </>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Search jobs by title, specialization..." value={query} onChange={setQuery} />

        <div style={{ margin: '12px 0 16px' }}>
          <FilterChips options={TYPES} active={type} onChange={setType} allLabel="All Jobs" />
        </div>

        {results.length ? (
          <div className="card-list">
            {results.map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<Briefcase size={26} />} title="No jobs match" note="Try another keyword or employment type." />
        )}
      </div>
    </div>
  );
};

export default Jobs;
