import { itemDrug } from '../../lib/medicine';
import { useEffect, useRef } from 'react';
import { drugName } from '../../data/drugs';
import { useMedicine } from '../../hooks/useMedicine';
import { careDoctor } from '../../data/careData';
import { useCare } from '../../context/careContext';
import { slotTime } from '../../lib/careSlots';
import { useLang } from '../../hooks/usePrefs';

const BEFORE_VISIT_MS = 2 * 3_600_000;
const RECENT_MS = 10 * 60_000;

/** Rings at each medicine time, and two hours before a visit, while the patient app is open in any tab. */
const MedicineBell = () => {
  const { doses, now } = useMedicine();
  const { t, p, time } = useLang();
  const { view } = useCare();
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
    for (const v of view.visits) {
      const at = slotTime(v.date, v.time) - BEFORE_VISIT_MS;
      if (v.status !== 'booked' || now < at || now - at > RECENT_MS || rung.current.has(v.id)) continue;
      rung.current.add(v.id);
      try { new Notification(t('Doctor visit in two hours', 'দুই ঘণ্টা পর ডাক্তার দেখানো'), { body: `${p(careDoctor(v.doctorId)?.name ?? ['', ''])}, ${time(v.time)}`, tag: v.id, icon: '/favicon.svg' }); } catch { /* As above. */ }
    }
  }, [doses, now, t, p, time, view.visits]);
  return null;
};

export default MedicineBell;
