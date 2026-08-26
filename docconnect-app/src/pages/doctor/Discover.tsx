import { useState } from 'react';
import { SlidersHorizontal, UserSearch } from 'lucide-react';
import { EmptyState, FilterChips, SearchField, TopBar } from '../../components/doctor/Primitives';
import { DoctorCard } from '../../components/doctor/Cards';
import { DOCTORS } from '../../data/doctorData';

const SPECIALTIES = ['Dermatologist', 'Orthopedic Surgeon', 'Gynecologist', 'Anesthesiologist', 'Pediatrician', 'Neurologist'] as const;

const Discover = () => {
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<(typeof SPECIALTIES)[number] | null>(null);

  const results = DOCTORS.filter((d) => {
    const matchesQuery = `${d.name} ${d.specialty} ${d.location}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (specialty === null || d.specialty === specialty);
  });

  return (
    <div className="screen">
      <TopBar
        title="Discover Doctors"
        right={
          <button type="button" className="icon-btn" aria-label="Filters">
            <SlidersHorizontal size={20} />
          </button>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Search by specialization, skill, name..." value={query} onChange={setQuery} />

        <div style={{ marginTop: 12 }}>
          <FilterChips options={SPECIALTIES} active={specialty} onChange={setSpecialty} allLabel="All Specialities" />
        </div>

        <div className="promo-banner" style={{ margin: '16px 0' }}>
          <span className="benefit-icon" style={{ margin: 0 }}>
            <UserSearch size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="promo-title">Doctors open to opportunities</p>
            <p className="promo-note">Visible to verified hospitals only</p>
          </div>
        </div>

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
    </div>
  );
};

export default Discover;
