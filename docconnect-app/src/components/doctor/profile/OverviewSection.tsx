import { Pencil } from 'lucide-react';
import { Avatar, SectionHeader } from '../Primitives';
import EditableSection, { EditButton } from './EditableSection';
import { useAppState } from '../../../context/AppStateContext';
import { useMe } from '../../../context/selectors';
import type { EditableProfile } from '../../../context/appState';
import { DOCTORS } from '../../../data/doctorData';

const CELL_ROW = 'highlight-grid';

/** About, specialisations, skills, languages and highlights. */
const OverviewSection = () => {
  const me = useMe();
  const { update } = useAppState();
  const save = (patch: Partial<EditableProfile>) => update((s) => ({ profile: { ...s.profile, ...patch } }));

  return (
    <section data-section="overview">
      <SectionHeader title="About" />
      <p className="prose">{me.about}</p>

      <EditableSection
        title="Specializations"
        noun="specialization"
        className="chip-row"
        items={me.specializations.map((name) => ({ name }))}
        fields={[{ key: 'name', label: 'Specialization', required: true, placeholder: 'e.g. Internal Medicine' }]}
        onChange={(items) => save({ specializations: items.map((x) => x.name) })}
        render={({ name }, edit) => (
          <button type="button" className="info-chip info-chip--edit" onClick={edit} aria-label={`Edit ${name}`}>
            {name} <Pencil size={12} aria-hidden="true" />
          </button>
        )}
      />

      <EditableSection
        title="Skills & Endorsements"
        noun="skill"
        className="card endorse-card"
        items={me.endorsements.map(({ skill }) => ({ skill }))}
        fields={[{
          key: 'skill', label: 'Skill', required: true, placeholder: 'e.g. Diabetes Management',
          hint: 'Endorsements come from other doctors. Renaming a skill starts its count again.',
        }]}
        // Counts belong to the endorsers, so they are looked up, never typed.
        onChange={(items) => save({
          endorsements: items.map(({ skill }) => me.endorsements.find((e) => e.skill === skill) ?? { skill, count: 0 }),
        })}
        render={({ skill }, edit) => {
          const count = me.endorsements.find((e) => e.skill === skill)?.count ?? 0;
          const faces = DOCTORS.slice(0, Math.min(3, count));
          return (
            <div className="endorse-row">
              <span className="endorse-skill">{skill} <span className="endorse-count">{count}</span></span>
              <span className="stack-avatars">
                {faces.map((d) => <Avatar key={d.id} src={d.avatar} name={d.name} size={22} />)}
                {count > 3 ? <span className="stack-more">+{count - 3}</span> : null}
              </span>
              <EditButton label={skill} onClick={edit} />
            </div>
          );
        }}
      />

      <EditableSection
        title="Languages"
        noun="language"
        className={CELL_ROW}
        items={me.languages}
        fields={[
          { key: 'name', label: 'Language', required: true, placeholder: 'e.g. English' },
          { key: 'level', label: 'Level', required: true, placeholder: 'e.g. Fluent' },
        ]}
        onChange={(languages) => save({ languages })}
        render={(l, edit) => (
          <button type="button" className="highlight-cell highlight-cell--edit" onClick={edit} aria-label={`Edit ${l.name}, ${l.level}`}>
            <span className="highlight-value highlight-value--text">{l.name}</span>
            <span className="highlight-label">{l.level}</span>
            <Pencil size={12} aria-hidden="true" />
          </button>
        )}
      />

      <EditableSection
        title="Professional Highlights"
        noun="highlight"
        className={CELL_ROW}
        items={me.highlights}
        fields={[
          { key: 'value', label: 'Figure', required: true, placeholder: 'e.g. 12' },
          { key: 'label', label: 'What it counts', required: true, placeholder: 'e.g. Research papers' },
        ]}
        onChange={(highlights) => save({ highlights })}
        render={(h, edit) => (
          <button type="button" className="highlight-cell highlight-cell--edit" onClick={edit} aria-label={`Edit ${h.value} ${h.label}`}>
            <span className="highlight-value">{h.value}</span>
            <span className="highlight-label">{h.label}</span>
            <Pencil size={12} aria-hidden="true" />
          </button>
        )}
      />
    </section>
  );
};

export default OverviewSection;
