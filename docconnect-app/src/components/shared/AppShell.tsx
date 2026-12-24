import { useEffect, useState, type ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { EmptyState } from '../doctor/Primitives';
import CommandPalette from './CommandPalette';
import type { Command } from './commands';
import { useHasSidebar, useIsDesktop } from '../../hooks/useMediaQuery';
import { useLang } from '../../hooks/usePrefs';
import type { NavGroup } from './Sidebar';
import '../../styles/app.css';

interface AppShellProps {
  className?: string;
  nav: NavGroup[];
  commands: Command[];
  /** Screens with their own bar at the bottom edge, where tabs would double up. */
  ownBottomBar: RegExp[];
  sidebar: (openSearch: () => void) => ReactNode;
  tabBar: (openSearch: () => void) => ReactNode;
  /** The conversation list, shown beside the open chat on a desktop. */
  inbox: ReactNode;
  children: ReactNode;
}

const INBOX = /^\/(app|hospital)\/(messages|chat\/[^/]+)$/;

/** The frame both apps share: bottom tabs on a phone, a sidebar from tablet
 *  width up, and an inbox that splits in two on a desktop. */
const AppShell = ({ className = '', nav, commands, ownBottomBar, sidebar, tabBar, inbox, children }: AppShellProps) => {
  const { pathname, hash, key } = useLocation();
  const isBack = useNavigationType() === 'POP' && key !== 'default';
  const path = pathname.replace(/\/$/, '');
  const { t } = useLang();
  const hasSidebar = useHasSidebar();
  const isDesktop = useIsDesktop();
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearching((v) => !v);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // A link to one row of a list, such as /app/labs#id, brings that row into view.
  useEffect(() => {
    if (!hash) return;
    const row = document.getElementById(decodeURIComponent(hash.slice(1)));
    row?.scrollIntoView({ block: 'center' });
    row?.classList.add('is-found');
    return () => row?.classList.remove('is-found');
  }, [hash, pathname]);

  const isRoot = nav.some((g) => g.items.some((i) => i.to === path));
  const split = isDesktop && INBOX.test(path);

  return (
    <div className={`doctor-app ${className}${isRoot ? ' is-root' : ''}`}>
      {hasSidebar && sidebar(() => setSearching(true))}
      {split ? (
        <main className="route-view inbox-split" key="inbox">
          <div className="inbox-list">{inbox}</div>
          <div className="inbox-chat" key={pathname}>
            {path.endsWith('/messages')
              ? <EmptyState icon={<MessageCircle size={26} />} title={t('Choose a conversation', 'একটি কথোপকথন বেছে নিন')} note={t('Pick someone on the left, or start a new message.', 'বাম দিক থেকে কাউকে বেছে নিন।')} />
              : children}
          </div>
        </main>
      ) : (
        /* Keyed on the path so every navigation remounts and replays the
           entrance, sliding in from the side the person is moving toward. */
        <main className={`route-view${isRoot ? '' : isBack ? ' route-view--back' : ' route-view--forward'}`} key={pathname}>
          {children}
        </main>
      )}
      {!hasSidebar && !ownBottomBar.some((r) => r.test(path)) && tabBar(() => setSearching(true))}
      {searching && <CommandPalette commands={commands} onClose={() => setSearching(false)} />}
    </div>
  );
};

export default AppShell;
