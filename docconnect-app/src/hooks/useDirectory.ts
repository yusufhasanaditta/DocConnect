import { useEffect, useState } from 'react';
import { loadDirectory, loadOne, type PublicDirectory } from '../lib/places';

/** The whole list, or with a path only what that one page needs. */
export const useDirectory = (path?: string) => {
  const [state, setState] = useState<{ path?: string; data?: PublicDirectory; failed: boolean; isDone: boolean }>({ failed: false, isDone: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    (path ? loadOne(path) : loadDirectory()).then((data) => { if (live) setState({ path, data, failed: false, isDone: true }); }, () => { if (live) setState({ path, failed: true, isDone: true }); });
    return () => { live = false; };
  }, [path, attempt]);
  const own = state.path === path ? state : { data: undefined, failed: false, isDone: false };
  return { data: own.data, failed: own.failed, isDone: own.isDone, retry: () => { setState({ failed: false, isDone: false }); setAttempt((n) => n + 1); } };
};
