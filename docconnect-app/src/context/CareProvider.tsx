import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import PasswordGate from '../components/account/PasswordGate';
import RouteSkeleton from '../components/shared/RouteSkeleton';
import { useLang } from '../hooks/usePrefs';
import { useToast } from '../hooks/useToast';
import { connect, type CareConnection } from '../lib/careClient';
import { viewFor } from '../lib/careEngine';
import { errorText } from '../lib/careErrors';
import { seedState } from '../lib/careDemo';
import type { CareAction, CareView, Role } from '../lib/careTypes';
import { CareContext } from './careContext';

/** Shown to someone signed out of a real server: public facts, nothing owned. */
const signedOutView = (side: Role): CareView => ({
  ...viewFor(seedState(Date.now()), { id: '', role: side, name: '' }), visits: [], messages: [], referrals: [], alerts: [],
});

const CareProvider = ({ side, children }: { side: Role; children: ReactNode }) => {
  const { p } = useLang();
  const toast = useToast();
  const [connection, setConnection] = useState<CareConnection>();
  const [view, setView] = useState<CareView | null>(null);

  useEffect(() => {
    let gone = false;
    let open: CareConnection | undefined;
    connect(side, (v) => { if (!gone) setView(v); }).then((c) => {
      if (gone) { c.close(); return; }
      open = c;
      setView(c.view);
      setConnection(c);
    });
    return () => { gone = true; open?.close(); };
  }, [side]);

  const act = useCallback(async (action: CareAction) => {
    try {
      return await connection?.act(action);
    } catch (e) {
      toast(p(errorText(e)));
      return undefined;
    }
  }, [connection, toast, p]);
  const auth = useCallback<CareConnection['auth']>(async (path, body) => connection?.auth(path, body) ?? null, [connection]);

  const value = useMemo(
    () => connection && {
      view: view ?? signedOutView(side), mode: connection.mode, signedIn: view !== null, act, auth,
      addStaff: connection.addStaff, addPatient: connection.addPatient, ask: connection.ask, findPhone: connection.findPhone, upload: connection.upload, fileUrl: connection.fileUrl,
    },
    [connection, view, side, act, auth]
  );
  return value ? <CareContext value={value}>{value.view.mustChange ? <PasswordGate /> : children}</CareContext> : <RouteSkeleton />;
};

export default CareProvider;
