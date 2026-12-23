import { FileBadge } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Meter, SectionHeader } from '../Primitives';
import { EducationRow, ExperienceRow } from '../Timeline';
import EditableSection, { EditButton } from './EditableSection';
import { useAppState } from '../../../context/AppStateContext';
import { useCme, useMe } from '../../../context/selectors';
import type { EditableProfile } from '../../../context/appState';

/** Experience, education and certificates. */
const CareerSections = () => {
  const navigate = useNavigate();
  const me = useMe();
  const cme = useCme();
  const { update } = useAppState();
  const save = (patch: Partial<EditableProfile>) => update((s) => ({ profile: { ...s.profile, ...patch } }));

  return (
    <>
      <section data-section="experience">
        <EditableSection
          title="Work Experience"
          noun="experience"
          className="timeline"
          addTo="start"
          items={me.experience}
          fields={[
            { key: 'role', label: 'Role', required: true, placeholder: 'e.g. Consultant Physician' },
            { key: 'org', label: 'Hospital or clinic', required: true },
            { key: 'start', label: 'Started', type: 'month', required: true },
            { key: 'end', label: 'Ended', type: 'month', hint: 'Leave empty if you still work here.' },
            { key: 'note', label: 'What you did', type: 'textarea' },
          ]}
          onChange={(experience) => save({ experience })}
          render={(e, edit) => <ExperienceRow item={e} action={<EditButton label={`${e.role} at ${e.org}`} onClick={edit} />} />}
        />
      </section>

      <section data-section="education">
        <EditableSection
          title="Education"
          noun="education"
          className="timeline"
          addTo="start"
          items={me.education}
          fields={[
            { key: 'degree', label: 'Degree', required: true, placeholder: 'e.g. FCPS (Medicine)' },
            { key: 'org', label: 'Institution', required: true },
            { key: 'period', label: 'Years', placeholder: 'e.g. 2017 – 2019' },
          ]}
          onChange={(education) => save({ education })}
          render={(e, edit) => <EducationRow item={e} action={<EditButton label={e.degree} onClick={edit} />} />}
        />
      </section>

      <section data-section="certificates">
        <EditableSection
          title="Certificates"
          noun="certificate"
          className="card-list"
          addTo="start"
          items={me.certificates}
          fields={[
            { key: 'name', label: 'Certificate', required: true },
            { key: 'org', label: 'Issued by', required: true },
            { key: 'year', label: 'Year', placeholder: 'e.g. 2023' },
          ]}
          onChange={(certificates) => save({ certificates })}
          render={(c, edit) => (
            <div className="cert-row">
              <span className="cert-thumb"><FileBadge size={19} aria-hidden="true" /></span>
              <span className="cert-body">
                <span className="cert-name">{c.name}</span>
                <span className="cert-org">{c.org} &middot; {c.year}</span>
              </span>
              <EditButton label={c.name} onClick={edit} />
            </div>
          )}
        />

        <SectionHeader title="CME Progress" action="Open tracker" onAction={() => navigate('/app/cme')} />
        <div className="card cme-mini">
          <p><span>This year</span><strong>{cme.earned} / {cme.target} credits</strong></p>
          <Meter value={cme.percent} label="CME credits earned this year" />
        </div>
      </section>
    </>
  );
};

export default CareerSections;
