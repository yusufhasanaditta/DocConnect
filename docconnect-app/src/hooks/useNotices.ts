import { testOf } from '../lib/labRules';
import { useMemo } from 'react';
import { careDoctor } from '../data/careData';
import { drugName } from '../data/drugs';
import { useCare } from '../context/careContext';
import { dueOf } from '../lib/bedRules';
import { ORDER_STATUS, TRIP_STATUS } from '../lib/clinicText';
import { dhakaDate, plusDays, slotTime } from '../lib/careSlots';
import { itemDrug, activeItems } from '../lib/medicine';
import { useMedicine } from './useMedicine';
import { useLang } from './usePrefs';

export interface Notice { id: string; kind: 'turn' | 'medicine' | 'report' | 'rx' | 'message' | 'order' | 'trip' | 'blood' | 'refill' | 'vaccine' | 'appt' | 'family' | 'stay' | 'token' | 'due'; title: string; note: string; to: string; at: number }

/** Everything worth telling a patient, worked out from what they already have,
 *  so nothing has to be stored or marked. Newest first, urgent on top. */
export const useNotices = (): Notice[] => {
  const { view } = useCare();
  const { doses, today } = useMedicine();
  const { t, p, n, time, day, money } = useLang();
  return useMemo(() => {
    const out: Notice[] = [];
    const doctor = (id: string) => p(careDoctor(id)?.name ?? ['', '']);
    for (const v of view.visits) {
      if (v.status === 'serving') out.push({ id: `turn-${v.id}`, kind: 'turn', title: t('It is your turn', 'এখন আপনার পালা'), note: `${doctor(v.doctorId)}, ${t('serial', 'সিরিয়াল')} ${n(v.serial)}`, to: `/care/visits/${v.id}`, at: Number.MAX_SAFE_INTEGER });
    }
    const tomorrow = plusDays(today, 1);
    for (const v of view.visits) if (v.status === 'booked' && (v.date === today || v.date === tomorrow)) out.push({ id: `appt-${v.id}`, kind: 'appt', title: v.date === today ? t('Doctor visit today', 'আজ ডাক্তার দেখানো') : t('Doctor visit tomorrow', 'কাল ডাক্তার দেখানো'), note: `${doctor(v.doctorId)}, ${time(v.time)}`, to: `/care/visits/${v.id}`, at: slotTime(v.date, v.time) });
    for (const x of view.vaccines) if (x.next && x.next <= plusDays(today, 14)) out.push({ id: `vac-${x.id}`, kind: 'vaccine', title: x.next < today ? t('Vaccine date has passed', 'টিকার তারিখ পেরিয়ে গেছে') : t('Vaccine coming up', 'টিকার সময় আসছে'), note: `${x.name}, ${day(x.next)}`, to: '/care/vaccines', at: Date.parse(`${plusDays(x.next, -14)}T00:00+06:00`) });
    for (const x of view.links) {
      if (x.status === 'asked' && x.toId === view.me.id) out.push({ id: `link-${x.id}`, kind: 'family', title: x.kind === 'desk' ? t('A clinic wants to link your record', 'একটি ক্লিনিক আপনার রেকর্ড যুক্ত করতে চায়') : t('Family request', 'পরিবারের অনুরোধ'), note: x.fromName, to: '/care/family', at: x.at });
      if (x.kind === 'family' && x.status === 'yes' && x.fromId === view.me.id) out.push({ id: `link-${x.id}`, kind: 'family', title: t('Family link accepted', 'পরিবারের অনুরোধ গৃহীত'), note: x.toName, to: '/care/family', at: x.at });
    }
    for (const x of view.stays) out.push({ id: `stay-${x.id}`, kind: 'stay', title: t('Admitted', 'ভর্তি'), note: `${view.wards.find((w) => w.id === x.wardId)?.name ?? ''}, ${t(`bed ${x.bed}`, `বেড ${n(x.bed)}`)}`, to: '/care', at: x.at });
    for (const x of view.tokens) if (x.status === 'serving') out.push({ id: `token-${x.id}`, kind: 'token', title: t(`Token ${x.no}: go to counter ${x.counter}`, `টোকেন ${n(x.no)}: ${n(x.counter)} নম্বর কাউন্টারে যান`), note: view.orgs.find((o) => o.id === x.orgId)?.name ?? '', to: '/care', at: x.calledAt || x.at });
    for (const b of view.bills) if (!b.void && dueOf(b) > 0) out.push({ id: `due-${b.id}`, kind: 'due', title: t(`${money(dueOf(b))} still to pay`, `${money(dueOf(b))} বাকি`), note: view.orgs.find((o) => o.id === b.orgId)?.name ?? '', to: `/care/costs?bill=${b.id}`, at: b.at });
    for (const d of doses) if (d.state === 'due') out.push({ id: d.key, kind: 'medicine', title: t('Medicine time', 'ওষুধের সময়'), note: `${drugName(itemDrug(d.item)!)}, ${time(d.time)}`, to: '/care/health', at: d.at });
    // Two days is enough to reach a pharmacy before the strip is empty.
    for (const x of activeItems(view.rxs, today)) if (x.item.days > 7 && x.last <= plusDays(today, 2)) out.push({ id: `refill-${x.rx.id}-${x.item.drugId}`, kind: 'refill', title: t('Medicine running out', 'ওষুধ শেষ হয়ে আসছে'), note: `${drugName(itemDrug(x.item)!)}, ${x.last === today ? t('last day today', 'আজ শেষ দিন') : t('ends in a day or two', 'এক-দুই দিনে শেষ')}`, to: `/care/rx/${x.rx.id}`, at: Date.parse(`${dhakaDate(x.rx.at)}T00:00+06:00`) });
    for (const l of view.labs) if (l.status === 'ready') out.push({ id: l.id, kind: 'report', title: t('Lab report ready', 'ল্যাব রিপোর্ট তৈরি'), note: p(testOf(l).name), to: `/care/report/${l.id}`, at: l.readyAt });
    for (const r of view.rxs) out.push({ id: r.id, kind: 'rx', title: t('Prescription saved', 'প্রেসক্রিপশন এসেছে'), note: doctor(r.doctorId), to: `/care/rx/${r.id}`, at: r.at });
    for (const o of view.orders) if (o.status !== 'cancelled') out.push({ id: o.id, kind: 'order', title: t('Medicine order', 'ওষুধের অর্ডার'), note: p(ORDER_STATUS[o.status].label), to: `/care/rx/${o.rxId}`, at: o.at });
    for (const x of view.trips) if (x.status !== 'done' && x.status !== 'cancelled') out.push({ id: x.id, kind: 'trip', title: t('Ambulance', 'অ্যাম্বুলেন্স'), note: p(TRIP_STATUS[x.status].label), to: '/care/ambulance', at: x.since });
    for (const b of view.bloodAsks) if (b.fromId === view.me.id ? b.status !== 'asked' : b.status === 'asked') out.push({ id: b.id, kind: 'blood', title: b.fromId === view.me.id ? (b.status === 'yes' ? t('A donor said yes', 'একজন দাতা রাজি') : t('A donor cannot come', 'দাতা আসতে পারছেন না')) : t('Someone needs your blood', 'কারও আপনার রক্ত দরকার'), note: b.place, to: '/care/blood', at: b.at });
    const last = new Map(view.messages.map((m) => [m.doctorId, m]));
    for (const m of last.values()) if (m.from === 'doctor') out.push({ id: m.id, kind: 'message', title: doctor(m.doctorId), note: m.text, to: '/care/notes', at: m.at });
    return out.sort((a, b) => b.at - a.at);
  }, [view, doses, today, t, p, n, time, day, money]);
};
