import { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { Choice } from '../../components/admin/Bits';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { STAGES, stageOf } from '../../components/admin/stats';
import { Drawer, KeyVal, PageHead, Panel, Pill, StatCard } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useCare } from '../../context/careContext';
import { dhakaDate, plusDays } from '../../lib/careSlots';
import type { PatientRow, VisitRow } from '../../lib/platformView';

const Patients = () => {
  const { act } = useCare();
  const { t, p, n, money, day, dateOf, time, today, platform: x, tenants, orgName, doctorName } = useAdmin();
  const [org, setOrg] = useState('');
  const [open, setOpen] = useState<PatientRow | null>(null);
  const visits = useMemo(() => {
    const m = new Map<string, VisitRow[]>();
    for (const v of x.visits) { const old = m.get(v.who); if (old) old.push(v); else m.set(v.who, [v]); }
    for (const list of m.values()) list.sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
    return m;
  }, [x.visits]);
  const of = (q: PatientRow) => visits.get(q.id) ?? [];
  const last = (q: PatientRow) => of(q).find((v) => v.date <= today && v.status === 'done')?.date ?? '';
  const show = (q: PatientRow) => { setOpen(q); void act({ type: 'admin.opened', patientId: q.id }); };
  const rows = x.patients.filter((q) => !org || q.orgs.includes(org)).sort((a, b) => b.since - a.since);
  const columns: Column<PatientRow>[] = [
    { key: 'name', header: t('Patient', 'রোগী'), grow: true, sortValue: (q) => q.name, render: (q) => <span className="dt-user"><span><b>{q.name}</b><em>{q.phone || t('No number given', 'নম্বর নেই')}</em></span></span> },
    { key: 'account', header: t('Account', 'অ্যাকাউন্ট'), sortValue: (q) => Number(q.hasAccount), render: (q) => (q.hasAccount ? t('Has the app', 'অ্যাপ আছে') : t('Desk card only', 'শুধু ডেস্কের কার্ড')) },
    { key: 'visits', header: t('Appointments', 'অ্যাপয়েন্টমেন্ট'), align: 'right', sortValue: (q) => of(q).length, render: (q) => n(of(q).length) },
    { key: 'last', header: t('Last seen', 'শেষ দেখা'), sortValue: last, render: (q) => (last(q) ? day(last(q)) : t('Not yet', 'এখনো না')) },
    { key: 'orgs', header: t('Where', 'কোথায়'), sortValue: (q) => q.orgs.length, render: (q) => (q.orgs.length ? q.orgs.map(orgName).join(', ') : t('Private chamber', 'নিজস্ব চেম্বার')) },
  ];
  const history = open ? of(open) : [];
  return (
    <div className="ad-page">
      <PageHead title={t('Patients', 'রোগী')} subtitle={t('Names and appointments only. Illness, prescriptions and reports never reach this console.', 'শুধু নাম ও অ্যাপয়েন্টমেন্ট। রোগ, প্রেসক্রিপশন বা রিপোর্ট এখানে কখনো আসে না।')} />
      <div className="ad-grid ad-grid--stats">
        <StatCard label={t('Patients', 'রোগী')} value={n(x.patients.length)} tint="green" />
        <StatCard label={t('New in 7 days', '৭ দিনে নতুন')} value={n(x.patients.filter((q) => dhakaDate(q.since) > plusDays(today, -7)).length)} tint="blue" />
        <StatCard label={t('Came more than once', 'একাধিকবার এসেছেন')} value={n(x.patients.filter((q) => of(q).length > 1).length)} tint="orange" />
        <StatCard label={t('Have the app', 'অ্যাপ আছে')} value={n(x.patients.filter((q) => q.hasAccount).length)} tint="violet" />
      </div>
      <Panel>
        <DataTable rows={rows} columns={columns} getId={(q) => q.id} searchKeys={(q) => `${q.name} ${q.phone}`} onRowClick={show}
          toolbarExtra={<Choice label={t('Hospital', 'হাসপাতাল')} value={org} onChange={setOrg} options={[['', t('Every hospital', 'সব হাসপাতাল')], ...tenants.map((o): [string, string] => [o.id, orgName(o.id)])]} />} />
      </Panel>
      {open ? (
        <Drawer title={open.name} onClose={() => setOpen(null)}>
          <p className="ad-lock"><Lock size={15} aria-hidden="true" />{t('Opening this profile was written in the activity log.', 'এই প্রোফাইল খোলার কথা কাজের লগে লেখা হয়েছে।')}</p>
          <KeyVal rows={[[t('Mobile', 'মোবাইল'), open.phone || t('Not given', 'দেওয়া হয়নি')], [t('First seen on DocConnect', 'ডককানেক্টে প্রথম'), dateOf(dhakaDate(open.since), { day: 'numeric', month: 'short', year: 'numeric' })], [t('Appointments', 'অ্যাপয়েন্টমেন্ট'), n(history.length)], [t('Did not come', 'আসেননি'), n(history.filter((v) => stageOf(v, today) === 'missed').length)]]} />
          <h3>{t('Appointment history', 'অ্যাপয়েন্টমেন্টের ইতিহাস')}</h3>
          <ul className="ad-lines">{history.map((v) => { const s = STAGES[stageOf(v, today)]; return <li key={v.id}><b>{day(v.date)}, {time(v.time)} <Pill tone={s.tone}>{p(s.name)}</Pill></b>{doctorName(v.doctorId)}, {orgName(v.orgId)}, {money(v.fee)}</li>; })}{history.length ? null : <li>{t('No appointments yet.', 'এখনো কোনো অ্যাপয়েন্টমেন্ট নেই।')}</li>}</ul>
        </Drawer>
      ) : null}
    </div>
  );
};

export default Patients;
