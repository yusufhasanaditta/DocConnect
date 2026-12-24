import { itemDrug } from '../../lib/medicine';
import { useEffect, useRef } from 'react';
import { drugName } from '../../data/drugs';
import { useMedicine } from '../../hooks/useMedicine';
import { useLang } from '../../hooks/usePrefs';

const RECENT_MS = 10 * 60_000;

/** Rings at each medicine time while the patient app is open in any tab. */
const MedicineBell = () => {
  const { doses, now } = useMedicine();
  const { t } = useLang();
  const rung = useRef(new Set<string>());
  useEffect(() => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    for (const d of doses) {
      const drug = itemDrug(d.item);
      if (!drug || d.state !== 'due' || now < d.at || now - d.at > RECENT_MS || rung.current.has(d.key)) continue;
      rung.current.add(d.key);
      // Same tag in every tab, so the browser shows one and not several.
      try { new Notification(t('Medicine time', 'ওষুধের সময়'), { body: `${drugName(drug)}, ${d.amount}`, tag: d.key, icon: '/favicon.svg' }); } catch { /* Some phones only allow this from a service worker. */ }
    }
  }, [doses, now, t]);
  return null;
};

export default MedicineBell;
