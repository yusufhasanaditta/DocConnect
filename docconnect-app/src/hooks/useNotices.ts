import { useMemo } from 'react';
import { careDoctor } from '../data/careData';
import { drugName, drugOf } from '../data/drugs';
import { labTest } from '../data/labTests';
import { useCare } from '../context/careContext';
import { ORDER_STATUS, TRIP_STATUS } from '../lib/clinicText';
import { dhakaDate, plusDays } from '../lib/careSlots';
import { activeItems } from '../lib/medicine';
import { useMedicine } from './useMedicine';
import { useLang } from './usePrefs';

export interface Notice { id: string; kind: 'turn' | 'medicine' | 'report' | 'rx' | 'message' | 'order' | 'trip' | 'blood' | 'refill'; title: string; note: string; to: string; at: number }

/** Everything worth telling a patient, worked out from what they already have,
 *  so nothing has to be stored or marked. Newest first, urgent on top. */
export const useNotices = (): Notice[] => {
  const { view } = useCare();
  const { doses, today } = useMedicine();
  const { t, p, n, time } = useLang();
  return useMemo(() => {
    const out: Notice[] = [];
    const doctor = (id: string) => p(careDoctor(id)?.name ?? ['', '']);
    for (const v of view.visits) {
      if (v.status === 'serving') out.push({ id: `turn-${v.id}`, kind: 'turn', title: t('It is your turn', 'এখন আপনার পালা'), note: `${doctor(v.doctorId)}, ${t('serial', 'সিরিয়াল')} ${n(v.serial)}`, to: `/care/visits/${v.id}`, at: Number.MAX_SAFE_INTEGER });
    }
    for (const d of doses) if (d.state === 'due') out.push({ id: d.key, kind: 'medicine', title: t('Medicine time', 'ওষুধের সময়'), note: `${drugName(drugOf(d.item.drugId)!)}, ${time(d.time)}`, to: '/care/health', at: d.at });
    // Two days is enough to reach a pharmacy before the strip is empty.
    for (const x of activeItems(view.rxs, today)) if (x.item.days > 7 && x.last <= plusDays(today, 2)) out.push({ id: `refill-${x.rx.id}-${x.item.drugId}`, kind: 'refill', title: t('Medicine running out', 'ওষুধ শেষ হয়ে আসছে'), note: `${drugName(drugOf(x.item.drugId)!)}, ${x.last === today ? t('last day today', 'আজ শেষ দিন') : t('ends in a day or two', 'এক-দুই দিনে শেষ')}`, to: `/care/rx/${x.rx.id}`, at: Date.parse(`${dhakaDate(x.rx.at)}T00:00+06:00`) });
    for (const l of view.labs) if (l.status === 'ready') out.push({ id: l.id, kind: 'report', title: t('Lab report ready', 'ল্যাব রিপোর্ট তৈরি'), note: p(labTest(l.testId)!.name), to: `/care/report/${l.id}`, at: l.readyAt });
    for (const r of view.rxs) out.push({ id: r.id, kind: 'rx', title: t('Prescription saved', 'প্রেসক্রিপশন এসেছে'), note: doctor(r.doctorId), to: `/care/rx/${r.id}`, at: r.at });
    for (const o of view.orders) if (o.status !== 'cancelled') out.push({ id: o.id, kind: 'order', title: t('Medicine order', 'ওষুধের অর্ডার'), note: p(ORDER_STATUS[o.status].label), to: `/care/rx/${o.rxId}`, at: o.at });
    for (const x of view.trips) if (x.status !== 'done' && x.status !== 'cancelled') out.push({ id: x.id, kind: 'trip', title: t('Ambulance', 'অ্যাম্বুলেন্স'), note: p(TRIP_STATUS[x.status].label), to: '/care/ambulance', at: x.since });
    for (const b of view.bloodAsks) if (b.fromId === view.me.id ? b.status !== 'asked' : b.status === 'asked') out.push({ id: b.id, kind: 'blood', title: b.fromId === view.me.id ? (b.status === 'yes' ? t('A donor said yes', 'একজন দাতা রাজি') : t('A donor cannot come', 'দাতা আসতে পারছেন না')) : t('Someone needs your blood', 'কারও আপনার রক্ত দরকার'), note: b.place, to: '/care/blood', at: b.at });
    const last = new Map(view.messages.map((m) => [m.doctorId, m]));
    for (const m of last.values()) if (m.from === 'doctor') out.push({ id: m.id, kind: 'message', title: doctor(m.doctorId), note: m.text, to: '/care/notes', at: m.at });
    return out.sort((a, b) => b.at - a.at);
  }, [view, doses, today, t, p, n, time]);
};
