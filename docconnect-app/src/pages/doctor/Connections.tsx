import { useState } from 'react';
import { Users } from 'lucide-react';
import { EmptyState, FilterChips, SearchField, TopBar } from '../../components/doctor/Primitives';
import { DoctorCard } from '../../components/doctor/Cards';
import { useMe } from '../../context/selectors';
import { DOCTORS } from '../../data/doctorData';

const FILTERS = ['Same city', 'Same experience'] as const;

const Connections = () => {
  const me = useMe();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number] | null>(null);

  const results = DOCTORS.filter((d) => {
    if (!`${d.name} ${d.specialty} ${d.location}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === 'Same city') return d.location.startsWith(me.location.split(',')[0]);
    if (filter === 'Same experience') return Math.abs(d.years - (parseInt(me.yearsExp, 10) || 0)) <= 3;
    return true;
  });

  return (
    <div className="screen screen--wide">
      <TopBar title="Connections" subtitle={`${me.connections} doctors`} />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Search your connections..." value={query} onChange={setQuery} />

        <div style={{ margin: '12px 0 16px' }}>
          <FilterChips options={FILTERS} active={filter} onChange={setFilter} />
        </div>

        {results.length ? (
          <div className="card-list">
            {results.map((d) => (
              <DoctorCard key={d.id} doctor={d} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<Users size={26} />} title="No matches" note="Try a different name or specialty." />
        )}
      </div>
    </div>
  );
};

export default Connections;
