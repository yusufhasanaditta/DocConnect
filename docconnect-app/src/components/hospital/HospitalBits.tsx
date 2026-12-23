import { useState } from 'react';
import {
  Activity, Baby, Bone, Brain, Check, HeartPulse, MapPin, Scan, Siren,
  Stethoscope, Syringe, TrendingDown, TrendingUp, Undo2, Users, X,
} from 'lucide-react';
import { Avatar, StatusPill, Verified } from '../doctor/Primitives';
import type { Availability } from '../../data/doctorData';
import {
  JOB_DEADLINES, PIPELINE_STAGES, departmentAccent, stageTone,
  type Applicant, type HospitalJob, type Stage,
} from '../../data/hospitalData';

/** Four-up KPI grid used on the dashboard and the analytics screen. */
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

export const KpiGrid = ({
  items,
}: {
  items: { value: string; label: string; delta: string; up: boolean }[];
}) => (
  <div className="kpi-grid">
    {items.map((k) => (
      <div key={k.label} className="kpi-cell">
        <p className="kpi-value">{k.value}</p>
        <p className="kpi-label">{k.label}</p>
        <p className={`kpi-delta${k.up ? ' is-up' : ' is-down'}`}>
          {k.up ? <TrendingUp size={12} aria-hidden="true" /> : <TrendingDown size={12} aria-hidden="true" />}
          {k.delta}
        </p>
      </div>
    ))}
  </div>
);

/** Applications trend. Hand-built SVG rather than a chart library — one
 *  series, no axes to configure, and nothing to ship. */
export const TrendChart = ({ series, labels }: { series: number[]; labels: string[] }) => {
  const w = 300;
  const h = 110;
  const max = Math.max(...series) * 1.1;
  const step = w / (series.length - 1);
  const pts = series.map((v, i) => [i * step, h - (v / max) * h] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${w},${h} L0,${h} Z`;

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label="Applications over the month">
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={w} y1={h * g} y2={h * g} stroke="var(--border-color)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={area} fill="url(#trendFill)" />
        <path d={line} fill="none" stroke="var(--primary-color)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill="var(--primary-color)" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="chart-labels">
        {labels.map((l) => <span key={l}>{l}</span>)}
      </div>
    </div>
  );
};

export const BarList = ({ items }: { items: { name: string; value: number }[] }) => {
  const max = Math.max(...items.map((i) => i.value));
  return (
    <div className="bar-list">
      {items.map((i) => (
        <div key={i.name} className="bar-row">
          <span className="bar-name">{i.name}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ transform: `scaleX(${i.value / max})` }} />
          </span>
          <span className="bar-value">{i.value}</span>
        </div>
      ))}
    </div>
  );
};

/** Counts per hiring stage, doubling as the pipeline filter. */
export const PipelineBar = ({
  counts,
  active,
  onPick,
}: {
  counts: Record<Stage, number>;
  active: Stage;
  onPick: (s: Stage) => void;
}) => (
  <div className="pipeline" role="group" aria-label="Hiring stage">
    {PIPELINE_STAGES.map((s) => (
      <button
        key={s}
        type="button"
        aria-pressed={active === s}
        className={`pipeline-step${active === s ? ' is-active' : ''}`}
        onClick={() => onPick(s)}
      >
        <span className="pipeline-count">{counts[s] ?? 0}</span>
        <span className="pipeline-label">{s}</span>
      </button>
    ))}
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

/** How far a posting is through filling its vacancies. */
export const FillBar = ({ job }: { job: HospitalJob }) => {
  const pct = Math.min(100, Math.round((job.hired / job.vacancies) * 100));
  return (
    <div className="fill-row">
      <span className="fill-label">
        {job.hired} of {job.vacancies} filled
      </span>
      <span className="fill-track">
        <span className="fill-bar" style={{ transform: `scaleX(${pct / 100})` }} />
      </span>
      <span className="fill-pct">{pct}%</span>
    </div>
  );
};

export const DeadlineChip = ({ job }: { job: HospitalJob }) => {
  const [now] = useState(() => Date.now());
  const days = job.deadline
    ? Math.ceil((new Date(`${job.deadline}T23:59`).getTime() - now) / 86_400_000)
    : JOB_DEADLINES[job.id] ?? 0;
  if (job.state !== 'Active' || days <= 0) return null;
  return (
    <span className={`deadline-chip${days <= 5 ? ' is-soon' : ''}`}>
      {days} day{days === 1 ? '' : 's'} left
    </span>
  );
};

/** Applicant row with the two actions a recruiter needs from the list itself,
 *  so triaging does not require opening every profile. */
export const ApplicantRow = ({
  applicant,
  onOpen,
  onAdvance,
  onReject,
  onRestore,
  showStage = true,
}: {
  applicant: Applicant;
  onOpen: () => void;
  onAdvance?: () => void;
  onReject?: () => void;
  onRestore?: () => void;
  showStage?: boolean;
}) => (
  <article className="applicant-row">
    <button type="button" className="applicant-main" onClick={onOpen}>
      <Avatar src={applicant.avatar} name={applicant.name} size={46} />
      <span className="applicant-body">
        <span className="applicant-name">
          {applicant.name}
          <Verified size={13} />
        </span>
        <span className="applicant-meta">
          {applicant.specialty} &middot; {applicant.years} yrs
        </span>
        <span className="applicant-date">
          <MapPin size={11} aria-hidden="true" /> {applicant.location} &middot; Applied {applicant.appliedOn}
        </span>
      </span>
      {showStage ? <span className={`tag tone-${stageTone[applicant.stage]}`}>{applicant.stage}</span> : null}
    </button>

    {(onAdvance || onReject || onRestore) && (
      <footer className="applicant-actions">
        {onRestore && (
          <button type="button" className="invite-btn invite-btn--ghost" onClick={onRestore}>
            <Undo2 size={15} aria-hidden="true" /> Move back to Applied
          </button>
        )}
        {onReject && (
          <button type="button" className="invite-btn invite-btn--ghost" onClick={onReject}>
            <X size={15} aria-hidden="true" /> Reject
          </button>
        )}
        {onAdvance && (
          <button type="button" className="invite-btn invite-btn--solid" onClick={onAdvance}>
            <Check size={15} aria-hidden="true" /> Advance
          </button>
        )}
      </footer>
    )}
  </article>
);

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
