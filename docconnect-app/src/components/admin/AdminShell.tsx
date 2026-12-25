import { useEffect, useState, type ReactNode } from 'react';
import { Bell, ChevronRight, Languages, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCare } from '../../context/careContext';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { setPrefs } from '../../lib/prefs';
import { NAV, type NavItem } from './adminNav';
import Palette from './Palette';
import { useAdmin } from './useAdmin';
import { useAppsWaiting } from './useAppsWaiting';

const FOLD_KEY = 'docconnect.admin.folded';
const wasFolded = () => { try { return localStorage.getItem(FOLD_KEY) === '1'; } catch { return false; } };

const Sidebar = ({ onNavigate, isFolded = false }: { onNavigate?: () => void; isFolded?: boolean }) => {
  const { t, p, n, platform, tenants } = useAdmin();
  const { view } = useCare();
  const apps = useAppsWaiting();
  const counts: Record<NonNullable<NavItem['count']>, number> = {
    checking: tenants.filter((o) => o.state === 'checking').length,
    calls: platform.trips.filter((x) => x.status === 'asked').length,
    meds: view.medFixes.filter((x) => x.status === 'waiting').length,
    sms: view.sms.filter((x) => x.status === 'failed').length,
    apps,
  };
  return (
    <aside className={`ad-sidebar${isFolded ? ' is-folded' : ''}`}>
      <div className="ad-brand">
        <span className="ad-brand-mark">D</span>
        <span className="ad-brand-text">DocConnect<em>{t('Main admin', 'প্রধান অ্যাডমিন')}</em></span>
      </div>
      <nav className="ad-nav" aria-label={t('Admin pages', 'অ্যাডমিনের পাতা')}>
        {NAV.filter((g) => !g.isSample || platform.sample).map((g) => (
          <div key={g.label[0]} className="ad-nav-group">
            <p className="ad-nav-label">{p(g.label)}</p>
            {g.items.map((it) => {
              const count = it.count ? counts[it.count] : 0;
              return (
                <NavLink key={it.to} to={it.to} end={it.end} onClick={onNavigate} title={isFolded ? p(it.label) : undefined} className={({ isActive }) => `ad-nav-item${isActive ? ' is-active' : ''}`}>
                  <it.Icon size={18} aria-hidden="true" />
                  <span>{p(it.label)}</span>
                  {count ? <b className="ad-nav-badge">{n(count)}</b> : null}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
};

const AdminShell = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { auth, mode, view } = useCare();
  const { t, p, n, lang, platform, alerts } = useAdmin();
  const isWide = useMediaQuery('(min-width: 961px)');
  const [folded, setFolded] = useState(wasFolded);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const [bell, setBell] = useState(false);
  const fold = () => { setFolded(!folded); try { localStorage.setItem(FOLD_KEY, folded ? '0' : '1'); } catch { /* lasts for this visit */ } };
  // On the sample site nobody is really signed in, so leaving is going home.
  const leave = async () => { if (mode === 'server') await auth('logout').catch(() => null); navigate('/'); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); }
      if (e.key === 'Escape') { setDrawer(false); setBell(false); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="ad-shell">
      {isWide ? <Sidebar isFolded={folded} /> : null}
      {drawer && !isWide ? <div className="ad-drawer-nav" role="presentation" onClick={() => setDrawer(false)}><div onClick={(e) => e.stopPropagation()}><Sidebar onNavigate={() => setDrawer(false)} /></div></div> : null}
      <div className="ad-main">
        <header className="ad-topbar">
          {isWide ? (
            <button type="button" className="ad-icon-btn" onClick={fold} aria-label={folded ? t('Open the menu', 'মেনু খুলুন') : t('Fold the menu', 'মেনু গুটান')} aria-expanded={!folded}>{folded ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}</button>
          ) : <button type="button" className="ad-icon-btn" onClick={() => setDrawer(true)} aria-label={t('Menu', 'মেনু')}><Menu size={20} /></button>}
          <button type="button" className="ad-omnibar" onClick={() => setPalette(true)}><Search size={16} aria-hidden="true" /><span>{t('Page, hospital or doctor', 'পাতা, হাসপাতাল বা ডাক্তার')}</span><kbd>Ctrl K</kbd></button>
          <span className={`ad-env${platform.sample ? ' is-sample' : ''}`}>{platform.sample ? t('Sample data', 'নমুনা তথ্য') : t('Live', 'লাইভ')}</span>
          <div className="ad-topbar-right">
            <button type="button" className="ad-icon-btn ad-lang" onClick={() => setPrefs({ lang: lang === 'bn' ? 'en' : 'bn' })} aria-label={lang === 'bn' ? 'Read in English' : 'বাংলায় দেখুন'}><Languages size={18} aria-hidden="true" /><span>{lang === 'bn' ? 'EN' : 'বাং'}</span></button>
            <div className="ad-notif-wrap">
              <button type="button" className="ad-icon-btn" onClick={() => setBell((v) => !v)} aria-label={t(`Alerts: ${alerts.length}`, `সতর্কতা: ${n(alerts.length)}`)} aria-expanded={bell} data-count={alerts.length ? n(alerts.length) : undefined}><Bell size={19} /></button>
              {bell ? (
                <div className="ad-notif">
                  <p className="ad-notif-head">{t('Needs attention', 'নজর দরকার')}</p>
                  {alerts.map((a) => <button key={a.id} type="button" onClick={() => { setBell(false); navigate(a.to); }}><i className={`ad-dot ad-dot--${a.tone}`} />{n(p(a.text))}<ChevronRight size={15} aria-hidden="true" /></button>)}
                  {alerts.length ? null : <p className="ad-muted">{t('Nothing is waiting.', 'কিছু অপেক্ষায় নেই।')}</p>}
                </div>
              ) : null}
            </div>
            <NavLink to="/admin/settings" className="ad-me"><span className="ad-me-avatar">{view.me.name.slice(0, 1)}</span><span className="ad-me-name">{view.me.name}</span></NavLink>
            <button type="button" className="ad-icon-btn" onClick={leave} aria-label={t('Sign out', 'সাইন আউট')}><LogOut size={18} /></button>
          </div>
        </header>
        <main className="ad-scroll" key={pathname}>{children}</main>
      </div>
      {palette ? <Palette onClose={() => setPalette(false)} /> : null}
      {bell ? <button type="button" className="ad-scrim" aria-label={t('Close', 'বন্ধ')} onClick={() => setBell(false)} /> : null}
    </div>
  );
};

export default AdminShell;
