import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, TrendingDown, TrendingUp, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Sparkline } from './Charts';

/* ── Page header ─────────────────────────────────────────────────────── */
export const PageHead = ({
  title, subtitle, actions,
}: { title: string; subtitle?: string; actions?: ReactNode }) => (
  <header className="ad-head">
    <div>
      <h1 className="ad-head-title">{title}</h1>
      {subtitle && <p className="ad-head-sub">{subtitle}</p>}
    </div>
    {actions && <div className="ad-head-actions">{actions}</div>}
  </header>
);

/* ── Detail-page header with back ────────────────────────────────────── */
export const DetailHead = ({
  onBack, avatar, title, subtitle, badges, actions,
}: {
  onBack: () => void; avatar?: ReactNode; title: ReactNode; subtitle?: ReactNode;
  badges?: ReactNode; actions?: ReactNode;
}) => (
  <header className="ad-detail-head">
    <button type="button" className="ad-back" onClick={onBack} aria-label="Back">
      <ArrowLeft size={18} />
    </button>
    {avatar && <span className="ad-detail-avatar">{avatar}</span>}
    <div className="ad-detail-id">
      <h1 className="ad-detail-title">{title}</h1>
      {subtitle && <p className="ad-detail-sub">{subtitle}</p>}
      {badges && <div className="ad-detail-badges">{badges}</div>}
    </div>
    {actions && <div className="ad-detail-actions">{actions}</div>}
  </header>
);

/* ── Stat card with optional sparkline / delta ──────────────────────── */
export const StatCard = ({
  label, value, delta, up, tint = 'slate', spark, onClick, sub,
}: {
  label: string; value: string; delta?: string; up?: boolean; tint?: string;
  spark?: number[]; onClick?: () => void; sub?: string;
}) => (
  <button type="button" className={`ad-stat tint-${tint}`} onClick={onClick} disabled={!onClick}>
    <span className="ad-stat-label">{label}</span>
    <span className="ad-stat-value">{value}</span>
    <span className="ad-stat-foot">
      {delta && (
        <span className={`ad-stat-delta${up === false ? ' is-down' : up === true ? ' is-up' : ''}`}>
          {up === true && <TrendingUp size={11} aria-hidden="true" />}
          {up === false && <TrendingDown size={11} aria-hidden="true" />}
          {delta}
        </span>
      )}
      {sub && <span className="ad-stat-sub">{sub}</span>}
      {spark && <Sparkline data={spark} tone={tint} />}
    </span>
  </button>
);

/* ── Panel (titled card) ────────────────────────────────────────────── */
export const Panel = ({
  title, action, onAction, children, className = '',
}: { title?: string; action?: string; onAction?: () => void; children: ReactNode; className?: string }) => (
  <section className={`ad-panel ${className}`}>
    {title && (
      <div className="ad-panel-head">
        <h2 className="ad-panel-title">{title}</h2>
        {action && <button type="button" className="ad-link" onClick={onAction}>{action}</button>}
      </div>
    )}
    {children}
  </section>
);

/* ── Status / category pill ─────────────────────────────────────────── */
export const Pill = ({ tone = 'slate', children }: { tone?: string; children: ReactNode }) => (
  <span className={`ad-pill ad-pill--${tone}`}>{children}</span>
);

export const toneFor = (v: string): string => {
  const map: Record<string, string> = {
    Active: 'green', Live: 'green', Paid: 'green', Approved: 'green', Operational: 'green', Solved: 'green', Sent: 'green', Completed: 'green', Cleared: 'green',
    Pending: 'amber', 'Under review': 'amber', Due: 'amber', Scheduled: 'amber', Monitoring: 'amber', Degraded: 'amber', Running: 'blue',
    Suspended: 'red', Flagged: 'red', Failed: 'red', Rejected: 'red', Open: 'red', Active_risk: 'red', Major: 'red', Urgent: 'red',
    Closed: 'slate', Hidden: 'slate', Draft: 'slate', Dismissed: 'slate', Idle: 'slate', Resolved: 'slate', Minor: 'slate', Actioned: 'violet',
    High: 'red', Medium: 'amber', Normal: 'blue', Low: 'slate',
  };
  return map[v] ?? 'slate';
};

