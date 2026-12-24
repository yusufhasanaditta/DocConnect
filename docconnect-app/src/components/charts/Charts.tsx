import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useLang } from '../../hooks/usePrefs';
import { useWidth } from '../../hooks/useWidth';

/** The app's own charts: SVG at real size, one axis, a table under each. Colour
 *  follows the order of `series`, and at most five are ever told apart. */
export interface Series { name: string; values: (number | null)[] }
interface Frame { title: string; note?: string; labels: string[]; series: Series[]; format?: (v: number) => string }
const tone = (i: number) => (i < 5 ? `var(--s${i + 1})` : 'var(--s-rest)');
const H = 190;
const TOP = 12;
const FOOT = 24;

/** Round steps, so the axis reads 0, 50, 100 and not 0, 47, 94. */
const scale = (low: number, high: number, whole = false) => {
  const span = high - low || Math.abs(high) || 1;
  const raw = span / 4;
  const unit = 10 ** Math.floor(Math.log10(raw));
  const fit = [1, 2, 2.5, 5, 10].map((x) => x * unit).find((x) => x >= raw)!;
  // Half a patient is not a thing, so counts step by whole numbers.
  const step = whole ? Math.max(1, Math.ceil(fit)) : fit;
  const from = Math.floor(low / step) * step;
  const ticks: number[] = [];
  for (let v = from; v < high + step * 0.999 || ticks.length < 2; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
};

const Values = ({ labels, series, format }: { labels: string[]; series: Series[]; format: (v: number) => string }) => {
  const { t } = useLang();
  return (
    <details>
      <summary>{t('Show the numbers', 'সংখ্যাগুলো দেখুন')}</summary>
      <div className="viz-scroll"><table>
        <thead><tr><th scope="col">{t('When', 'কখন')}</th>{series.map((s) => <th key={s.name} scope="col">{s.name}</th>)}</tr></thead>
        <tbody>{labels.map((l, i) => <tr key={`${l}${i}`}><td>{l}</td>{series.map((s) => <td key={s.name}>{s.values[i] === null ? '' : format(s.values[i]!)}</td>)}</tr>)}</tbody>
      </table></div>
    </details>
  );
};
const Key = ({ series }: { series: Series[] }) => (series.length > 1 ? <ul className="viz-key">{series.map((s, i) => <li key={s.name}><span className="viz-dot" style={{ background: tone(i) }} />{s.name}</li>)}</ul> : null);

const Plot = ({ title, note, labels, series, format, ticks, children, at }: Frame & {
  ticks: number[]; at: (i: number, plot: number) => number; children: (g: { x: (i: number) => number; y: (v: number) => number; plot: number; on: number }) => ReactNode;
}) => {
  const { n } = useLang();
  const show = format ?? ((v: number) => n(v));
  const [box, width] = useWidth<HTMLDivElement>();
  const [on, setOn] = useState(-1);
  const left = 12 + Math.max(...ticks.map((v) => show(v).length)) * 7;
  const plot = width - left - 10;
  const x = (i: number) => left + at(i, plot);
  const y = (v: number) => TOP + (1 - (v - ticks[0]) / (ticks.at(-1)! - ticks[0])) * (H - TOP - FOOT);
  const near = (e: PointerEvent<SVGSVGElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setOn(labels.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0));
  };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); setOn((v) => Math.min(labels.length - 1, Math.max(0, (v < 0 ? labels.length : v) + step))); }
  };
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(plot / 64))));
  return (
    <figure className="viz">
      <figcaption className="viz-head"><h3>{title}</h3>{note ? <p>{note}</p> : null}</figcaption>
      <Key series={series} />
      <div className="viz-plot" ref={box}>
        <svg height={H} viewBox={`0 0 ${width} ${H}`} role="img" aria-label={title} tabIndex={0} onPointerMove={near} onPointerDown={near} onPointerLeave={() => setOn(-1)} onKeyDown={key} onBlur={() => setOn(-1)}>
          {ticks.map((v) => <g key={v}><line className="viz-grid" x1={left} x2={width - 10} y1={y(v)} y2={y(v)} /><text x={left - 8} y={y(v) + 4} textAnchor="end">{show(v)}</text></g>)}
          {labels.map((l, i) => ((labels.length - 1 - i) % every === 0 ? <text key={`${l}${i}`} x={x(i)} y={H - 6} textAnchor={i === labels.length - 1 && labels.length > 1 ? 'end' : i === 0 && labels.length > 1 ? 'start' : 'middle'}>{l}</text> : null))}
          {children({ x, y, plot, on })}
        </svg>
        {on >= 0 ? (
          <div className="viz-tip" role="status" style={x(on) > width / 2 ? { right: width - x(on) + 12 } : { left: x(on) + 12 }}>
            <b>{labels[on]}</b>{series.map((s, i) => (s.values[on] === null ? null : <span key={s.name}><i className="viz-dot" style={{ background: tone(i) }} />{s.name} <b>{show(s.values[on]!)}</b></span>))}
          </div>
        ) : null}
      </div>
      <Values labels={labels} series={series} format={show} />
    </figure>
  );
};

