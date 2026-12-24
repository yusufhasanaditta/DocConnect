import { lazy, type ComponentType } from 'react';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** `lazy`, but a dropped connection gets a second and third try before the
 *  error screen shows. */
export const lazyPage = <P extends object>(load: () => Promise<{ default: ComponentType<P> }>) =>
  lazy(() => load().catch(() => wait(500).then(load)).catch(() => wait(1500).then(load)));
