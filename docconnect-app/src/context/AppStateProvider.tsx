import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppStateContext, type Update } from './AppStateContext';
import { STORAGE_KEY, parseState } from './appState';

const read = () => {
  try {
    return parseState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return parseState(null); // Storage blocked: the app still works for the session.
  }
};

const AppStateProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState(read);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* Private mode or quota: keep the in-memory state. */
    }
  }, [state]);

  // A doctor tab and a hospital tab open side by side stay in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState(parseState(e.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = useCallback<Update>(
    (patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })),
    []
  );

  const value = useMemo(() => ({ state, update }), [state, update]);
  return <AppStateContext value={value}>{children}</AppStateContext>;
};

export default AppStateProvider;
