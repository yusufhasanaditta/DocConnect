import { useMemo } from 'react';
import { careDoctor } from '../data/careData';
import { useAppState } from '../context/AppStateContext';
import { useCare } from '../context/careContext';
import { dhakaDate, plusDays } from '../lib/careSlots';
import { JOB_STAGE, REFERRAL_STEP } from '../lib/careStatus';
import { ORDER_STATUS, TRIP_STATUS } from '../lib/clinicText';
import { testOf } from '../lib/labRules';
import { useNow } from './useNow';
import { useLang } from './usePrefs';

export type WorkKind = 'job' | 'referral' | 'report' | 'safety' | 'order' | 'trip' | 'invite' | 'sms' | 'message';
export interface WorkNotice { id: string; kind: WorkKind; title: string; note: string; to: string; at: number }

/** What a doctor, a hospital or its staff should hear about, worked out from
 *  the records they may see. Each opens the very thing it is about. Which ones
 *  were read is kept on this device, by id only. */
export const useWorkNotices = (side: 'doctor' | 'hospital' | 'staff') => {
  const { view } = useCare();
  const { t, p, day } = useLang();
  const { state, update } = useAppState();
  const today = dhakaDate(useNow());
  const key = side === 'doctor' ? 'readNotifications' : 'hospitalReadNotifications';
  const list = useMemo(() => {
    const out: WorkNotice[] = [];
    const me = view.me.id;
    const doctor = (id: string) => p(careDoctor(id)?.name ?? ['A doctor', 'একজন ডাক্তার']);
    const desk = side === 'hospital' ? '/hospital/clinic' : '/desk';
    if (side === 'doctor') {
      for (const r of view.referrals) {
        const last = r.steps.at(-1)!;
        if (r.toId === me && last.step === 'sent') out.push({ id: `ref-${r.id}-sent`, kind: 'referral', title: t('A patient was referred to you', 'আপনার কাছে রোগী পাঠানো হয়েছে'), note: doctor(r.fromId), to: `/app/referrals/${r.id}`, at: last.at });
        if (r.fromId === me && last.step !== 'sent') out.push({ id: `ref-${r.id}-${last.step}`, kind: 'referral', title: `${t('Your referral', 'আপনার রেফারেল')}: ${p(REFERRAL_STEP[last.step])}`, note: doctor(r.toId), to: `/app/referrals/${r.id}`, at: last.at });
        const said = r.says?.at(-1);
        if (said && said.from !== me) out.push({ id: `say-${r.id}-${said.at}`, kind: 'message', title: t('Message about a referral', 'রেফারেল নিয়ে বার্তা'), note: said.text, to: `/app/referrals/${r.id}`, at: said.at });
      }
      for (const a of view.applies) {
        const last = a.log.at(-1)!;
        if (a.stage !== 'Applied' && a.stage !== 'Withdrawn') out.push({ id: `app-${a.id}-${last.at}`, kind: 'job', title: `${a.jobTitle}: ${p(JOB_STAGE[a.stage].label)}`, note: a.stage === 'Interview' && a.interview ? `${a.place}, ${day(a.interview.date)}` : a.place, to: `/app/applications/${a.id}`, at: last.at });
        const said = a.says.at(-1);
        if (said?.from === 'place') out.push({ id: `say-${a.id}-${said.at}`, kind: 'message', title: a.place, note: said.text, to: `/app/applications/${a.id}`, at: said.at });
      }
      for (const l of view.labs) if (l.doctorId === me && l.status === 'ready' && !l.seen) out.push({ id: `lab-${l.id}-${l.readyAt}`, kind: 'report', title: t('Report ready', 'রিপোর্ট তৈরি'), note: `${l.patientName}, ${p(testOf(l).name)}`, to: `/app/labs#${l.id}`, at: l.readyAt });
      for (const o of view.orgs) if (o.invites.includes(me)) out.push({ id: `inv-${o.id}`, kind: 'invite', title: t(`${o.name} invites you to sit there`, `${o.name} আপনাকে বসতে ডাকছে`), note: t('Accept or say no', 'হ্যাঁ বা না বলুন'), to: '/app/chambers', at: o.since });
      for (const a of view.alerts) if (a.doctorId === me && a.status !== 'open') out.push({ id: `sos-${a.id}-${a.status}`, kind: 'safety', title: a.status === 'coming' ? t('The hospital is sending help', 'হাসপাতাল সাহায্য পাঠাচ্ছে') : t('Safety alert closed', 'নিরাপত্তা সতর্কতা শেষ'), note: a.place, to: '/app/safety', at: a.at });
    } else {
      const orgId = view.post?.orgId ?? me;
      const has = (area: string) => view.post?.areas.some((a) => a === area) ?? false;
      for (const a of view.alerts) if (a.status !== 'closed') out.push({ id: `sos-${a.id}`, kind: 'safety', title: t('A doctor needs help now', 'একজন ডাক্তারের এখনই সাহায্য দরকার'), note: `${doctor(a.doctorId)}, ${a.place}`, to: side === 'hospital' ? '/hospital/live' : desk, at: a.at });
      if (side === 'hospital') {
        for (const a of view.applies) if (a.orgId === orgId && a.stage !== 'Withdrawn') {
          if (a.stage === 'Applied') out.push({ id: `app-${a.id}`, kind: 'job', title: t('New application', 'নতুন আবেদন'), note: `${a.name}, ${a.jobTitle}`, to: `/hospital/applicants/${a.id}`, at: a.at });
          if (a.interview?.date === today && a.stage === 'Interview') out.push({ id: `meet-${a.id}-${today}`, kind: 'job', title: t('Interview today', 'আজ সাক্ষাৎকার'), note: `${a.name}, ${a.jobTitle}`, to: `/hospital/applicants/${a.id}`, at: Date.parse(`${today}T00:00+06:00`) });
          const said = a.says.at(-1);
          if (said?.from === 'doctor') out.push({ id: `say-${a.id}-${said.at}`, kind: 'message', title: a.name, note: said.text, to: `/hospital/applicants/${a.id}`, at: said.at });
        }
        for (const j of view.jobs) if (j.orgId === orgId && j.state === 'Active' && j.deadline && j.deadline >= today && j.deadline <= plusDays(today, 3)) out.push({ id: `end-${j.id}-${j.deadline}`, kind: 'job', title: t('A job closes soon', 'চাকরির সময় শেষ হচ্ছে'), note: `${j.title}, ${day(j.deadline)}`, to: `/hospital/jobs/${j.id}`, at: Date.parse(`${today}T00:00+06:00`) });
      }
      if (has('lab') || has('sign')) for (const l of view.labs) if (l.orgId === orgId && ((has('sign') && l.status === 'entered') || (l.urgent && l.status !== 'ready'))) out.push({ id: `lab-${l.id}-${l.status}`, kind: 'report', title: l.status === 'entered' ? t('A result needs a signature', 'একটি ফলাফলে সই দরকার') : t('Urgent test', 'জরুরি পরীক্ষা'), note: `${l.code}, ${p(testOf(l).name)}`, to: `${desk}/lab#${l.id}`, at: l.log?.at(-1)?.at ?? l.at });
      if (has('pharmacy')) for (const o of view.orders) if (o.orgId === orgId && o.status === 'placed') out.push({ id: `ord-${o.id}`, kind: 'order', title: t('Medicine order', 'ওষুধের অর্ডার'), note: `${o.patientName}, ${p(ORDER_STATUS[o.status].label)}`, to: `${desk}/pharmacy#${o.id}`, at: o.at });
      if (has('ambulance')) for (const x of view.trips) if (x.orgId === orgId && x.status === 'asked') out.push({ id: `trip-${x.id}`, kind: 'trip', title: t('An ambulance is asked for', 'অ্যাম্বুলেন্স চাওয়া হয়েছে'), note: `${x.pickup}, ${p(TRIP_STATUS[x.status].label)}`, to: `${desk}/ambulance#${x.id}`, at: x.at });
      if (has('desk') || has('setup')) for (const s of view.sms) if (s.orgId === orgId && s.status === 'failed') out.push({ id: `sms-${s.id}-${s.tries}`, kind: 'sms', title: t('A message did not go', 'একটি বার্তা যায়নি'), note: s.to, to: `${desk}/messages#${s.id}`, at: s.at });
    }
    return out.sort((a, b) => b.at - a.at);
  }, [view, side, today, t, p, day]);
  const read = state[key];
  const mark = (ids: string[]) => update((s) => ({ [key]: [...new Set([...s[key], ...ids])].slice(-500) }));
  return { list, isUnread: (id: string) => !read.includes(id), unread: list.filter((x) => !read.includes(x.id)).length, readOne: (id: string) => mark([id]), readAll: () => mark(list.map((x) => x.id)) };
};
