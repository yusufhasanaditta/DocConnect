/* Dependency-free inline-SVG chart kit for the admin console.
   Every colour comes through CSS variables so charts track the theme. */

const TONES: Record<string, string> = {
  orange: '#e2762f',
  blue: '#5b8def',
  green: '#14a892',
  violet: '#c558a5',
  red: '#e5605f',
  amber: '#a3892b',
  rose: '#c558a5',
  slate: '#7d9196',
};
const toneColor = (t = 'orange') => TONES[t] ?? TONES.orange;

/* ── Sparkline ───────────────────────────────────────────────────────── */
export const Sparkline = ({ data, tone = 'orange', height = 34 }: { data: number[]; tone?: string; height?: number }) => {
  const w = 96;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data.map((v, i) => `${(i * step).toFixed(1)},${(height - ((v - min) / span) * (height - 4) - 2).toFixed(1)}`).join(' ');
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <polyline className="spark-line" pathLength={1} points={pts} fill="none" stroke={toneColor(tone)} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/* ── Area / line chart ───────────────────────────────────────────────── */
export const AreaChart = ({
  data, labels = [], tone = 'orange', height = 150, format = (n: number) => String(Math.round(n)),
}: { data: number[]; labels?: string[]; tone?: string; height?: number; format?: (n: number) => string }) => {
  const w = 320;
  const pad = 6;
  const max = Math.max(...data) * 1.12 || 1;
  const min = Math.min(0, ...data);
  const span = max - min || 1;
  const step = w / (data.length - 1);
  const y = (v: number) => height - pad - ((v - min) / span) * (height - pad * 2);
  const line = data.map((v, i) => `${i ? 'L' : 'M'}${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${w},${height} L0,${height} Z`;
  const uid = `g${Math.round(data[0] ?? 0)}${data.length}`;
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" role="img" aria-label="Trend chart">
        <defs>
          <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={toneColor(tone)} stopOpacity="0.26" />
            <stop offset="100%" stopColor={toneColor(tone)} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={w} y1={height * g} y2={height * g} stroke="var(--border-color)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={area} fill={`url(#${uid})`} />
        <path d={line} fill="none" stroke={toneColor(tone)} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={w} cy={y(data[data.length - 1])} r="3.4" fill={toneColor(tone)} stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {labels.length > 0 && <div className="chart-x">{labels.map((l) => <span key={l}>{l}</span>)}</div>}
      <div className="chart-y-note">peak {format(Math.max(...data))}</div>
    </div>
  );
};

/* ── Vertical bars ───────────────────────────────────────────────────── */
export const BarsV = ({ data, labels = [], tone = 'orange', height = 130 }: { data: number[]; labels?: string[]; tone?: string; height?: number }) => {
  const max = Math.max(...data) || 1;
  return (
    <div className="chart">
      <div className="barsv" style={{ height }}>
        {data.map((v, i) => (
          <span key={i} className="barsv-col" title={String(v)}>
            <span className="barsv-fill" style={{ height: `${(v / max) * 100}%`, background: toneColor(tone) }} />
          </span>
        ))}
      </div>
      {labels.length > 0 && <div className="chart-x">{labels.map((l) => <span key={l}>{l}</span>)}</div>}
    </div>
  );
};

/* ── Horizontal bar list ─────────────────────────────────────────────── */
export const BarsH = ({
  items, tone = 'orange', format = (n: number) => n.toLocaleString(),
}: { items: { name: string; value: number }[]; tone?: string; format?: (n: number) => string }) => {
  const max = Math.max(...items.map((i) => i.value)) || 1;
  return (
    <div className="barsh">
      {items.map((i) => (
        <div key={i.name} className="barsh-row">
          <span className="barsh-name">{i.name}</span>
          <span className="barsh-track"><span className="barsh-fill" style={{ width: `${(i.value / max) * 100}%`, background: toneColor(tone) }} /></span>
          <span className="barsh-val">{format(i.value)}</span>
        </div>
      ))}
    </div>
  );
};

/* ── Donut ───────────────────────────────────────────────────────────── */
export const Donut = ({
  segments, size = 132, thickness = 18, centerLabel, centerValue,
}: { segments: { name: string; value: number; tone: string }[]; size?: number; thickness?: number; centerLabel?: string; centerValue?: string }) => {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const arcs = segments.reduce<{ name: string; tone: string; len: number; offset: number }[]>((acc, s) => {
    const len = (s.value / total) * c;
    const offset = acc.length ? acc[acc.length - 1].offset + acc[acc.length - 1].len : 0;
    acc.push({ name: s.name, tone: s.tone, len, offset });
    return acc;
  }, []);
  return (
    <div className="donut-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Distribution">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-color)" strokeWidth={thickness} />
        {arcs.map((a) => (
          <circle
            key={a.name}
            cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={toneColor(a.tone)} strokeWidth={thickness}
            strokeDasharray={`${a.len} ${c - a.len}`} strokeDashoffset={-a.offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ))}
        {centerValue && <text x="50%" y="47%" textAnchor="middle" className="donut-center-value">{centerValue}</text>}
        {centerLabel && <text x="50%" y="60%" textAnchor="middle" className="donut-center-label">{centerLabel}</text>}
      </svg>
      <ul className="donut-legend">
        {segments.map((s) => (
          <li key={s.name}>
            <span className="donut-dot" style={{ background: toneColor(s.tone) }} />
            {s.name}<b>{Math.round((s.value / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ── Funnel ──────────────────────────────────────────────────────────── */
export const Funnel = ({ steps, format = (n: number) => n.toLocaleString() }: { steps: { label: string; value: number }[]; format?: (n: number) => string }) => {
  // A share of the first step means nothing when that is empty or a later step
  // is bigger: then only the counts are shown.
  const hasShares = (steps[0]?.value ?? 0) > 0 && steps.every((s, i) => i === 0 || s.value <= steps[i - 1].value);
  const top = Math.max(1, ...steps.map((s) => s.value));
  return (
    <div className="funnel">
      {steps.map((s, i) => {
        const pct = (s.value / top) * 100;
        const drop = i === 0 ? 0 : Math.max(0, Math.round((1 - s.value / (steps[i - 1].value || s.value || 1)) * 100));
        return (
          <div key={s.label} className="funnel-row">
            <div className="funnel-head">
              <span>{s.label}</span>
              <span>{format(s.value)}{hasShares && ` · ${format(Math.round(pct))}%`}{hasShares && i > 0 && <em className="funnel-drop"> −{format(drop)}%</em>}</span>
            </div>
            <span className="funnel-track"><span className="funnel-fill" style={{ width: `${Math.min(100, pct)}%` }} /></span>
          </div>
        );
      })}
    </div>
  );
};

/* ── Retention heatmap ───────────────────────────────────────────────── */
export const HeatGrid = ({ rows }: { rows: { cohort: string; size: number; weeks: number[] }[] }) => {
  const cols = rows[0]?.weeks.length ?? 0;
  const bg = (v: number) => (v === 0 ? 'transparent' : `color-mix(in srgb, var(--primary-color) ${Math.max(8, v)}%, transparent)`);
  return (
    <div className="heat">
      <div className="heat-grid" style={{ gridTemplateColumns: `72px 46px repeat(${cols}, 1fr)` }}>
        <span className="heat-h">Cohort</span>
        <span className="heat-h">Users</span>
        {Array.from({ length: cols }, (_, i) => <span key={i} className="heat-h">W{i}</span>)}
        {rows.map((row) => (
          <div key={row.cohort} style={{ display: 'contents' }}>
            <span className="heat-c heat-label">{row.cohort}</span>
            <span className="heat-c heat-label">{row.size}</span>
            {row.weeks.map((v, i) => (
              <span key={i} className="heat-c" style={{ background: bg(v), color: v > 55 ? '#fff' : 'var(--text-secondary)' }}>
                {v === 0 ? '' : `${v}%`}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Radial gauge ────────────────────────────────────────────────────── */
export const Gauge = ({ value, max = 100, tone = 'orange', label }: { value: number; max?: number; tone?: string; label?: string }) => {
  const r = 34;
  const c = Math.PI * r;
  const frac = Math.min(1, value / max);
  return (
    <div className="gauge">
      <svg width="90" height="56" viewBox="0 0 90 56" aria-hidden="true">
        <path d="M8 50 A37 37 0 0 1 82 50" fill="none" stroke="var(--border-color)" strokeWidth="8" strokeLinecap="round" />
        <path d="M8 50 A37 37 0 0 1 82 50" fill="none" stroke={toneColor(tone)} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${frac * c} ${c}`} />
      </svg>
      <span className="gauge-value">{value}{max === 100 ? '%' : ''}</span>
      {label && <span className="gauge-label">{label}</span>}
    </div>
  );
};
