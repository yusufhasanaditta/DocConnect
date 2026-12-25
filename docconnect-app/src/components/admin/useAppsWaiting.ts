import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useCare } from '../../context/careContext';

/** How many people wait for a yes. Asked again whenever the admin moves to
 *  another page, so a decision just made is counted. */
export const useAppsWaiting = () => {
  const { ask, mode } = useCare();
  const { pathname } = useLocation();
  const [waiting, setWaiting] = useState(0);
  useEffect(() => {
    if (mode !== 'server') return undefined;
    let live = true;
    ask<{ waiting: number }>('site', { type: 'apps.count' }).then((x) => { if (live) setWaiting(x.waiting); }, () => undefined);
    return () => { live = false; };
  }, [ask, mode, pathname]);
  return waiting;
};
