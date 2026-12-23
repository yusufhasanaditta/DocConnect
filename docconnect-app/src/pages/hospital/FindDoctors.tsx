import { useState } from 'react';
import { ChevronRight, SlidersHorizontal, Stethoscope, UserSearch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, SearchField, SectionHeader, TopBar } from '../../components/doctor/Primitives';
import DoctorFilterSheet from '../../components/hospital/DoctorFilterSheet';
import RecruitCard from '../../components/hospital/RecruitCard';
import { NO_FILTERS, applyDoctorFilters, describeFilters } from '../../components/hospital/doctorFilters';
import { useDiscoverableDoctors } from '../../context/selectors';

const FindDoctors = () => {
  const navigate = useNavigate();
  const doctors = useDiscoverableDoctors();
  const [query, setQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({ ...NO_FILTERS, availability: 'open' });

  const q = query.trim().toLowerCase();
  const results = applyDoctorFilters(doctors, filters)
    .filter((d) => `${d.name} ${d.specialty} ${d.location}`.toLowerCase().includes(q));
  const applied = describeFilters(filters);

  return (
    <div className="screen screen--wide">
      <TopBar
        title="Find Doctors"
        subtitle={`${results.length} matching`}
        right={
          <button
            type="button"
            className={`icon-btn${applied.length ? ' icon-btn--accent' : ''}`}
            onClick={() => setFiltersOpen(true)}
            aria-label={`Filters, ${applied.length} active`}
          >
            <SlidersHorizontal size={20} />
          </button>
        }
      />

      <div className="screen-pad screen-top">
        <SearchField placeholder="Search by name, specialization or city" value={query} onChange={setQuery} />

        {applied.length > 0 && (
          <div className="applied-filters">
            {applied.map((v) => <span key={v} className="info-chip">{v}</span>)}
            <button type="button" className="section-action" onClick={() => setFilters(NO_FILTERS)}>Reset</button>
          </div>
        )}

        <p className="audience-note">Career status is shared with verified hospitals only. Please keep it confidential.</p>

        <button type="button" className="settings-row" onClick={() => navigate('/hospital/directory')}>
          <Stethoscope size={18} aria-hidden="true" />
          <span>Browse doctors by department</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>

        <SectionHeader title="Results" action="Talent Pool" onAction={() => navigate('/hospital/talent-pool')} />
        {results.length ? (
          <div className="card-list">{results.map((d) => <RecruitCard key={d.id} doctor={d} />)}</div>
        ) : (
          <EmptyState icon={<UserSearch size={26} />} title="No doctors match" note="Loosen a filter or try a different specialization." />
        )}
      </div>

      {filtersOpen && <DoctorFilterSheet value={filters} count={results.length} onChange={setFilters} onClose={() => setFiltersOpen(false)} />}
    </div>
  );
};

export default FindDoctors;
