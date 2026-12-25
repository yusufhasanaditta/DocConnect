import { useMemo } from 'react';
import { careDoctor, careHospital } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { useLang } from '../../hooks/usePrefs';
import { useNow } from '../../hooks/useNow';
import { useToast } from '../../hooks/useToast';
import { dhakaDate } from '../../lib/careSlots';
import type { CareAction } from '../../lib/careTypes';
import { alertsOf } from './stats';

/** The platform's rows, names in the reader's language, and one way to run an
 *  action: a toast when it worked, and the reason when it did not. */
export const useAdmin = () => {
  const { view, act, mode, ask } = useCare();
  const lang = useLang();
  const show = useToast();
  const now = useNow();
  const { platform, tenants, medFixes, sms } = view;
  const { t, p } = lang;
  const orgName = (id: string) => {
    if (!id) return t('Private chamber', 'নিজস্ব চেম্বার');
    const org = tenants.find((o) => o.id === id);
    const known = careHospital(id);
    return known && (!org || org.name === known.name[0]) ? p(known.name) : org?.name ?? id;
  };
  const doctorName = (id: string) => { const d = careDoctor(id); return d ? p(d.name) : id; };
  const run = async (action: CareAction, said: string) => {
    const ok = Boolean(await act(action));
    if (ok) show(said);
    return ok;
  };
  const alerts = useMemo(() => alertsOf(platform, tenants, medFixes.filter((x) => x.status === 'waiting').length, sms.filter((x) => x.status === 'failed').length), [platform, tenants, medFixes, sms]);
  return { ...lang, platform, tenants, mode, ask, now, today: dhakaDate(now), orgName, doctorName, run, show, alerts };
};
