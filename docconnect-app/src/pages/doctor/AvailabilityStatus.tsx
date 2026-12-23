import { Briefcase, Check, Eye, Stethoscope } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { SectionHeader, TopBar } from '../../components/doctor/Primitives';
import DelayWidget from '../../components/doctor/DelayWidget';
import Tabs from '../../components/doctor/Tabs';
import { AVAILABILITY, type Availability } from '../../data/doctorData';
import { PRACTICE_STATUS } from '../../data/practiceData';
import { useAppState } from '../../context/AppStateContext';
import { practicePatch } from '../../context/appState';
import { useToast } from '../../hooks/useToast';
import type { PracticeStatus } from '../../types/ecosystem';

const CAREER_NOTES: Record<Availability, string> = {
  open: 'Actively looking. You appear in hospital talent searches.',
  locum: 'Available for short-term, on-call or part-time shifts.',
  employed: 'Not looking. Left out of "open to opportunities" searches.',
  unspecified: 'No career signal is shared with hospitals.',
};

const CAREER = (Object.keys(AVAILABILITY) as Availability[]).map((id) => ({ id, ...AVAILABILITY[id], note: CAREER_NOTES[id] }));
const PRACTICE = (Object.keys(PRACTICE_STATUS) as PracticeStatus[]).map((id) => ({ id, ...PRACTICE_STATUS[id] }));

const MODES = [
  { id: 'career', label: 'Career', Icon: Briefcase },
  { id: 'practice', label: 'Patient practice', Icon: Stethoscope },
] as const;

const Options = <T extends string>({ options, value, onPick }: {
  options: { id: T; label: string; note: string; tone: string }[];
  value: T;
  onPick: (id: T) => void;
}) =>
  options.map((o) => (
    <button
      key={o.id}
      type="button"
      className={`option-card${value === o.id ? ' is-selected' : ''}`}
      onClick={() => onPick(o.id)}
      aria-pressed={value === o.id}
    >
      <span className="status-dot" style={{ background: `var(--tone-${o.tone}-fg)`, width: 11, height: 11, border: 0 }} aria-hidden="true" />
      <span className="option-body">
        <span className="option-name">{o.label}</span>
        <span className="option-note">{o.note}</span>
      </span>
      <span className="option-mark">{value === o.id ? <Check size={13} strokeWidth={3} /> : null}</span>
    </button>
  ));

/** Two independent statuses with two audiences. Changes apply immediately. */
const AvailabilityStatus = () => {
  const { state, update } = useAppState();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') === 'practice' ? 'practice' : 'career';

  return (
    <div className="screen">
      <TopBar title="Availability" />

      <div className="screen-pad" style={{ paddingTop: 14 }}>
        <Tabs options={MODES} value={mode} onChange={(id) => setParams({ mode: id }, { replace: true })} label="Status type" />

        {mode === 'career' ? (
          <>
            <p className="audience-note"><Eye size={15} aria-hidden="true" /> Only verified hospitals can see this. Patients and other doctors never do.</p>
            <Options
              options={CAREER}
              value={state.career}
              onPick={(career) => { update({ career }); toast(`Career status: ${AVAILABILITY[career].label}`); }}
            />

            <SectionHeader title="Privacy" />
            <button
              type="button"
              className="settings-row"
              role="switch"
              aria-checked={state.visibleToHospitals}
              onClick={() => update((s) => ({ visibleToHospitals: !s.visibleToHospitals }))}
            >
              <Eye size={18} aria-hidden="true" />
              <span>Visible to verified hospitals</span>
              <span className={`toggle${state.visibleToHospitals ? ' is-on' : ''}`} aria-hidden="true" />
            </button>
            <p className="field-hint">Turn this off to leave hospital search completely.</p>
          </>
        ) : (
          <>
            <p className="audience-note"><Eye size={15} aria-hidden="true" /> Public. Patients see this in the Patient App.</p>
            <Options
              options={PRACTICE}
              value={state.practice}
              onPick={(practice) => { update(practicePatch(practice)); toast(`Practice status: ${PRACTICE_STATUS[practice].label}`); }}
            />
            <SectionHeader title="Today's queue" />
            <DelayWidget />
          </>
        )}
      </div>
    </div>
  );
};

export default AvailabilityStatus;
