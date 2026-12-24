import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { LayoutGrid, Search, type LucideIcon } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import Sheet from '../doctor/Sheet';
import type { NavGroup } from './Sidebar';
import { useLang } from '../../hooks/usePrefs';
import './FloatTabs.css';

export interface FloatTab { to: string; label: string; Icon: LucideIcon; end?: boolean; badge?: number; /** Pages that belong to this tab without sharing its address. */ also?: string[] }
interface FloatTabsProps {
  tabs: FloatTab[];
  /** The one action this app is for, in the middle. */
  center?: ReactNode;
  /** The same groups the laptop sidebar shows, so a phone can reach all of it. */
  groups: NavGroup[];
  onSearch: () => void;
  extra?: ReactNode;
}

/** The floating bar on every phone screen. One drop of colour runs between the
 *  tabs, and the last tab opens everything the laptop sidebar has. */
const FloatTabs = ({ tabs, center, groups, onSearch, extra }: FloatTabsProps) => {
  const { t, n } = useLang();
  const { pathname } = useLocation();
  const bar = useRef<HTMLElement>(null);
  const drop = useRef<HTMLSpanElement>(null);
  const [more, setMore] = useState(false);
  const half = center ? Math.ceil((tabs.length + 1) / 2) : tabs.length;
  const isOn = (x: FloatTab) => (x.end ? pathname.replace(/\/$/, '') === x.to : pathname.startsWith(x.to)) || Boolean(x.also?.some((a) => pathname.startsWith(a)));
  const onTab = tabs.some(isOn);

  useLayoutEffect(() => {
    const place = () => {
      const at = bar.current?.querySelector<HTMLElement>('.ftab.active .ftab-icon');
      if (!drop.current || !bar.current) return;
      // The first time it is simply there; only later moves flow.
      if (at && !drop.current.style.transform) { drop.current.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { if (drop.current) drop.current.style.transition = ''; })); }
      drop.current.style.opacity = at ? '1' : '0';
      if (at) drop.current.style.transform = `translateX(${at.getBoundingClientRect().left - bar.current.getBoundingClientRect().left}px)`;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [pathname, tabs.length]);

  const tab = ({ to, label, Icon, end, badge, also }: FloatTab) => (
    <NavLink key={to} to={to} end={end} className={`ftab${isOn({ to, label, Icon, end, also }) ? ' active' : ''}`} aria-label={badge ? `${label}, ${n(badge)} ${t('new', 'নতুন')}` : undefined}>
      <span className="ftab-icon"><Icon size={22} aria-hidden="true" />{badge ? <span className="tab-badge">{n(badge)}</span> : null}</span>
      <span className="ftab-label">{label}</span>
    </NavLink>
  );
  return (
    <>
      <nav ref={bar} className="ftabs" aria-label={t('Main', 'প্রধান')}>
        <span ref={drop} className="ftabs-drop" aria-hidden="true"><i key={pathname} /></span>
        {tabs.slice(0, half).map(tab)}
        {center ? <span className="ftabs-center">{center}</span> : null}
        {tabs.slice(half).map(tab)}
        <button type="button" className={`ftab${onTab ? '' : ' active'}`} aria-haspopup="dialog" onClick={() => setMore(true)}>
          <span className="ftab-icon"><LayoutGrid size={22} aria-hidden="true" /></span><span className="ftab-label">{t('More', 'আরও')}</span>
        </button>
      </nav>
      {more ? (
        <Sheet title={t('Everything', 'সব পাতা')} onClose={() => setMore(false)}>
          <button type="button" className="all-search" onClick={() => { setMore(false); onSearch(); }}><Search size={20} aria-hidden="true" />{t('Search', 'খুঁজুন')}</button>
          {groups.map((g) => (
            <section key={g.label} className="all-group">
              <h3>{g.label}</h3>
              <div className="all-grid">{g.items.map(({ to, label, Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMore(false)}><Icon size={22} aria-hidden="true" /><span>{label}</span></NavLink>)}</div>
            </section>
          ))}
          {extra}
        </Sheet>
      ) : null}
    </>
  );
};

export default FloatTabs;
