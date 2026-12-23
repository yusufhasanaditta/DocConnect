import { useState } from 'react';
import { Plus, Stethoscope, Trash2 } from 'lucide-react';
import { EmptyState, SearchField, SectionHeader, Tag, TopBar } from '../../components/doctor/Primitives';
import Sheet from '../../components/doctor/Sheet';
import { DEPARTMENTS } from '../../data/hospitalData';

const Departments = () => {
  const [query, setQuery] = useState('');
  const [list, setList] = useState(DEPARTMENTS);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState('');

  const results = list.filter((d) => d.name.toLowerCase().includes(query.toLowerCase()));

  const add = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setList([...list, { id: `d${list.length + 1}`, name: trimmed, doctors: 0, open: 0 }]);
    setName('');
    setAddOpen(false);
  };

  return (
    <>
      <div className="screen screen--wide">
        <TopBar title="Departments" subtitle={`${list.length} departments`} />

        <div className="screen-pad" style={{ paddingTop: 14 }}>
          <SearchField placeholder="Search departments..." value={query} onChange={setQuery} />

          <SectionHeader title="All departments" />
          {results.length ? (
            <div className="card-list">
              {results.map((d) => (
                <article key={d.id} className="dept-row">
                  <span className="dept-icon">
                    <Stethoscope size={18} aria-hidden="true" />
                  </span>
                  <div className="dept-row-body">
                    <p className="dept-row-name">{d.name}</p>
                    <p className="dept-row-meta">{d.doctors} doctors</p>
                  </div>
                  {d.open > 0 ? <Tag tone="accent">{d.open} hiring</Tag> : null}
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setList(list.filter((x) => x.id !== d.id))}
                    aria-label={`Remove ${d.name}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={<Stethoscope size={26} />} title="No departments found" note="Try a different search term." />
          )}
        </div>
      </div>

      <div className="sticky-actions">
        <button type="button" className="btn-primary" onClick={() => setAddOpen(true)}>
          <Plus size={18} aria-hidden="true" /> Add Department
        </button>
      </div>

      {addOpen && (
        <Sheet
          title="Add department"
          onClose={() => setAddOpen(false)}
          footer={
            <button type="button" className="btn-primary" disabled={!name.trim()} onClick={add}>
              Add Department
            </button>
          }
        >
          <div className="form-group">
            <label className="form-label" htmlFor="dp-name">Department name</label>
            <input
              id="dp-name"
              className="form-input"
              placeholder="e.g. Nephrology"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <p className="field-hint">
            Departments appear on your public profile and in the job posting form.
          </p>
        </Sheet>
      )}
    </>
  );
};

export default Departments;
