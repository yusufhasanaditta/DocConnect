import { createContext, useContext, useMemo } from 'react';
import type { CareAction, CareView } from '../lib/careTypes';
import type { CareConnection } from '../lib/careClient';

export interface CareContextValue {
  view: CareView;
  mode: CareConnection['mode'];
  /** False only on a real server with nobody signed in. */
  signedIn: boolean;
  /** Runs an action and says in a toast why it failed. */
  act: (action: CareAction) => Promise<CareView | undefined>;
  auth: CareConnection['auth'];
  addStaff: CareConnection['addStaff'];
  addPatient: CareConnection['addPatient'];
  ask: CareConnection['ask'];
  findPhone: CareConnection['findPhone'];
  upload: CareConnection['upload'];
  fileUrl: CareConnection['fileUrl'];
}

export const CareContext = createContext<CareContextValue | null>(null);

export const useCare = () => {
  const value = useContext(CareContext);
  if (!value) throw new Error('useCare needs a CareProvider above it');
  return value;
};

export const useTaken = () => {
  const { view } = useCare();
  return useMemo(() => new Set(view.taken), [view.taken]);
};