/* ── Toolbar (search + filters row) ────────────────────────────────── */
export const Toolbar = ({ children }: { children: ReactNode }) => (
  <div className="ad-toolbar">{children}</div>
);

export const Segmented = <T extends string>({
  options, value, onChange,
}: { options: readonly T[]; value: T; onChange: (v: T) => void }) => (
  <div className="ad-seg" role="tablist">
    {options.map((o) => (
      <button key={o} type="button" role="tab" aria-selected={value === o}
        className={`ad-seg-btn${value === o ? ' is-active' : ''}`} onClick={() => onChange(o)}>
        {o}
      </button>
    ))}
  </div>
);

/* ── Tabs (for detail pages) ───────────────────────────────────────── */
export const Tabs = ({
  tabs, active, onChange,
}: { tabs: string[]; active: string; onChange: (t: string) => void }) => (
  <nav className="ad-tabs" role="tablist">
    {tabs.map((t) => (
      <button key={t} type="button" role="tab" aria-selected={active === t}
        className={`ad-tab${active === t ? ' is-active' : ''}`} onClick={() => onChange(t)}>
        {t}
      </button>
    ))}
  </nav>
);

/* ── Key/value grid ───────────────────────────────────────────────── */
export const KeyVal = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="ad-kv">
    {rows.map(([k, v]) => (
      <div key={k} className="ad-kv-row"><dt>{k}</dt><dd>{v}</dd></div>
    ))}
  </dl>
);

/* ── Timeline ─────────────────────────────────────────────────────── */
export const Timeline = ({
  items,
}: { items: { icon: ReactNode; text: ReactNode; time: string; tone?: string }[] }) => (
  <ol className="ad-timeline">
    {items.map((it, i) => (
      <li key={i} className="ad-timeline-row">
        <span className={`ad-timeline-ic ad-ic--${it.tone ?? 'slate'}`}>{it.icon}</span>
        <div>
          <p className="ad-timeline-text">{it.text}</p>
          <p className="ad-timeline-time">{it.time}</p>
        </div>
      </li>
    ))}
  </ol>
);

/* ── Toast ────────────────────────────────────────────────────────── */
export const Toast = ({ text }: { text: string }) =>
  text ? createPortal(<div className="ad-toast">{text}</div>, document.body) : null;

/* ── Right-side drawer ────────────────────────────────────────────── */
export const Drawer = ({
  title, onClose, children, footer,
}: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return createPortal(
    <div className="ad-drawer-backdrop" onClick={onClose} role="presentation">
      <section className="ad-drawer" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header className="ad-drawer-head">
          <h2>{title}</h2>
          <button type="button" className="ad-back" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        <div className="ad-drawer-body">{children}</div>
        {footer && <div className="ad-drawer-foot">{footer}</div>}
      </section>
    </div>,
    document.body,
  );
};

/* ── Empty state ──────────────────────────────────────────────────── */
export const Empty = ({ icon, title, note }: { icon: ReactNode; title: string; note: string }) => (
  <div className="ad-empty">
    <span className="ad-empty-ic" aria-hidden="true">{icon}</span>
    <h3>{title}</h3>
    <p>{note}</p>
  </div>
);

/* ── "not found" helper for detail routes ─────────────────────────── */
export const NotFound = ({ what }: { what: string }) => {
  const navigate = useNavigate();
  return (
    <div className="ad-page">
      <DetailHead onBack={() => navigate(-1)} title={`${what} not found`} />
      <Empty icon={<X size={24} />} title="Nothing here" note="This record may have been removed." />
    </div>
  );
};
