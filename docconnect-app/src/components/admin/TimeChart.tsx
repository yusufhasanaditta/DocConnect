import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useLang } from '../../hooks/usePrefs';

export interface Series { name: string; data: number[]; /** 1 to 5, fixed to what the line is about. */ color: number }
interface Props { kind: 'area' | 'bars'; series: Series[]; labels: string[]; label: string; /** What the chart says, in one sentence. */ summary: string; format?: (n: number) => string; height?: number }

/** Round steps, so the scale reads 0, 5, 10 and not 0, 3.7, 7.4. */
const scale = (max: number) => {
  const rough = Math.max(max, 1) / 4;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((k) => k * size).find((s) => s >= rough)!);
  return Array.from({ length: Math.ceil(Math.max(max, 1) / step) + 1 }, (_, i) => i * step);
};

/** Values over days, as lines or as stacked columns. Pointing, touching or the
 *  arrow keys read out one day; the same numbers are in a table for screen
 *  readers. */
const TimeChart = ({ kind, series, labels, label, summary, format, height = 220 }: Props) => {
  const { n, t } = useLang();
  const say = format ?? ((v: number) => n(v.toLocaleString('en-IN')));
  const [at, setAt] = useState<number | null>(null);
  const id = useId();
  const count = labels.length;
  const totals = labels.map((_, i) => series.reduce((s, x) => s + x.data[i], 0));
  const ticks = scale(Math.max(...(kind === 'bars' ? totals : series.flatMap((s) => s.data)), 0));
  const top = ticks.at(-1)!;
  const x = (i: number) => (kind === 'bars' ? ((i + 0.5) / count) * 100 : count > 1 ? (i / (count - 1)) * 100 : 50);
  const y = (v: number) => 100 - (v / top) * 100;

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const k = (e.clientX - box.left) / box.width;
    setAt(Math.min(count - 1, Math.max(0, kind === 'bars' ? Math.floor(k * count) : Math.round(k * (count - 1)))));
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Escape') setAt(null);
    if (!step) return;
    e.preventDefault();
    setAt((v) => Math.min(count - 1, Math.max(0, (v ?? (step > 0 ? -1 : count)) + step)));
  };
  const every = Math.max(1, Math.ceil(count / 6));

  return (
    <figure className="tc">
      {series.length > 1 ? <ul className="tc-legend">{series.map((s) => <li key={s.name}><i className={`c${s.color}`} />{s.name}</li>)}</ul> : null}
      <div className="tc-body" style={{ height }}>
        <div className="tc-y" aria-hidden="true">{ticks.map((v) => <span key={v} style={{ top: `${y(v)}%` }}>{say(v)}</span>)}</div>
        <div className="tc-plot" role="group" tabIndex={0} aria-label={`${label}. ${t('Use the left and right arrow keys to read each day.', 'প্রতিটি দিন দেখতে ডান-বাম তীর চাপুন।')}`} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)} onKeyDown={key}>
          {ticks.map((v) => <i key={v} className="tc-grid" style={{ top: `${y(v)}%` }} />)}
          {kind === 'bars' ? (
            <div className="tc-bars">
              {labels.map((l, i) => (
                <span key={l} className={at !== null && at !== i ? 'is-dim' : ''} style={{ animationDelay: `${i * 14}ms` }}>
                  {series.map((s) => (s.data[i] ? <i key={s.name} className={`c${s.color}`} style={{ height: `${(s.data[i] / top) * 100}%` }} /> : null))}
                </span>
              ))}
            </div>
          ) : (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs>{series.map((s) => <linearGradient key={s.name} id={`${id}${s.color}`} x1="0" x2="0" y1="0" y2="1" className={`c${s.color}`}><stop offset="0%" stopColor="currentColor" stopOpacity="0.3" /><stop offset="100%" stopColor="currentColor" stopOpacity="0" /></linearGradient>)}</defs>
              {series.map((s) => {
                const line = s.data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join('');
                return (
                  <g key={s.name} className={`c${s.color}`}>
                    {series.length === 1 ? <path className="tc-fill" d={`${line}L100,100L0,100Z`} fill={`url(#${id}${s.color})`} /> : null}
                    <path className="tc-line" d={line} pathLength={1} />
                  </g>
                );
              })}
            </svg>
          )}
          {at !== null && kind === 'area' ? <><i className="tc-hair" style={{ left: `${x(at)}%` }} />{series.map((s) => <i key={s.name} className={`tc-dot c${s.color}`} style={{ left: `${x(at)}%`, top: `${y(s.data[at])}%` }} />)}</> : null}
          <div className={`tc-tip${at === null ? '' : ' is-on'}${at !== null && x(at) > 55 ? ' is-left' : ''}`} style={{ left: `${at === null ? 0 : x(at)}%` }} aria-live="polite">
            {at === null ? null : <><b>{labels[at]}</b>{series.map((s) => <span key={s.name}><i className={`c${s.color}`} />{s.name}<em>{say(s.data[at])}</em></span>)}</>}
          </div>
        </div>
      </div>
      <div className="tc-x" aria-hidden="true">{labels.map((l, i) => ((count - 1 - i) % every === 0 ? <span key={l} style={{ left: `${x(i)}%` }}>{l}</span> : null))}</div>
      <figcaption>{summary}</figcaption>
      <table className="sr-only"><caption>{label}</caption><thead><tr><th>{t('Day', 'দিন')}</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead><tbody>{labels.map((l, i) => <tr key={l}><th>{l}</th>{series.map((s) => <td key={s.name}>{say(s.data[i])}</td>)}</tr>)}</tbody></table>
    </figure>
  );
};

export default TimeChart;
