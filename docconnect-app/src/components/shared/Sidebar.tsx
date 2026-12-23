import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Search, type LucideIcon } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useIsDesktop } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';

export interface NavGroup {
  label: string;
  items: { to: string; label: string; Icon: LucideIcon; end?: boolean }[];
}

interface SidebarProps {
  groups: NavGroup[];
  badges: Record<string, number>;
  onSearch: () => void;
  action: ReactNode;
  account: ReactNode;
}

/** Navigation from tablet width up: an icon rail at first, full labels once
 *  there is room. One highlight glides between items instead of blinking. */
const Sidebar = ({ groups, badges, onSearch, action, account }: SidebarProps) => {
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const { pathname } = useLocation();
  const isDesktop = useIsDesktop();
  const { t } = useLang();

  useLayoutEffect(() => {
    const active = nav.current?.querySelector<HTMLElement>('.side-link.active');
    if (!pill.current) return;
    pill.current.style.opacity = active ? '1' : '0';
    if (active) pill.current.style.transform = `translateY(${active.offsetTop}px)`;
  }, [pathname, isDesktop]);

  return (
    <aside className="side">
      <p className="side-brand" aria-label="DocConnect">D<b>oc</b><span>C<b>onnect</b></span></p>
      {action}
      <button type="button" className="side-search" onClick={onSearch} title="Search (Ctrl K)">
        <Search size={17} aria-hidden="true" />
        <span>{t('Search', 'খুঁজুন')}</span>
        <kbd aria-hidden="true">Ctrl K</kbd>
      </button>
      <nav ref={nav} aria-label="Primary">
        <span ref={pill} className="side-pill" aria-hidden="true" />
        {groups.map((g) => (
          <div key={g.label}>
            <p className="side-label">{g.label}</p>
            {g.items.map(({ to, label, Icon, end }) => (
              <NavLink key={to} to={to} end={end} className="side-link" title={isDesktop ? undefined : label}>
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
                {badges[to] ? <span className="side-badge">{badges[to]}<span className="sr-only"> unread</span></span> : null}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      {account}
    </aside>
  );
};

export default Sidebar;
