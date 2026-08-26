import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Avatar, Verified } from '../doctor/Primitives';
import { PIPELINE_STAGES, stageTone, type Applicant, type Stage } from '../../data/hospitalData';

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
            <span className="bar-fill" style={{ width: `${(i.value / max) * 100}%` }} />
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
  <div className="pipeline" role="tablist" aria-label="Hiring stage">
    {PIPELINE_STAGES.map((s) => (
      <button
        key={s}
        type="button"
        role="tab"
        aria-selected={active === s}
        className={`pipeline-step${active === s ? ' is-active' : ''}`}
        onClick={() => onPick(s)}
      >
        <span className="pipeline-count">{counts[s] ?? 0}</span>
        <span className="pipeline-label">{s}</span>
      </button>
    ))}
  </div>
);

export const ApplicantRow = ({
  applicant,
  onOpen,
  action,
}: {
  applicant: Applicant;
  onOpen: () => void;
  action?: ReactNode;
}) => (
  <article className="applicant-row">
    <button type="button" className="applicant-main" onClick={onOpen}>
      <Avatar src={applicant.avatar} name={applicant.name} size={44} />
      <span className="applicant-body">
        <span className="applicant-name">
          {applicant.name}
          <Verified size={13} />
        </span>
        <span className="applicant-meta">
          {applicant.specialty} &middot; {applicant.years} yrs
        </span>
        <span className="applicant-date">Applied {applicant.appliedOn}</span>
      </span>
    </button>
    {action ?? <span className={`tag tone-${stageTone[applicant.stage]}`}>{applicant.stage}</span>}
  </article>
);
