import { useSyncExternalStore } from 'react';
import { track } from '../lib/track';

/** The browser's own offer to put the app on the home screen. */
interface InstallEvent extends Event { prompt: () => Promise<void> }
let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (e: InstallEvent | null) => { offer = e; listeners.forEach((l) => l()); };
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); set(e as InstallEvent); });
window.addEventListener('appinstalled', () => { set(null); track({ e: 'installed' }); });
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Undefined where the browser cannot install, or already has. */
export const useInstall = () => {
  const ready = useSyncExternalStore(subscribe, () => offer);
  return ready ? async () => { await ready.prompt(); set(null); } : undefined;
};
