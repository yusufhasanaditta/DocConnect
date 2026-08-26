import { useState } from 'react';
import { Bookmark, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar, EmptyState, FilterChips, SearchField, StatusPill, TopBar, Verified,
} from '../../components/doctor/Primitives';
import { DOCTORS } from '../../data/doctorData';
import { SAVED_DOCTOR_IDS } from '../../data/hospitalData';

const VIEWS = ['Open to work', 'Recently viewed'] as const;

const TalentPool = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [view, setView] = useState<(typeof VIEWS)[number] | null>(null);
  const [saved, setSaved] = useState<string[]>(SAVED_DOCTOR_IDS);

  const pool = DOCTORS.filter((d) => saved.includes(d.id));
  const results = pool.filter((d) => {
    if (!`${d.name} ${d.specialty}`.toLowerCase().includes(query.toLowerCase())) return false;
    if (view === 'Open to work') return d.availability !== 'employed';
    return true;
  });

  return (
    <div className="screen">
      <TopBar title="Talent Pool" subtitle={`${pool.length} saved doctors`} />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Search your talent pool..." value={query} onChange={setQuery} />

        <div style={{ margin: '12px 0 16px' }}>
          <FilterChips options={VIEWS} active={view} onChange={setView} allLabel={`All (${pool.length})`} />
        </div>

        {results.length ? (
          <div className="card-list">
            {results.map((d) => (
              <article key={d.id} className="doctor-card">
                <button
                  type="button"
                  className="doctor-card-main"
                  onClick={() => navigate(`/hospital/doctors/${d.id}`)}
                >
                  <Avatar src={d.avatar} name={d.name} size={52} />
                  <span className="doctor-card-body">
                    <span className="doctor-card-name">
                      {d.name}
                      <Verified />
                    </span>
                    <span className="doctor-card-meta">{d.specialty} &middot; {d.years} yrs</span>
                    <StatusPill status={d.availability} />
                  </span>
                </button>
                <div className="doctor-card-actions">
                  <button
                    type="button"
                    className="icon-btn icon-btn--accent"
                    onClick={() => setSaved(saved.filter((s) => s !== d.id))}
                    aria-label={`Remove ${d.name} from talent pool`}
                  >
                    <Bookmark size={19} fill="currentColor" />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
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
          <EmptyState
            icon={<Bookmark size={26} />}
            title="Talent pool is empty"
            note="Save a doctor from Find Doctors and they will appear here."
          />
        )}
      </div>
    </div>
  );
};

export default TalentPool;