/** Change over time. A gap in the readings stays a gap. */
export const LineChart = (f: Frame & { /** Starts at zero unless the values, like body heat, never come near it. */ fromZero?: boolean }) => {
  const all = f.series.flatMap((s) => s.values.filter((v) => v !== null));
  if (!all.length) return null;
  const ticks = scale(f.fromZero === false ? Math.min(...all) : Math.min(0, ...all), Math.max(...all));
  return (
    <Plot {...f} ticks={ticks} at={(i, plot) => (f.labels.length > 1 ? (i / (f.labels.length - 1)) * plot : plot / 2)}>
      {({ x, y, on }) => (
        <>
          {on >= 0 ? <line className="viz-cross" x1={x(on)} x2={x(on)} y1={TOP} y2={H - FOOT} /> : null}
          {f.series.map((s, k) => {
            let isOpen = false;
            const d = s.values.map((v, i) => { if (v === null) { isOpen = false; return ''; } const c = `${isOpen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`; isOpen = true; return c; }).join('');
            const last = s.values.findLastIndex((v) => v !== null);
            const dots = f.labels.length <= 12 ? s.values.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0) : [last];
            return (
              <g key={s.name}>
                <path d={d} fill="none" stroke={tone(k)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                {[...new Set([...dots, ...(on >= 0 && s.values[on] !== null ? [on] : [])])].map((i) => (i < 0 ? null : <circle key={i} cx={x(i)} cy={y(s.values[i]!)} r={i === on ? 5.5 : 4} fill={tone(k)} stroke="var(--bg-card)" strokeWidth={2} />))}
              </g>
            );
          })}
        </>
      )}
    </Plot>
  );
};

/** Amounts side by side. More than one series stacks. */
export const BarChart = (f: Frame) => {
  const totals = f.labels.map((_, i) => f.series.reduce((sum, s) => sum + (s.values[i] ?? 0), 0));
  const ticks = scale(0, Math.max(1, ...totals), totals.every(Number.isInteger));
  const { t } = useLang();
  if (!totals.some(Boolean)) return <figure className="viz"><figcaption className="viz-head"><h3>{f.title}</h3></figcaption><p className="c-sub">{t('Nothing in this time.', 'এই সময়ে কিছু নেই।')}</p></figure>;
  const slot = (plot: number) => plot / f.labels.length;
  return (
    <Plot {...f} ticks={ticks} at={(i, plot) => slot(plot) * (i + 0.5)}>
      {({ x, y, plot, on }) => {
        const w = Math.min(28, Math.max(3, slot(plot) - Math.max(2, slot(plot) * 0.3)));
        return f.labels.map((l, i) => {
          let base = 0;
          return (
            <g key={`${l}${i}`} opacity={on < 0 || on === i ? 1 : 0.45}>
              {f.series.map((s, k) => {
                const v = s.values[i] ?? 0;
                if (!v) return null;
                const [top, foot] = [y(base + v), y(base) - (base ? 2 : 0)];
                base += v;
                const r = base >= totals[i] ? Math.min(4, w / 2, Math.max(0, foot - top)) : 0;
                return <path key={s.name} fill={tone(k)} d={`M${x(i) - w / 2} ${foot}V${top + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${foot}z`} />;
              })}
            </g>
          );
        });
      }}
    </Plot>
  );
};

/** Parts of one whole. Small parts past the fifth are folded into "Other". */
export const Donut = ({ title, note, parts, format }: { title: string; note?: string; parts: { name: string; value: number }[]; format?: (v: number) => string }) => {
  const { t, n } = useLang();
  const show = format ?? ((v: number) => n(v));
  const sorted = parts.filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
  const rest = sorted.slice(5).reduce((s, x) => s + x.value, 0);
  const shown = [...sorted.slice(0, 5), ...(rest ? [{ name: t('Other', 'অন্যান্য'), value: rest }] : [])];
  const total = shown.reduce((s, x) => s + x.value, 0);
  if (!total) return null;
  const round = 2 * Math.PI * 48;
  const starts = shown.map((_, i) => shown.slice(0, i).reduce((s, x) => s + x.value, 0) / total);
  return (
    <figure className="viz">
      <figcaption className="viz-head"><h3>{title}</h3>{note ? <p>{note}</p> : null}</figcaption>
      <div className="viz-share">
        <svg className="viz-ring" width={128} height={128} viewBox="0 0 128 128" role="img" aria-label={`${title}: ${shown.map((x) => `${x.name} ${show(x.value)}`).join(', ')}`}>
          {shown.map((x, i) => {
            const len = (x.value / total) * round;
            return <circle key={x.name} cx={64} cy={64} r={48} fill="none" stroke={tone(i)} strokeWidth={18} strokeDasharray={`${Math.max(1, len - (shown.length > 1 ? 2 : 0))} ${round}`} strokeDashoffset={-starts[i] * round} transform="rotate(-90 64 64)" />;
          })}
          <text className="viz-total" x={64} y={69} textAnchor="middle">{show(total)}</text>
        </svg>
        <ul>{shown.map((x, i) => <li key={x.name}><span className="viz-dot" style={{ background: tone(i) }} /><span>{x.name}</span><b>{show(x.value)} <small>{n(Math.round((x.value / total) * 100))}%</small></b></li>)}</ul>
      </div>
    </figure>
  );
};

/** A ranked list, for names too long to stand under a bar. */
export const RankBars = ({ title, note, rows, format }: { title: string; note?: string; rows: { name: string; value: number }[]; format?: (v: number) => string }) => {
  const { n } = useLang();
  const show = format ?? ((v: number) => n(v));
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <figure className="viz">
      <figcaption className="viz-head"><h3>{title}</h3>{note ? <p>{note}</p> : null}</figcaption>
      <ol className="viz-rank">{rows.map((r) => <li key={r.name}><span>{r.name}</span><b>{show(r.value)}</b><i style={{ '--part': r.value / max } as React.CSSProperties} /></li>)}</ol>
    </figure>
  );
};
