import { useMemo, useState } from 'react';
import { Choice } from '../../components/admin/Bits';
import ConfirmDialog, { type Ask } from '../../components/admin/ConfirmDialog';
import { DataTable, type Column } from '../../components/admin/DataTable';
import MonthGrid from '../../components/admin/MonthGrid';
import { lastDays, missedRate, STAGES, stageOf, type Stage } from '../../components/admin/stats';
import TimeChart from '../../components/admin/TimeChart';
import { PageHead, Panel, Pill } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { CARE_DOCTORS } from '../../data/careData';
import type { VisitRow } from '../../lib/platformView';

const LINE: Stage[] = ['pending', 'confirmed', 'completed', 'missed', 'cancelled'];

const Appointments = () => {
  const { t, p, n, money, day, time, dateOf, today, platform: x, tenants, orgName, doctorName, run } = useAdmin();
  const [org, setOrg] = useState('');
  const [doctor, setDoctor] = useState('');
  const [picked, setPicked] = useState(today);
  const [stage, setStage] = useState<Stage | ''>('');
  const [ask, setAsk] = useState<Ask | null>(null);
  const base = useMemo(() => x.visits.filter((v) => (!org || v.orgId === org) && (!doctor || v.doctorId === doctor)), [x.visits, org, doctor]);
  const counts = useMemo(() => { const m = new Map<string, number>(); for (const v of base) if (v.status !== 'cancelled') m.set(v.date, (m.get(v.date) ?? 0) + 1); return m; }, [base]);
  const onDay = base.filter((v) => !picked || v.date === picked);
  const rows = onDay.filter((v) => !stage || stageOf(v, today) === stage).sort((a, b) => (picked ? a.time.localeCompare(b.time) : `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)));
  const days = lastDays(today, 29).slice(0, 28);
  const came = days.map((d) => base.filter((v) => v.date === d && v.status === 'done').length);
  const missed = days.map((d) => base.filter((v) => v.date === d && stageOf(v, today) === 'missed').length);
  const cancel = (v: VisitRow) => setAsk({ title: t('Cancel this appointment?', 'এই অ্যাপয়েন্টমেন্ট বাতিল করবেন?'), body: `${v.name}, ${doctorName(v.doctorId)}, ${day(v.date)}, ${time(v.time)}`, yes: t('Cancel it', 'বাতিল করুন'), danger: true, reason: t('Why? This is kept in the log.', 'কেন? এটি লগে থাকবে।'), onYes: (why) => run({ type: 'admin.cancel', visitId: v.id, why }, t('Cancelled', 'বাতিল হয়েছে')) });
  const columns: Column<VisitRow>[] = [
    { key: 'when', header: t('When', 'কখন'), sortValue: (v) => `${v.date}${v.time}`, csv: (v) => `${v.date} ${v.time}`, render: (v) => <span className="dt-user"><span><b>{time(v.time)}</b><em>{day(v.date)}</em></span></span> },
    { key: 'name', header: t('Patient', 'রোগী'), grow: true, sortValue: (v) => v.name, render: (v) => <span className="dt-user"><span><b>{v.name}</b><em>{t(`Serial ${v.serial}`, `সিরিয়াল ${n(v.serial)}`)}{v.mode === 'video' ? `, ${t('video', 'ভিডিও')}` : ''}</em></span></span> },
    { key: 'doctor', header: t('Doctor', 'ডাক্তার'), sortValue: (v) => doctorName(v.doctorId), render: (v) => <span className="dt-user"><span><b>{doctorName(v.doctorId)}</b><em>{orgName(v.orgId)}</em></span></span> },
    { key: 'fee', header: t('Fee', 'ফি'), align: 'right', sortValue: (v) => v.fee, render: (v) => money(v.fee) },
    { key: 'stage', header: t('Status', 'অবস্থা'), sortValue: (v) => LINE.indexOf(stageOf(v, today)), csv: (v) => STAGES[stageOf(v, today)].name[0], render: (v) => { const s = STAGES[stageOf(v, today)]; return <Pill tone={s.tone}>{p(s.name)}</Pill>; } },
    { key: 'action', header: t('Action', 'কাজ'), align: 'right', isAction: true, render: (v) => (v.status === 'booked' && v.date >= today ? <button type="button" className="ad-btn ad-btn--danger" onClick={() => cancel(v)}>{t('Cancel', 'বাতিল')}<span className="sr-only"> {v.name}</span></button> : null) },
  ];
  return (
    <div className="ad-page">
      <PageHead title={t('Appointments', 'অ্যাপয়েন্টমেন্ট')} subtitle={picked ? dateOf(picked, { weekday: 'long', day: 'numeric', month: 'long' }) : t('Every day', 'সব দিন')} actions={picked ? <button type="button" className="ad-btn" onClick={() => setPicked('')}>{t('Show every day', 'সব দিন দেখুন')}</button> : <button type="button" className="ad-btn" onClick={() => setPicked(today)}>{t('Only today', 'শুধু আজ')}</button>} />
      <div className="ad-toolbar">
        <Choice label={t('Hospital', 'হাসপাতাল')} value={org} onChange={setOrg} options={[['', t('Every hospital', 'সব হাসপাতাল')], ...tenants.filter((o) => o.doctors).map((o): [string, string] => [o.id, orgName(o.id)])]} />
        <Choice label={t('Doctor', 'ডাক্তার')} value={doctor} onChange={setDoctor} options={[['', t('Every doctor', 'সব ডাক্তার')], ...CARE_DOCTORS.map((d): [string, string] => [d.id, p(d.name)])]} />
      </div>
      <div className="pipe" role="group" aria-label={t('Filter by status', 'অবস্থা দিয়ে বাছুন')}>
        {LINE.map((s) => <button key={s} type="button" className={`pipe-step pipe-step--${STAGES[s].tone}`} aria-pressed={stage === s} onClick={() => setStage(stage === s ? '' : s)}><b>{n(onDay.filter((v) => stageOf(v, today) === s).length)}</b>{p(STAGES[s].name)}</button>)}
      </div>
      <div className="ad-cols ad-cols--1-1">
        <Panel><MonthGrid counts={counts} picked={picked} onPick={setPicked} /></Panel>
        <Panel title={t('Came and did not come', 'এসেছেন ও আসেননি')}>
          <TimeChart kind="bars" height={230} labels={days.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} label={t('Patients who came or did not, each day', 'প্রতিদিন কতজন এসেছেন ও আসেননি')} series={[{ name: t('Came', 'এসেছেন'), data: came, color: 1 }, { name: t('Did not come', 'আসেননি'), data: missed, color: 2 }]} summary={t(`${missedRate(base, today)}% of past appointments were missed.`, `আগের অ্যাপয়েন্টমেন্টের ${n(missedRate(base, today))}% আসেননি।`)} />
        </Panel>
      </div>
      <Panel><DataTable key={`${picked}${stage}`} rows={rows} columns={columns} getId={(v) => v.id} searchKeys={(v) => `${v.name} ${doctorName(v.doctorId)} ${orgName(v.orgId)}`} csvName="appointments" emptyNote={t('No appointments for this choice. Pick another day or status.', 'এই বাছাইয়ে কোনো অ্যাপয়েন্টমেন্ট নেই। অন্য দিন বা অবস্থা বেছে নিন।')} /></Panel>
      {ask ? <ConfirmDialog ask={ask} onClose={() => setAsk(null)} /> : null}
    </div>
  );
};

export default Appointments;
