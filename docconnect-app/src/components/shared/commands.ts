import type { NavGroup } from './Sidebar';

/** One thing the search palette can open. */
export interface Command {
  id: string;
  label: string;
  note: string;
  to: string;
}

export const commandsFromNav = (nav: NavGroup[]): Command[] =>
  nav.flatMap((g) => g.items.map((i) => ({ id: i.to, label: i.label, note: 'Page', to: i.to })));
