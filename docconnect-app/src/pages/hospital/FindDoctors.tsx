import { useState } from 'react';
import { Bookmark, MessageCircle, SlidersHorizontal, Stethoscope, UserSearch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar, EmptyState, SearchField, SectionHeader, StatusPill, TopBar, Verified,
} from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { DOCTORS } from '../../data/doctorData';
import { SAVED_DOCTOR_IDS, SEARCH_FILTERS } from '../../data/hospitalData';

const FindDoctors = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>(SAVED_DOCTOR_IDS);

  const [f, setF] = useState({
    speciality: '',
    experience: '',
    location: '',
    availability: 'Open to Opportunities',
    verifiedOnly: true,
    activeOnly: false,
    sort: SEARCH_FILTERS.sort[0],
  });

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF({ ...f, [k]: v });

  const results = DOCTORS.filter((d) => {
    if (!`${d.name} ${d.specialty} ${d.location}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (f.speciality && !d.specialty.toLowerCase().includes(f.speciality.toLowerCase().slice(0, 5))) return false;
    if (f.location && !d.location.startsWith(f.location.split(',')[0])) return false;
    if (f.availability === 'Open to Opportunities' && d.availability === 'employed') return false;
    if (f.availability === 'Open to Locum / Part-time' && d.availability !== 'locum') return false;
    return true;
  });

  const activeFilters = [f.speciality, f.experience, f.location].filter(Boolean).length + (f.verifiedOnly ? 1 : 0);

  const toggleSave = (id: string) =>
    setSaved(saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id]);

  const reset = () =>
    setF({ speciality: '', experience: '', location: '', availability: 'Any status', verifiedOnly: false, activeOnly: false, sort: SEARCH_FILTERS.sort[0] });

  return (
    <div className="screen">
      <TopBar
        title="Find Doctors"
        subtitle={`${results.length} matching`}
        right={
          <button
            type="button"
            className={`icon-btn${activeFilters ? ' icon-btn--accent' : ''}`}
            onClick={() => setFiltersOpen(true)}
            aria-label={`Filters, ${activeFilters} active`}
          >
            <SlidersHorizontal size={20} />
          </button>
        }
      />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Search by name, specialization, skill..." value={query} onChange={setQuery} />

        {activeFilters > 0 && (
          <div className="applied-filters">
            {[f.speciality, f.experience, f.location].filter(Boolean).map((v) => (
              <span key={v} className="info-chip">{v}</span>
            ))}
            {f.verifiedOnly ? <span className="info-chip">BMDC verified</span> : null}
            <button type="button" className="section-action" onClick={reset}>Reset</button>
          </div>
        )}

        <div className="promo-banner" style={{ margin: '14px 0' }}>
          <span className="benefit-icon" style={{ margin: 0 }}>
            <UserSearch size={22} aria-hidden="true" />
          </span>
          <div style={{ flex: 1 }}>
            <p className="promo-title">Doctors open to opportunities</p>
            <p className="promo-note">Only verified hospitals can see this availability signal.</p>
          </div>
        </div>

        <button type="button" className="settings-row" onClick={() => navigate('/hospital/directory')}>
          <Stethoscope size={18} aria-hidden="true" />
          <span>Browse doctors by department</span>
        </button>

        <SectionHeader title="Results" action="Talent Pool" onAction={() => navigate('/hospital/talent-pool')} />

        {results.length ? (
          <div className="card-list">
            {results.map((d) => (
              <article key={d.id} className="doctor-card">
                <button
                  type="button"
                  className="doctor-card-main"
                  onClick={() => navigate(`/hospital/doctors/${d.id}`)}
                >
                  <Avatar src={d.avatar} name={d.name} size={54} />
                  <span className="doctor-card-body">
                    <span className="doctor-card-name">
                      {d.name}
                      <Verified />
                    </span>
                    <span className="doctor-card-meta">{d.specialty}</span>
                    <span className="doctor-card-meta">{d.years} yrs exp &middot; {d.location}</span>
                    <StatusPill status={d.availability} />
                  </span>
                </button>
                <div className="doctor-card-actions">
                  <button
                    type="button"
                    className={`icon-btn${saved.includes(d.id) ? ' icon-btn--accent' : ''}`}
                    onClick={() => toggleSave(d.id)}
                    aria-pressed={saved.includes(d.id)}
                    aria-label={saved.includes(d.id) ? `Remove ${d.name} from talent pool` : `Save ${d.name} to talent pool`}
                  >
                    <Bookmark size={19} fill={saved.includes(d.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--accent"
                    onClick={() => navigate(`/hospital/chat/${d.id}`)}
                    aria-label={`Message ${d.name}`}
                  >
                    <MessageCircle size={19} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon={<UserSearch size={26} />} title="No doctors match" note="Loosen a filter or try a different specialization." />
        )}
      </div>

      {filtersOpen && (
        <Sheet
          title="Filters"
          onClose={() => setFiltersOpen(false)}
          footer={
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-outline-gray" style={{ flex: 1 }} onClick={reset}>
                Reset
              </button>
              <button type="button" className="btn-primary" style={{ flex: 2 }} onClick={() => setFiltersOpen(false)}>
                Show {results.length} doctors
              </button>
            </div>
          }
        >
          <div className="form-group">
            <label className="form-label" htmlFor="fd-spec">Specialization</label>
            <select id="fd-spec" className="form-input" value={f.speciality} onChange={(e) => set('speciality', e.target.value)}>
              <option value="">Any specialization</option>
              {SEARCH_FILTERS.specialities.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="fd-exp">Experience</label>
            <select id="fd-exp" className="form-input" value={f.experience} onChange={(e) => set('experience', e.target.value)}>
              <option value="">Any experience</option>
              {SEARCH_FILTERS.experience.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="fd-loc">Location</label>
            <select id="fd-loc" className="form-input" value={f.location} onChange={(e) => set('location', e.target.value)}>
              <option value="">Anywhere</option>
              {SEARCH_FILTERS.locations.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="fd-avail">Availability Status</label>
            <select id="fd-avail" className="form-input" value={f.availability} onChange={(e) => set('availability', e.target.value)}>
              {SEARCH_FILTERS.availability.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <button
            type="button"
            className="settings-row"
            onClick={() => set('verifiedOnly', !f.verifiedOnly)}
            aria-pressed={f.verifiedOnly}
          >
            <span>BMDC verified only</span>
            <span className={`toggle${f.verifiedOnly ? ' is-on' : ''}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="settings-row"
            onClick={() => set('activeOnly', !f.activeOnly)}
            aria-pressed={f.activeOnly}
          >
            <span>Active in the last 30 days</span>
            <span className={`toggle${f.activeOnly ? ' is-on' : ''}`} aria-hidden="true" />
          </button>

          <div className="form-group" style={{ marginTop: 12 }}>
            <label className="form-label" htmlFor="fd-sort">Sort by</label>
            <select id="fd-sort" className="form-input" value={f.sort} onChange={(e) => set('sort', e.target.value)}>
              {SEARCH_FILTERS.sort.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </Sheet>
      )}
    </div>
  );
};

export default FindDoctors;
