import { useCallback, useEffect, useState } from 'react';
import { errorText } from '../../lib/careErrors';
import { CareError } from '../../lib/careEngine';
import { useAdmin } from './useAdmin';

/** One report from the site part of the server, and a way to change something
 *  in it. Every change answers with the fresh report, so nothing goes stale. */
export const useSite = <T,>(body: { type: string } & Record<string, unknown>) => {
  const { ask, show, lang } = useAdmin();
  const key = JSON.stringify(body);
  const [state, setState] = useState<{ data?: T; error?: unknown; key?: string }>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    ask<T>('site', JSON.parse(key) as object).then((data) => { if (live) setState({ data, key }); }, (error: unknown) => { if (live) setState({ error, key }); });
    return () => { live = false; };
  }, [ask, key, attempt]);
  /** True answers keep the page; a refusal is said out loud. */
  const send = useCallback(async (change: { type: string } & Record<string, unknown>, said: string): Promise<T | undefined> => {
    try {
      const data = await ask<T>('site', change);
      setState({ data, key });
      show(said);
      return data;
    } catch (x) { show(errorText(x)[lang === 'bn' ? 1 : 0]); return undefined; }
  }, [ask, key, lang, show]);
  return { data: state.data, isOld: state.key !== key, isOffline: state.error instanceof CareError && state.error.code === 'offline', error: state.error, send, retry: () => { setState({}); setAttempt((n) => n + 1); } };
};
