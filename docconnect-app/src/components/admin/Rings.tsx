import { useState } from 'react';
import { useLang } from '../../hooks/usePrefs';

/** Parts of a whole. Pointing at a part, or at its name, puts it in the middle. */
export const Ring = ({ parts, label, format }: { parts: { name: string; value: number; color: number }[]; label: string; format?: (n: number) => string }) => {
  const { n, t } = useLang();
  const say = format ?? ((v: number) => n(v.toLocaleString('en-IN')));
  const [on, setOn] = useState<string | null>(null);
  const shown = parts.filter((x) => x.value > 0);
  const total = shown.reduce((s, x) => s + x.value, 0);
  if (!total) return <p className="ad-muted">{t('Nothing to show yet.', 'এখনো দেখানোর মতো কিছু নেই।')}</p>;
  const picked = shown.find((x) => x.name === on);
  const starts = shown.map((_, i) => shown.slice(0, i).reduce((s, x) => s + x.value, 0) / total);
  const gap = shown.length > 1 ? 0.008 : 0;
  const share = (v: number) => `${n(Math.round((v / total) * 100))}%`;
  return (
    <figure className="ring">
      <div className="ring-pic">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="50" className="ring-back" />
          {shown.map((x, i) => (
            <circle key={x.name} cx="60" cy="60" r="50" pathLength={1} className={`ring-part c${x.color}${on && on !== x.name ? ' is-dim' : ''}`} transform={`rotate(${starts[i] * 360 - 90} 60 60)`} style={{ '--len': Math.max(0.004, x.value / total - gap) } as React.CSSProperties} onPointerEnter={() => setOn(x.name)} onPointerLeave={() => setOn(null)} />
          ))}
        </svg>
        <p><b>{picked ? share(picked.value) : say(total)}</b><span>{picked?.name ?? label}</span></p>
      </div>
      <ul>{shown.map((x) => <li key={x.name} onPointerEnter={() => setOn(x.name)} onPointerLeave={() => setOn(null)}><i className={`c${x.color}`} />{x.name}<b>{say(x.value)}</b><em>{share(x.value)}</em></li>)}</ul>
    </figure>
  );
};

/** How full something is, with the plain counts written under it. */
export const Dial = ({ value, max, label, note, tone = 'good' }: { value: number; max: number; label: string; note: string; tone?: 'good' | 'warn' | 'bad' }) => {
  const { n } = useLang();
  const share = max ? Math.min(1, value / max) : 0;
  return (
    <div className={`dial dial--${tone}`}>
      <div className="dial-pic">
        <svg viewBox="0 0 120 74" aria-hidden="true">
          <path d="M12 66 A48 48 0 0 1 108 66" className="dial-back" />
          <path d="M12 66 A48 48 0 0 1 108 66" pathLength={1} className="dial-part" style={{ '--len': share } as React.CSSProperties} />
        </svg>
        <b>{n(Math.round(share * 100))}%</b>
      </div>
      <strong>{label}</strong>
      <span>{note}</span>
    </div>
  );
};
