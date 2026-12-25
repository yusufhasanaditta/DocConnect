import { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { BuiltInNote, Choice, SampleNote } from '../../components/admin/Bits';
import CheckQueue from '../../components/admin/CheckQueue';
import ConfirmDialog, { type Ask } from '../../components/admin/ConfirmDialog';
import { DataTable, type Column } from '../../components/admin/DataTable';
import DoctorDrawer from '../../components/admin/DoctorDrawer';
import { useChecks } from '../../components/admin/useChecks';
import { PageHead, Panel, Pill, Segmented, StatCard } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useCare } from '../../context/careContext';
import { AREAS, CARE_DOCTORS, CARE_HOSPITALS, SPECIALTIES, type CareDoctor } from '../../data/careData';
import { DOCTOR_STATUS } from '../../lib/careStatus';

const TABS = ['list', 'queue'] as const;

const Doctors = () => {
  const { view } = useCare();
  const [params, setParams] = useSearchParams();
  const { t, p, n, platform: x, today, run } = useAdmin();
  const { rows: checks } = useChecks();
  const [specialty, setSpecialty] = useState('');
  const [place, setPlace] = useState('');
  const [ask, setAsk] = useState<Ask | null>(null);
  const tab = params.get('tab') === 'queue' && x.sample ? 'queue' : 'list';
  const set = (key: string, value: string) => setParams((old) => { if (value) old.set(key, value); else old.delete(key); return old; }, { replace: key === 'tab' });
  const off = useMemo(() => new Set(x.marks.filter((m) => m.kind === 'doctor' && m.value === 'suspended').map((m) => m.id.slice('doctor:'.length))), [x.marks]);
  const seen = useMemo(() => { const m = new Map<string, number>(); for (const v of x.visits) if (v.date === today && v.status !== 'cancelled') m.set(v.doctorId, (m.get(v.doctorId) ?? 0) + 1); return m; }, [x.visits, today]);
  const open = CARE_DOCTORS.find((d) => d.id === params.get('open'));
  const change = (d: CareDoctor) => {
    const back = off.has(d.id);
    setAsk({
      title: back ? t(`Restore ${d.name[0]}?`, `${d.name[1]} আবার চালু করবেন?`) : t(`Suspend ${d.name[0]}?`, `${d.name[1]} স্থগিত করবেন?`),
      body: back ? t('Patients can book again straight away.', 'রোগীরা সঙ্গে সঙ্গে আবার বুক করতে পারবেন।') : t('Nobody can book this doctor until you restore the account. Appointments already made stay.', 'আবার চালু না করা পর্যন্ত কেউ এই ডাক্তারকে বুক করতে পারবেন না। আগের অ্যাপয়েন্টমেন্ট থাকবে।'),
      yes: back ? t('Restore', 'চালু করুন') : t('Suspend', 'স্থগিত করুন'), danger: !back,
      onYes: () => run({ type: 'admin.mark', kind: 'doctor', target: d.id, value: back ? 'active' : 'suspended' }, back ? t('Restored', 'চালু হয়েছে') : t('Suspended', 'স্থগিত হয়েছে')),
    });
  };
  const rows = CARE_DOCTORS.filter((d) => (!specialty || d.specialty === specialty) && (!place || d.hospitals.includes(place)));
  const columns: Column<CareDoctor>[] = [
    { key: 'name', header: t('Doctor', 'ডাক্তার'), grow: true, sortValue: (d) => p(d.name), csv: (d) => d.name[0], render: (d) => <span className="dt-user"><span><b>{p(d.name)}</b><em>{p(SPECIALTIES[d.specialty])}, {p(AREAS[d.area].name)}</em></span></span> },
    { key: 'status', header: t('Now', 'এখন'), sortValue: (d) => view.presence[d.id].status, render: (d) => { const s = DOCTOR_STATUS[view.presence[d.id].status]; return <span className="ad-now"><i className={`ad-dot ad-dot--${{ now: 'green', busy: 'amber' }[s.tone] ?? 'slate'}`} />{p(s.label)}</span>; } },
    { key: 'rating', header: t('Rating', 'রেটিং'), align: 'right', sortValue: (d) => d.rating, render: (d) => <span className="ad-stars"><Star size={14} aria-hidden="true" />{n(d.rating)} <em>({n(d.ratings)})</em></span> },
    { key: 'today', header: t('Today', 'আজ'), align: 'right', sortValue: (d) => seen.get(d.id) ?? 0, render: (d) => n(seen.get(d.id) ?? 0) },
    { key: 'bmdc', header: t('BMDC no.', 'বিএমডিসি নং'), sortValue: (d) => d.bmdc, render: (d) => d.bmdc },
    { key: 'account', header: t('Account', 'অ্যাকাউন্ট'), sortValue: (d) => (off.has(d.id) ? 1 : 0), csv: (d) => (off.has(d.id) ? 'Suspended' : 'Active'), render: (d) => <Pill tone={off.has(d.id) ? 'red' : 'green'}>{off.has(d.id) ? t('Suspended', 'স্থগিত') : t('Active', 'চালু')}</Pill> },
    { key: 'action', header: t('Action', 'কাজ'), align: 'right', isAction: true, render: (d) => <button type="button" className={`ad-btn ${off.has(d.id) ? 'ad-btn--primary' : 'ad-btn--danger'}`} onClick={() => change(d)}>{off.has(d.id) ? t('Restore', 'চালু') : t('Suspend', 'স্থগিত')}<span className="sr-only"> {d.name[0]}</span></button> },
  ];
  const waiting = checks.filter((v) => v.type === 'Doctor' && v.status === 'Pending').length;
  return (
    <div className="ad-page">
      <PageHead title={t('Doctors', 'ডাক্তার')} subtitle={t('BMDC numbers are shown as given. Check them on the BMDC register yourself.', 'বিএমডিসি নম্বর যেমন দেওয়া হয়েছে তেমনই। নিজে বিএমডিসির তালিকায় মিলিয়ে নিন।')} />
      <BuiltInNote />
      <div className="ad-grid ad-grid--stats">
        <StatCard label={t('Doctors', 'ডাক্তার')} value={n(CARE_DOCTORS.length)} tint="green" />
        <StatCard label={t('Seeing patients now', 'এখন রোগী দেখছেন')} value={n(CARE_DOCTORS.filter((d) => ['now', 'chamber'].includes(view.presence[d.id].status)).length)} tint="blue" />
        <StatCard label={t('On leave today', 'আজ ছুটিতে')} value={n(CARE_DOCTORS.filter((d) => view.presence[d.id].status === 'leave').length)} tint="amber" />
        <StatCard label={t('Suspended', 'স্থগিত')} value={n(off.size)} tint="red" />
      </div>
      <Panel>
        {x.sample ? <div className="ad-toolbar"><Segmented options={TABS} value={tab} onChange={(v) => set('tab', v === 'queue' ? v : '')} nameOf={(v) => (v === 'list' ? t('All doctors', 'সব ডাক্তার') : t(`Waiting for a check (${waiting})`, `যাচাইয়ের অপেক্ষায় (${n(waiting)})`))} /></div> : null}
        {tab === 'queue' ? <><SampleNote>{t('These applicants are invented. Your decisions are saved and written in the log.', 'এই আবেদনকারীরা বানানো। আপনার সিদ্ধান্ত সেভ হয় ও লগে লেখা থাকে।')}</SampleNote><CheckQueue only="Doctor" /></> : (
          <DataTable rows={rows} columns={columns} getId={(d) => d.id} csvName="doctors" searchKeys={(d) => `${d.name.join(' ')} ${d.bmdc} ${SPECIALTIES[d.specialty].join(' ')} ${AREAS[d.area].name.join(' ')}`} onRowClick={(d) => set('open', d.id)}
            toolbarExtra={<><Choice label={t('Specialty', 'বিভাগ')} value={specialty} onChange={setSpecialty} options={[['', t('Every specialty', 'সব বিভাগ')], ...Object.entries(SPECIALTIES).map(([k, name]): [string, string] => [k, p([name[0], name[1]])])]} /><Choice label={t('Hospital', 'হাসপাতাল')} value={place} onChange={setPlace} options={[['', t('Every hospital', 'সব হাসপাতাল')], ...CARE_HOSPITALS.map((h): [string, string] => [h.id, p(h.name)])]} /></>} />
        )}
      </Panel>
      {open ? <DoctorDrawer doctor={open} isOff={off.has(open.id)} onClose={() => set('open', '')} onChange={() => change(open)} /> : null}
      {ask ? <ConfirmDialog ask={ask} onClose={() => setAsk(null)} /> : null}
    </div>
  );
};

export default Doctors;
