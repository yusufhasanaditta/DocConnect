import { useMemo, useState } from 'react';
import { Building2, Stethoscope, UserSearch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar, EmptyState, SearchField, TopBar, Verified } from '../doctor/Primitives';
import { ALL_DEPARTMENTS, DIRECTORY } from '../../data/directoryData';

const AVAIL_LABEL: Record<string, string> = {
  open: 'Open to work',
  locum: 'Open to locum',
  employed: 'Employed',
};

/** Department-wise doctor list, shared by the hospital and doctor apps.
 *  `doctorHref` builds the profile link each app routes to. */
const DoctorDirectory = ({
  doctorHref,
}: {
  doctorHref: (doctorId: string, hospitalId: string) => string;
}) => {
  const navigate = useNavigate();
  const [dept, setDept] = useState<string>('All');
  const [scope, setScope] = useState<'all' | 'mine'>('all');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const hospitals = useMemo(
    () => DIRECTORY.filter((h) => (scope === 'mine' ? h.own : true)),
    [scope],
  );

  const sections = hospitals
    .map((h) => ({
      hospital: h,
      departments: h.departments
        .filter((d) => dept === 'All' || d.name === dept)
        .map((d) => ({
          name: d.name,
          doctors: d.doctors.filter(
            (doc) => !q || `${doc.name} ${doc.specialty} ${doc.location}`.toLowerCase().includes(q),
          ),
        }))
        .filter((d) => d.doctors.length > 0),
    }))
    .filter((s) => s.departments.length > 0);

  const total = sections.reduce(
    (n, s) => n + s.departments.reduce((m, d) => m + d.doctors.length, 0),
    0,
  );

  return (
    <div className="screen">
      <TopBar title="Doctor Directory" subtitle={`${total} doctors · by department`} />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <SearchField placeholder="Search doctors in the directory..." value={query} onChange={setQuery} />

        <div className="seg-toggle" role="tablist" aria-label="Directory scope" style={{ marginTop: 12 }}>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'all'}
            className={`seg-toggle-btn${scope === 'all' ? ' is-active' : ''}`}
            onClick={() => setScope('all')}
          >
            <Building2 size={15} aria-hidden="true" /> All hospitals
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'mine'}
            className={`seg-toggle-btn${scope === 'mine' ? ' is-active' : ''}`}
            onClick={() => setScope('mine')}
          >
            <Stethoscope size={15} aria-hidden="true" /> My hospital
          </button>
        </div>

        <div className="chip-scroll" role="tablist" aria-label="Department">
          {['All', ...ALL_DEPARTMENTS].map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={dept === name}
              className={`filter-chip${dept === name ? ' is-active' : ''}`}
              onClick={() => setDept(name)}
            >
              {name}
            </button>
          ))}
        </div>

        {sections.length ? (
          sections.map(({ hospital, departments }) => (
            <section key={hospital.id} className="dir-hospital">
              <div className="dir-hospital-head">
                <Avatar src={hospital.logo} name={hospital.name} size={34} hospital />
                <div style={{ minWidth: 0 }}>
                  <p className="dir-hospital-name">
                    {hospital.name}
                    {hospital.own ? <span className="tag tone-accent" style={{ marginLeft: 6 }}>Yours</span> : null}
                  </p>
                  <p className="dir-hospital-loc">{hospital.location}</p>
                </div>
              </div>

              {departments.map((d) => (
                <div key={d.name} className="dir-dept">
                  <p className="dir-dept-name">
                    <Stethoscope size={13} aria-hidden="true" /> {d.name}
                    <span className="dir-dept-count">{d.doctors.length}</span>
                  </p>
                  <div className="card-list">
                    {d.doctors.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        className="dir-doc"
                        onClick={() => navigate(doctorHref(doc.id, hospital.id))}
                      >
                        <Avatar src={doc.avatar} name={doc.name} size={44} />
                        <span className="dir-doc-body">
                          <span className="dir-doc-name">
                            {doc.name}
                            <Verified size={12} />
                          </span>
                          <span className="dir-doc-meta">{doc.specialty} · {doc.years} yrs</span>
                        </span>
                        <span className={`dir-doc-status dir-doc-status--${doc.availability}`}>
                          {AVAIL_LABEL[doc.availability]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ))
        ) : (
          <EmptyState
            icon={<UserSearch size={26} />}
            title="No doctors found"
            note="Try another department, widen the scope, or clear the search."
          />
        )}
      </div>
    </div>
  );
};

export default DoctorDirectory;
