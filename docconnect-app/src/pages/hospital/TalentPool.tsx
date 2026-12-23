import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { EmptyState, FilterChips, SearchField, TopBar } from '../../components/doctor/Primitives';
import RecruitCard from '../../components/hospital/RecruitCard';
import { useAppState } from '../../context/AppStateContext';
import { useDiscoverableDoctors } from '../../context/selectors';

const VIEWS = ['Open to work', 'Open to locum'] as const;
const STATUS = { 'Open to work': 'open', 'Open to locum': 'locum' } as const;

const TalentPool = () => {
  const { state } = useAppState();
  const [query, setQuery] = useState('');
  const [view, setView] = useState<(typeof VIEWS)[number] | null>(null);

  const pool = useDiscoverableDoctors().filter((d) => state.savedDoctors.includes(d.id));
  const results = pool.filter((d) =>
    `${d.name} ${d.specialty}`.toLowerCase().includes(query.trim().toLowerCase())
    && (!view || d.availability === STATUS[view]));

  return (
    <div className="screen screen--wide">
      <TopBar title="Talent Pool" subtitle={`${pool.length} saved ${pool.length === 1 ? 'doctor' : 'doctors'}`} />
      <div className="screen-pad screen-top">
        <SearchField placeholder="Search your talent pool" value={query} onChange={setQuery} />
        <FilterChips options={VIEWS} active={view} onChange={setView} allLabel={`All (${pool.length})`} />
        {results.length ? (
          <div className="card-list">{results.map((d) => <RecruitCard key={d.id} doctor={d} />)}</div>
        ) : (
          <EmptyState
            icon={<Bookmark size={26} />}
            title={pool.length ? 'No saved doctors match' : 'Talent pool is empty'}
            note={pool.length ? 'Try another filter or clear the search.' : 'Save a doctor from Find Doctors and they will appear here.'}
          />
        )}
      </div>
    </div>
  );
};

export default TalentPool;
