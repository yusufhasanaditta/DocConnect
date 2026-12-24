import { useState } from 'react';
import { DoorOpen, Plus } from 'lucide-react';
import { Chip, DoctorPhoto } from '../../components/care/CareBits';
import Sheet from '../../components/doctor/Sheet';
import { isClinic, jobsFor } from '../../components/ops/opsNav';
import Attendance from '../../components/ops/Attendance';
import OpsPage from '../../components/ops/OpsPage';
import RoomSheet from '../../components/ops/RoomSheet';
import StaffSheet from '../../components/ops/StaffSheet';
import { CARE_DOCTORS, SPECIALTIES, careDoctor } from '../../data/careData';
import { AREA_NAMES, JOBS, PLANS } from '../../data/plans';
import { useLang } from '../../hooks/usePrefs';
import { useOps } from '../../hooks/useOps';
import { isOff } from '../../lib/clinicCore';
import { dhakaDate } from '../../lib/careSlots';
import type { Chamber, Staff } from '../../lib/clinicTypes';

const People = () => {
  const { t, p, n, time, money, day } = useLang();
  const { view, act, org, post, chambers, visits, today } = useOps();
  const weekday = new Date(`${today}T00:00Z`).getUTCDay();
  const [room, setRoom] = useState<Chamber>();
  const [staff, setStaff] = useState<Staff | 'new'>();
  const [inviting, setInviting] = useState(false);
  const [leaving, setLeaving] = useState('');
  const team = view.staff.filter((x) => x.orgId === org.id);
  const cap = PLANS[org.plan];
  const others = CARE_DOCTORS.filter((d) => !org.doctors.includes(d.id) && !org.invites.includes(d.id));
  return (
    <OpsPage title={t('People', 'কর্মী ও ডাক্তার')} note={t(`${team.filter((x) => x.active).length} of ${cap.staff} staff, ${org.doctors.length} of ${cap.doctors} doctors on your plan`, `প্ল্যানে ${n(cap.staff)} জনের মধ্যে ${n(team.filter((x) => x.active).length)} জন কর্মী, ${n(cap.doctors)} জনের মধ্যে ${n(org.doctors.length)} জন ডাক্তার`)}>
      <div className="ops-split">
        {isClinic(org) ? <section className="c-form">
          <div className="c-head"><h2>{t('Doctors', 'ডাক্তার')}</h2><button type="button" className="c-btn c-btn--soft" onClick={() => setInviting(true)}><Plus size={17} aria-hidden="true" /> {t('Invite', 'আমন্ত্রণ')}</button></div>
          <ul className="ops-list">
            {org.doctors.map((id) => { const d = careDoctor(id)!; const c = chambers.find((x) => x.doctorId === id); const seen = visits.filter((v) => v.doctorId === id && v.status === 'done').length; const here = visits.filter((v) => v.doctorId === id).length; return <li key={id}><DoctorPhoto doctor={d} size={42} /><div className="grow"><strong>{p(d.name)}</strong><small>{p(SPECIALTIES[d.specialty])}</small><small>{c?.open ? `${time(c.start)} ${t('to', 'থেকে')} ${time(c.end)}, ${money(c.fee)}` : t('Has not opened hours yet', 'এখনো সময় খোলেননি')}</small><small>{c?.leave.includes(today) ? t('On leave today', 'আজ ছুটিতে') : [c?.room, c?.open && c.days.includes(weekday) ? t(`seen ${seen} of ${here} today`, `আজ ${n(here)} জনের ${n(seen)} জন দেখা`) : t('not sitting today', 'আজ বসেন না')].filter(Boolean).join(', ')}</small></div>{c ? <button type="button" className="c-btn c-btn--soft" onClick={() => setRoom(c)}><DoorOpen size={17} aria-hidden="true" /> {t('Room and hours', 'রুম ও সময়')}</button> : null}{org.ownerId === id ? <Chip tone="now" label={t('Owner', 'মালিক')} /> : <button type="button" className="c-btn c-btn--quiet" onClick={() => setLeaving(id)}>{t('Remove', 'সরান')}</button>}</li>; })}
            {org.invites.map((id) => <li key={id}><div className="grow"><strong>{p(careDoctor(id)!.name)}</strong></div><Chip tone="busy" label={t('Waiting for an answer', 'উত্তরের অপেক্ষায়')} /></li>)}
          </ul>
          {org.past?.length ? <details><summary>{t('Earlier doctors and answers', 'আগের ডাক্তার ও উত্তর')}</summary><ul className="ops-list">{org.past.map((x) => <li key={`${x.doctorId}${x.at}`}><div className="grow"><strong>{p(careDoctor(x.doctorId)!.name)}</strong><small>{day(dhakaDate(x.at))}</small></div><Chip tone="off" label={{ left: t('Left', 'চলে গেছেন'), declined: t('Said no', 'রাজি হননি'), removed: t('Removed', 'সরানো হয়েছে') }[x.how]} /></li>)}</ul></details> : null}
        </section> : null}
        <section className="c-form">
          <div className="c-head"><h2>{t('Staff', 'কর্মী')}</h2><button type="button" className="c-btn c-btn--soft" onClick={() => setStaff('new')}><Plus size={17} aria-hidden="true" /> {t('Add', 'যোগ')}</button></div>
          <ul className="ops-list">
            {team.map((x) => <li key={x.id}><div className="grow"><strong>{x.name}</strong><small>{x.main ? t('Main owner', 'প্রধান মালিক') : jobsFor(org, true).includes(x.job) ? p(JOBS[x.job].name) : t('Part switched off', 'অংশটি বন্ধ')}, {x.username}{x.phone ? `, ${n(x.phone)}` : ''}</small><small>{x.areas.filter((a) => !isOff(org, a)).map((a) => p(AREA_NAMES[a])).join(', ')}</small></div>{x.active ? null : <Chip tone="off" label={t('No access', 'প্রবেশ নেই')} />}{x.id === view.me.id ? <Chip tone="now" label={t('You', 'আপনি')} /> : x.main || (x.job === 'admin' && !post.main) ? null : <button type="button" className="c-btn c-btn--soft" onClick={() => setStaff(x)}>{t('Access', 'অনুমতি')}</button>}</li>)}
          </ul>
          <Attendance />
        </section>
      </div>
      {room ? <RoomSheet chamber={room} onClose={() => setRoom(undefined)} /> : null}
      {staff ? <StaffSheet staff={staff === 'new' ? undefined : staff} onClose={() => setStaff(undefined)} /> : null}
      {inviting ? <Sheet title={t('Invite a doctor', 'ডাক্তারকে আমন্ত্রণ')} onClose={() => setInviting(false)}><div className="found">{others.map((d) => <button key={d.id} type="button" onClick={async () => { if (await act({ type: 'org.invite', doctorId: d.id })) setInviting(false); }}><span><strong>{p(d.name)}</strong><small>{p(SPECIALTIES[d.specialty])}</small></span><Plus size={18} aria-hidden="true" /></button>)}</div></Sheet> : null}
      {leaving ? (
        <Sheet title={t('Remove this doctor?', 'ডাক্তারকে সরাবেন?')} onClose={() => setLeaving('')} footer={<div className="two-col"><button type="button" className="c-btn c-btn--soft" onClick={() => setLeaving('')}>{t('Keep', 'রাখুন')}</button><button type="button" className="c-btn c-btn--danger" onClick={() => { act({ type: 'org.drop', doctorId: leaving }); setLeaving(''); }}>{t('Remove', 'সরান')}</button></div>}>
          <p className="c-body">{t('Booking with them here stops. Visits and prescriptions already made stay.', 'এখানে তাঁর বুকিং বন্ধ হবে। আগের ভিজিট ও প্রেসক্রিপশন থাকবে।')}</p>
        </Sheet>
      ) : null}
    </OpsPage>
  );
};

export default People;
