import { createContext, useContext } from 'react';
import type { AppState } from './appState';

export type Update = (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;

export const AppStateContext = createContext<{ state: AppState; update: Update } | null>(null);

export const useAppState = () => {
  const value = useContext(AppStateContext);
  if (!value) throw new Error('useAppState must be used inside AppStateProvider');
  return value;
};
