import { useState } from 'react';
import { Check, SlidersHorizontal, UserSearch } from 'lucide-react';
import { EmptyState, FilterChips, SearchField, TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { DoctorCard } from '../../components/doctor/Cards';
import { DOCTORS } from '../../data/doctorData';

/** Taken from the data, so a chip never leads to an empty list. */
const SPECIALTIES = [...new Set(DOCTORS.map((d) => d.specialty))].sort();
const CITIES = [...new Set(DOCTORS.map((d) => d.location.split(',')[0]))].sort();
const EXPERIENCE = [{ label: 'Any experience', min: 0 }, { label: '5+ years', min: 5 }, { label: '10+ years', min: 10 }];

const Discover = () => {
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [city, setCity] = useState('');
  const [minYears, setMinYears] = useState(0);
  const activeFilters = Number(Boolean(city)) + Number(minYears > 0);

  const results = DOCTORS.filter((d) => {
    const matchesQuery = `${d.name} ${d.specialty} ${d.location}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery
      && (specialty === null || d.specialty === specialty)
      && (!city || d.location.startsWith(city))
      && d.years >= minYears;
  });

  return (
    <div className="screen screen--wide">
      <TopBar
        title="Discover Doctors"
        right={
          <button
            type="button"
            className={`icon-btn${activeFilters ? ' icon-btn--accent' : ''}`}
            aria-label={activeFilters ? `Filters, ${activeFilters} active` : 'Filters'}
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal size={20} />
          </button>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Search by specialization, skill, name..." value={query} onChange={setQuery} />

        <div style={{ marginTop: 12 }}>
          <FilterChips options={SPECIALTIES} active={specialty} onChange={setSpecialty} allLabel="All Specialities" />
        </div>

        <p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? 'doctor' : 'doctors'}</p>

        {results.length ? (
          <div className="card-list">
            {results.map((d) => (
              <DoctorCard key={d.id} doctor={d} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<UserSearch size={26} />}
            title="No doctors found"
            note="Try a different specialization or clear your filters."
          />
        )}
      </div>

      {filtersOpen && (
        <Sheet
          title="Filters"
          onClose={() => setFiltersOpen(false)}
          footer={
            <div className="btn-row">
              <button type="button" className="btn-outline-gray" onClick={() => { setCity(''); setMinYears(0); }}>Reset</button>
              <button type="button" className="btn-primary" onClick={() => setFiltersOpen(false)}>Show {results.length}</button>
            </div>
          }
        >
          <div className="form-group">
            <label className="form-label" htmlFor="dc-city">City</label>
            <select id="dc-city" className="form-input" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">Anywhere</option>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <p className="form-label">Experience</p>
          {EXPERIENCE.map(({ label, min }) => (
            <button key={min} type="button" className="settings-row" aria-pressed={minYears === min} onClick={() => setMinYears(min)}>
              <span>{label}</span>
              {minYears === min ? <Check size={17} aria-hidden="true" /> : null}
            </button>
          ))}
        </Sheet>
      )}
    </div>
  );
};

export default Discover;
