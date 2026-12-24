import { useState } from 'react';
import { Clock, SearchX, TrendingUp, X } from 'lucide-react';
import { EmptyState, SearchField, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import { DoctorCard, JobCard } from '../../components/doctor/Cards';
import { useOpenJobs } from '../../hooks/useJobs';
import { DOCTORS } from '../../data/doctorData';

const RECENT = ['Cardiologist Dhaka', 'Locum shift', 'FCPS Medicine'];
const TRENDING = ['Consultant Cardiologist', 'Open to Locum', 'ACLS course', 'Nodi General Hospital'];

const Search = () => {
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState(RECENT);

  const q = query.trim().toLowerCase();
  const doctors = q ? DOCTORS.filter((d) => `${d.name} ${d.specialty} ${d.location}`.toLowerCase().includes(q)) : [];
  const open = useOpenJobs();
  const jobs = q ? open.filter((j) => `${j.title} ${j.place} ${j.department}`.toLowerCase().includes(q)) : [];
  const nothing = q.length > 0 && doctors.length === 0 && jobs.length === 0;

  return (
    <div className="screen screen--wide">
      <TopBar title="Search" />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Doctors, jobs, hospitals, skills..." value={query} onChange={setQuery} />

        {!q && (
          <>
            <SectionHeader title="Recent" action={history.length ? 'Clear' : undefined} onAction={() => setHistory([])} />
            {history.length ? (
              history.map((h) => (
                <div key={h} className="recent-row">
                  <Clock size={16} aria-hidden="true" />
                  <button type="button" className="recent-text" onClick={() => setQuery(h)}>{h}</button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${h}`}
                    onClick={() => setHistory(history.filter((x) => x !== h))}
                  >
                    <X size={15} />
                  </button>
                </div>
              ))
            ) : (
              <p className="inline-empty">No recent searches.</p>
            )}

            <SectionHeader title="Trending" />
            <div className="chip-row">
              {TRENDING.map((t) => (
                <button key={t} type="button" className="chip" onClick={() => setQuery(t)}>
                  <TrendingUp size={13} aria-hidden="true" /> {t}
                </button>
              ))}
            </div>
          </>
        )}

        {doctors.length > 0 && (
          <>
            <SectionHeader title={`Doctors (${doctors.length})`} />
            <div className="card-list">
              {doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}
            </div>
          </>
        )}

        {jobs.length > 0 && (
          <>
            <SectionHeader title={`Jobs (${jobs.length})`} />
            <div className="card-list">
              {jobs.map((j) => <JobCard key={j.id} job={j} />)}
            </div>
          </>
        )}

        {nothing && (
          <EmptyState icon={<SearchX size={26} />} title={`No results for "${query}"`} note="Check the spelling or try a broader term." />
        )}
      </div>
    </div>
  );
};

export default Search;
