import { EyeOff, Lock } from 'lucide-react';
import { EmptyState, SectionHeader, TopBar } from '../Primitives';
import Tabs from '../Tabs';
import PublicProfileView from '../../shared/PublicProfileView';
import { useAppState } from '../../../context/AppStateContext';
import { useFeed } from '../../../context/selectors';
import { useProfileSource } from '../../../hooks/useProfileSource';
import { ME } from '../../../data/doctorData';
import { CAREER_LABEL } from '../../../data/practiceData';
import { toEducationCard, toHospitalProfile, toPublicProfile, toQueueBroadcast } from '../../../services/ecosystemAdapter';
import type { CareerTimelineEntry, ContractResult, HospitalDoctorProfile } from '../../../types/ecosystem';

const VIEWERS = [
  { id: 'patient', label: 'Patients' },
  { id: 'hospital', label: 'Verified hospitals' },
] as const;
export type PreviewViewer = (typeof VIEWERS)[number]['id'];

const HIDDEN = {
  patient: ['Career status', 'Work history and education', 'Locum preferences', 'Case discussions', 'Schedule and applications'],
  hospital: ['Applications to other hospitals', 'Saved jobs', 'Your personal schedule'],
};

const Entries = ({ items }: { items: CareerTimelineEntry[] }) => (
  <ul className="preview-entries">
    {items.map((e) => (
      <li key={e.title + e.organisation}><strong>{e.title}</strong>{e.organisation}<span>{e.period}</span></li>
    ))}
  </ul>
);

const Career = ({ result }: { result: ContractResult<HospitalDoctorProfile> }) => {
  if (!result.ok) return <EmptyState icon={<Lock size={26} />} title="Career details hidden" note={result.message} />;
  const { careerAvailability, experience, education, locumPreferences: locum } = result.data;
  return (
    <>
      <SectionHeader title="Career status" />
      <p className="prose">{CAREER_LABEL[careerAvailability]}</p>
      <SectionHeader title="Locum preferences" />
      <p className="prose">
        {locum.isOpenToLocum
          ? `Open to locum shifts in ${locum.cities.join(', ')} with ${locum.minimumNoticeHours} hours' notice.`
          : 'Not looking for locum shifts now.'}
      </p>
      <SectionHeader title="Experience" />
      <Entries items={experience} />
      <SectionHeader title="Education" />
      <Entries items={education} />
    </>
  );
};

/** The doctor's own profile through someone else's eyes. Built from the same
 *  contracts the Patient App and hospitals receive, not from the edit form. */
const ProfilePreview = ({ viewer, onChange, onClose }: {
  viewer: PreviewViewer; onChange: (v: PreviewViewer) => void; onClose: () => void;
}) => {
  const { state } = useAppState();
  const source = useProfileSource(ME.id);
  const articles = useFeed('hospital')
    .filter((p) => p.authorId === ME.id)
    .map(toEducationCard)
    .flatMap((r) => (r.ok ? [r.data] : []));
  if (!source) return null;

  return (
    <div className="screen">
      <TopBar title="Profile preview" subtitle="This is what others see" onBack={onClose} />
      <div className="screen-pad screen-top">
        <Tabs label="Preview as" options={VIEWERS} value={viewer} onChange={onChange} />
        <PublicProfileView
          profile={toPublicProfile(source)}
          queue={toQueueBroadcast(source.doctorId, state.queue)}
          articles={viewer === 'patient' ? articles : []}
        />
        {viewer === 'hospital' && <Career result={toHospitalProfile(source, { isVerified: true })} />}

        <div className="preview-hidden">
          <h2><EyeOff size={16} aria-hidden="true" /> Never shown to {viewer === 'patient' ? 'patients' : 'hospitals'}</h2>
          <ul>{HIDDEN[viewer].map((h) => <li key={h}>{h}</li>)}</ul>
        </div>
      </div>
    </div>
  );
};

export default ProfilePreview;
