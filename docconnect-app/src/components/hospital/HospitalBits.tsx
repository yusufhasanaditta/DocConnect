import {
  Activity, Baby, Bone, Brain, HeartPulse, Scan, Siren, Stethoscope, Syringe, Users,
} from 'lucide-react';
import { Avatar, StatusPill, Verified } from '../doctor/Primitives';
import type { Availability } from '../../data/doctorData';
import { departmentAccent } from '../../data/hospitalData';

/** Four numbers side by side on the dashboard. */
export const StatGrid = ({
  items,
  onPick,
}: {
  items: { value: string; label: string; tint?: string; to?: string }[];
  onPick?: (to: string) => void;
}) => (
  <div className="stat-rail stat-rail--four">
    {items.map((s) =>
      s.to && onPick ? (
        <button key={s.label} type="button" className={`stat-tile tint-${s.tint ?? 'orange'}`} onClick={() => onPick(s.to!)}>
          <span className="stat-tile-value">{s.value}</span>
          <span className="stat-tile-label">{s.label}</span>
        </button>
      ) : (
        <div key={s.label} className={`stat-tile tint-${s.tint ?? 'orange'}`}>
          <span className="stat-tile-value">{s.value}</span>
          <span className="stat-tile-label">{s.label}</span>
        </div>
      )
    )}
  </div>
);

/** Department glyphs, so a job list reads by specialty rather than repeating
 *  the same hospital photo on every row. */
const GLYPH = {
  heart: HeartPulse,
  stethoscope: Stethoscope,
  baby: Baby,
  bone: Bone,
  brain: Brain,
  siren: Siren,
  syringe: Syringe,
  scan: Scan,
};

export const DepartmentMark = ({ department, size = 46 }: { department: string; size?: number }) => {
  const { tint, glyph } = departmentAccent(department);
  const Icon = GLYPH[glyph as keyof typeof GLYPH] ?? Activity;
  return (
    <span className={`dept-mark dm-${tint}`} style={{ width: size, height: size }} aria-hidden="true">
      <Icon size={size * 0.44} strokeWidth={2} />
    </span>
  );
};

/** Spotlight doctor card: wide enough for the full name and specialty, with
 *  the availability signal a recruiter is actually scanning for. The whole
 *  card opens the profile — messaging happens from there. */
export const SpotlightDoctor = ({
  doctor,
  onOpen,
}: {
  doctor: { id: string; name: string; avatar: string; specialty: string; years: number; location: string; availability: Availability };
  onOpen: () => void;
}) => (
  <article className="spot-doc">
    <button type="button" className="spot-doc-main" onClick={onOpen}>
      <Avatar src={doctor.avatar} name={doctor.name} size={56} />
      <span className="spot-doc-name">
        {doctor.name}
        <Verified size={13} />
      </span>
      <span className="spot-doc-role">{doctor.specialty}</span>
      <span className="spot-doc-meta">
        {/* City only: the full "Dhaka, Bangladesh" wraps the card to two lines. */}
        <Users size={11} aria-hidden="true" /> {doctor.years} yrs &middot; {doctor.location.split(',')[0]}
      </span>
      <StatusPill status={doctor.availability} />
    </button>
  </article>
);
