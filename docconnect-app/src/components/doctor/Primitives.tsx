import { useState, type ReactNode } from 'react';
import { BadgeCheck, Briefcase, Building2, Check, ChevronLeft, Clock, Minus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AVAILABILITY, hospitalImage, type Availability } from '../../data/doctorData';

/** Blue verification tick shown beside every BMDC-verified name. */
export const Verified = ({ size = 15 }: { size?: number }) => (
  <BadgeCheck size={size} className="verified-tick" aria-label="Verified" />
);

/** Round profile photo. Hospitals get an icon tile instead of a portrait. */
export const Avatar = ({
  src,
  name,
  size = 44,
  hospital,
}: {
  src?: string;
  name: string;
  size?: number;
  hospital?: boolean;
}) => {
  // A hospital shows its own photo when one exists and falls back to the
  // building glyph otherwise, so the row never renders an empty tile.
  const photo = src || (hospital ? hospitalImage(name) : undefined);
  const [failed, setFailed] = useState<string>();

  if (!photo) {
    return (
      <span className="avatar avatar--hospital" style={{ width: size, height: size }} aria-label={name}>
        <Building2 size={size * 0.5} strokeWidth={2} aria-hidden="true" />
      </span>
    );
  }

  if (failed === photo) {
    const initials = name.replace(/^(Dr|Prof)\.?\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
    return (
      <span
        className={`avatar avatar--initials${hospital ? ' avatar--square' : ''}`}
        style={{ width: size, height: size, fontSize: size * 0.36 }}
        role="img"
        aria-label={name}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      onError={() => setFailed(photo)}
      className={`avatar${hospital ? ' avatar--square' : ''}`}
      src={photo}
      alt={name}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      loading="lazy"
      decoding="async"
    />
  );
};

/** Availability signal — the platform's core status, so it renders identically
 *  wherever it appears. */
const STATUS_GLYPH: Record<Availability, typeof Check> = {
  open: Check,
  locum: Clock,
  employed: Briefcase,
  unspecified: Minus,
};

/** Availability marker. The glyph carries the meaning so the state is not
 *  conveyed by colour alone. */
export const StatusDot = ({ status, size = 16 }: { status: Availability; size?: number }) => {
  const Glyph = STATUS_GLYPH[status];
  const { tone } = AVAILABILITY[status];
  return (
    <span className={`status-mark tone-${tone}`} style={{ width: size, height: size }} aria-hidden="true">
      <Glyph size={size * 0.62} strokeWidth={3.2} />
    </span>
  );
};

export const StatusPill = ({ status }: { status: Availability }) => {
  const { label, tone } = AVAILABILITY[status];
  return (
    <span className={`status-pill tone-${tone}`}>
      <StatusDot status={status} size={14} />
      {label}
    </span>
  );
};

export const Tag = ({ children, tone = 'neutral' }: { children: ReactNode; tone?: string }) => (
  <span className={`tag tone-${tone}`}>{children}</span>
);

/** Screen header with a back affordance. Sticks to the top of the scroll area. */
export const TopBar = ({
  title,
  subtitle,
  right,
  avatar,
  onBack,
  onTitleClick,
}: {
  title: ReactNode;
  subtitle?: string;
  right?: ReactNode;
  avatar?: { src?: string; name: string; hospital?: boolean };
  onBack?: () => void;
  onTitleClick?: () => void;
}) => {
  const navigate = useNavigate();
  const identity = (
    <>
      {avatar ? <Avatar src={avatar.src} name={avatar.name} size={34} hospital={avatar.hospital} /> : null}
      <div className="topbar-titles">
        <h1 className="topbar-title">{title}</h1>
        {subtitle ? <p className="topbar-subtitle">{subtitle}</p> : null}
      </div>
    </>
  );
  return (
    <header className="topbar">
      <button type="button" className="icon-btn" onClick={onBack ?? (() => navigate(-1))} aria-label="Go back">
        <ChevronLeft size={22} />
      </button>
      {onTitleClick ? (
        <button type="button" className="topbar-id" onClick={onTitleClick}>
          {identity}
        </button>
      ) : (
        identity
      )}
      <div className="topbar-right">{right}</div>
    </header>
  );
};

export const SearchField = ({
  placeholder,
  value,
  onChange,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) => (
  <div className="search-field">
    <Search size={18} aria-hidden="true" />
    <input
      type="search"
      className="search-input"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={placeholder}
    />
  </div>
);

/** Horizontal filter chips. `null` represents the "all" option. */
export const FilterChips = <T extends string>({
  options,
  active,
  onChange,
  allLabel = 'All',
}: {
  options: readonly T[];
  active: T | null;
  onChange: (v: T | null) => void;
  allLabel?: string;
}) => (
  <div className="filter-row" role="group" aria-label="Filter">
    <button
      type="button"
      className={`filter-chip${active === null ? ' is-active' : ''}`}
      onClick={() => onChange(null)}
      aria-pressed={active === null}
    >
      {allLabel}
    </button>
    {options.map((o) => (
      <button
        key={o}
        type="button"
        className={`filter-chip${active === o ? ' is-active' : ''}`}
        onClick={() => onChange(o)}
        aria-pressed={active === o}
      >
        {o}
      </button>
    ))}
  </div>
);

export const SectionHeader = ({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) => (
  <div className="section-header">
    <h2 className="section-title">{title}</h2>
    {action ? (
      <button type="button" className="section-action" onClick={onAction}>
        {action}
      </button>
    ) : null}
  </div>
);

export const EmptyState = ({ icon, title, note }: { icon: ReactNode; title: string; note: string }) => (
  <div className="empty-state">
    <span className="empty-icon" aria-hidden="true">{icon}</span>
    <h3>{title}</h3>
    <p>{note}</p>
  </div>
);

/** Progress bar. Fills with a transform, so the change animates smoothly. */
export const Meter = ({ value, label }: { value: number; label: string }) => (
  <span className="meter" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <span className="meter-fill" style={{ transform: `scaleX(${value / 100})` }} />
  </span>
);

/** Fixed action bar pinned above the tab bar on detail screens. */
export const StickyActions = ({ children }: { children: ReactNode }) => (
  <div className="sticky-actions">{children}</div>
);
