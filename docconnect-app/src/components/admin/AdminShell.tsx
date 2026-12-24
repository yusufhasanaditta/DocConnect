import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity, BadgeCheck, Bell, ClipboardList, Building2, ChartNoAxesCombined, FileText, FlaskConical,
  Flag, LayoutDashboard, Pill, LogOut, Megaphone, Menu, MessageSquareText, Search, Settings, ShieldAlert,
  ShieldCheck, Users, Wallet, LifeBuoy, ScrollText,
} from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { platformCounts } from '../../data/adminData';
import { useCare } from '../../context/careContext';
import { useDialog } from '../../hooks/useDialog';

const c = platformCounts();

const GROUPS: { label: string; items: { to: string; end?: boolean; label: string; Icon: typeof Users; badge?: number }[] }[] = [
  {
    label: 'Overview',
    items: [
      { to: '/admin', end: true, label: 'Dashboard', Icon: LayoutDashboard },
      { to: '/admin/analytics', label: 'Analytics', Icon: ChartNoAxesCombined },
    ],
  },
  {
    label: 'People',
    items: [
      { to: '/admin/doctors', label: 'Doctors', Icon: Users, badge: c.users },
      { to: '/admin/hospitals', label: 'Hospitals', Icon: Building2, badge: c.hospitals },
      { to: '/admin/tenants', label: 'Clinics (SaaS)', Icon: ClipboardList },
      { to: '/admin/medicines', label: 'Medicines', Icon: Pill },
      { to: '/admin/verifications', label: 'Verifications', Icon: BadgeCheck, badge: c.pendingVerifications },
    ],
  },
  {
    label: 'Marketplace',
    items: [
      { to: '/admin/jobs', label: 'Jobs', Icon: FileText, badge: c.jobs },
      { to: '/admin/content', label: 'Content', Icon: ScrollText, badge: c.content },
    ],
  },
  {
    label: 'Trust & Safety',
    items: [
      { to: '/admin/moderation', label: 'Reports', Icon: Flag, badge: c.openReports },
      { to: '/admin/risk', label: 'Risk & Fraud', Icon: ShieldAlert, badge: c.riskAlerts },
    ],
  },
  {
    label: 'Growth',
    items: [
      { to: '/admin/revenue', label: 'Revenue', Icon: Wallet },
      { to: '/admin/announcements', label: 'Announcements', Icon: Megaphone },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/admin/support', label: 'Support', Icon: LifeBuoy, badge: c.openTickets },
      { to: '/admin/messages', label: 'Text messages', Icon: MessageSquareText },
      { to: '/admin/health', label: 'System Health', Icon: Activity },
      { to: '/admin/experiments', label: 'Experiments', Icon: FlaskConical },
    ],
  },
  {
    label: 'Console',
    items: [
      { to: '/admin/activity', label: 'Activity Log', Icon: ScrollText },
      { to: '/admin/roles', label: 'Roles & Access', Icon: ShieldCheck },
      { to: '/admin/settings', label: 'Settings', Icon: Settings },
    ],
  },
];

const ALL_DESTS = GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));

/* ── Command palette (Cmd/Ctrl-K) ───────────────────────────────────── */
const Palette = ({ onClose }: { onClose: () => void }) => {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const dialogRef = useDialog<HTMLDivElement>(onClose);
  const results = useMemo(
    () => ALL_DESTS.filter((d) => `${d.label} ${d.group}`.toLowerCase().includes(q.toLowerCase())),
    [q],
  );
  return createPortal(
    <div className="ad-palette-backdrop" onClick={onClose} role="presentation">
      <div ref={dialogRef} tabIndex={-1} className="ad-palette" role="dialog" aria-modal="true" aria-label="Command palette" onClick={(e) => e.stopPropagation()}>
        <label className="ad-palette-search">
          <Search size={16} aria-hidden="true" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Jump to…" aria-label="Command search" />
          <kbd>Esc</kbd>
        </label>
        <ul className="ad-palette-list">
          {results.map((d) => (
            <li key={d.to}>
              <button type="button" onClick={() => { navigate(d.to); onClose(); }}>
                <d.Icon size={15} aria-hidden="true" />
                <span>{d.label}</span>
                <em>{d.group}</em>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="ad-palette-empty">No matches</li>}
        </ul>
      </div>
    </div>,
    document.body,
  );
};

const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => (
  <aside className="ad-sidebar">
    <div className="ad-brand">
      <span className="ad-brand-mark">D</span>
      <span className="ad-brand-text">Doc<b>Connect</b><em>Admin</em></span>
    </div>
    <nav className="ad-nav">
      {GROUPS.map((g) => (
        <div key={g.label} className="ad-nav-group">
          <p className="ad-nav-label">{g.label}</p>
          {g.items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              onClick={onNavigate}
              className={({ isActive }) => `ad-nav-item${isActive ? ' is-active' : ''}`}
            >
              <it.Icon size={17} aria-hidden="true" />
              <span>{it.label}</span>
              {typeof it.badge === 'number' && <span className="ad-nav-badge">{it.badge}</span>}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  </aside>
);

const AdminShell = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const [notif, setNotif] = useState(false);
  const { auth, mode } = useCare();
  const leave = async () => { if (mode === 'server') await auth('logout').catch(() => null); navigate('/'); };

  const openAlert = (to: string) => { setNotif(false); navigate(to); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); }
      if (e.key === 'Escape') { setDrawer(false); setNotif(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="ad-shell">
      <Sidebar />

      {drawer && (
        <div className="ad-drawer-nav" role="presentation" onClick={() => setDrawer(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <Sidebar onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <div className="ad-main">
        <header className="ad-topbar">
          <button type="button" className="ad-icon-btn ad-only-mobile" onClick={() => setDrawer(true)} aria-label="Menu">
            <Menu size={20} />
          </button>
          <button type="button" className="ad-omnibar" onClick={() => setPalette(true)}>
            <Search size={15} aria-hidden="true" />
            <span>Search doctors, hospitals, jobs…</span>
            <kbd>⌘K</kbd>
          </button>
          <span className="ad-env">{mode === 'server' ? 'LIVE SERVER' : 'SAMPLE'}</span>
          <div className="ad-topbar-right">
            <div className="ad-notif-wrap">
              <button type="button" className="ad-icon-btn" onClick={() => setNotif((v) => !v)} aria-label="Notifications" aria-expanded={notif} data-count="3">
                <Bell size={19} />
              </button>
              {notif && (
                <div className="ad-notif">
                  <p className="ad-notif-head">Alerts</p>
                  <button type="button" onClick={() => openAlert('/admin/moderation')}><Flag size={14} /> 3 urgent reports awaiting review</button>
                  <button type="button" onClick={() => openAlert('/admin/risk')}><ShieldAlert size={14} /> Risk score 91 — possible fake doctor</button>
                  <button type="button" onClick={() => openAlert('/admin/revenue')}><Wallet size={14} /> 4 invoices failed this week</button>
                  <button type="button" onClick={() => openAlert('/admin/health')}><Activity size={14} /> File storage degraded</button>
                </div>
              )}
            </div>
            <button type="button" className="ad-me" onClick={() => navigate('/admin/settings')}>
              <span className="ad-me-avatar">SA</span>
              <span className="ad-me-name">Super Admin</span>
            </button>
            <button type="button" className="ad-icon-btn" onClick={leave} aria-label="Sign out">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <div className="ad-scroll" key={pathname}>
          {children}
        </div>
      </div>

      {palette && <Palette onClose={() => setPalette(false)} />}
      {notif && <button type="button" className="ad-scrim" aria-label="Close" onClick={() => setNotif(false)} />}
    </div>
  );
};

export default AdminShell;
