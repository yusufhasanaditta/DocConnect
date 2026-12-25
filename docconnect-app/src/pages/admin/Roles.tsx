import { useState } from 'react';
import { Check, Minus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Choice } from '../../components/admin/Bits';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { AREA_IDS_ALL, AREA_NAMES, JOB_IDS, JOBS } from '../../data/plans';
import type { StaffRow } from '../../lib/platformView';

const TABS = ['people', 'roles'] as const;

const Roles = () => {
  const navigate = useNavigate();
  const { t, p, n, platform: x, tenants, orgName } = useAdmin();
  const [tab, setTab] = useState<(typeof TABS)[number]>('people');
  const [org, setOrg] = useState('');
  const [job, setJob] = useState('');
  const rows = x.staff.filter((s) => (!org || s.orgId === org) && (!job || s.job === job));
  const columns: Column<StaffRow>[] = [
    { key: 'name', header: t('Name', 'নাম'), grow: true, sortValue: (s) => s.name, render: (s) => <span className="dt-user"><span><b>{s.name}</b><em>{s.username}</em></span></span> },
    { key: 'org', header: t('Works at', 'কোথায়'), sortValue: (s) => orgName(s.orgId), csv: (s) => orgName(s.orgId), render: (s) => orgName(s.orgId) },
    { key: 'job', header: t('Role', 'ভূমিকা'), sortValue: (s) => s.job, render: (s) => `${p(JOBS[s.job].name)}${s.main ? `, ${t('owner', 'মালিক')}` : ''}` },
    { key: 'areas', header: t('Parts open', 'খোলা অংশ'), align: 'right', sortValue: (s) => s.areas, render: (s) => t(`${s.areas} of ${AREA_IDS_ALL.length}`, `${n(AREA_IDS_ALL.length)}টির ${n(s.areas)}টি`) },
    { key: 'active', header: t('Status', 'অবস্থা'), sortValue: (s) => Number(s.active), render: (s) => <Pill tone={s.active ? 'green' : 'slate'}>{s.active ? t('Active', 'চালু') : t('Switched off', 'বন্ধ')}</Pill> },
  ];
  return (
    <div className="ad-page">
      <PageHead title={t('Users and roles', 'ব্যবহারকারী ও ভূমিকা')} subtitle={t('Who works on DocConnect, and what each role may open.', 'ডককানেক্টে কারা কাজ করেন, আর কোন ভূমিকা কী খুলতে পারে।')} actions={<button type="button" className="ad-btn" onClick={() => navigate('/admin/activity')}>{t('Activity log', 'কাজের লগ')}</button>} />
      <div className="ad-grid ad-grid--stats">
        <StatCard label={t('Staff accounts', 'কর্মীর অ্যাকাউন্ট')} value={n(x.staff.length)} tint="green" />
        <StatCard label={t('Owners', 'মালিক')} value={n(x.staff.filter((s) => s.main).length)} tint="orange" />
        <StatCard label={t('Switched off', 'বন্ধ')} value={n(x.staff.filter((s) => !s.active).length)} tint="slate" />
      </div>
      <Panel>
        <div className="ad-toolbar"><Segmented options={TABS} value={tab} onChange={setTab} nameOf={(v) => (v === 'people' ? t('People', 'মানুষ') : t('What each role may do', 'কোন ভূমিকা কী পারে'))} /></div>
        {tab === 'people' ? (
          <>
            <DataTable rows={rows} columns={columns} getId={(s) => s.id} searchKeys={(s) => `${s.name} ${s.username} ${orgName(s.orgId)}`} csvName="staff" toolbarExtra={<><Choice label={t('Hospital', 'হাসপাতাল')} value={org} onChange={setOrg} options={[['', t('Every hospital', 'সব হাসপাতাল')], ...tenants.map((o): [string, string] => [o.id, orgName(o.id)])]} /><Choice label={t('Role', 'ভূমিকা')} value={job} onChange={setJob} options={[['', t('Every role', 'সব ভূমিকা')], ...JOB_IDS.map((j): [string, string] => [j, p(JOBS[j].name)])]} /></>} />
            <p className="ad-note">{t('Each hospital’s owner adds and removes its own staff. To stop a whole hospital, suspend it on the hospitals page. A main admin account is made on the server only, never from the web.', 'প্রতিটি হাসপাতালের মালিক নিজের কর্মী যোগ ও বাদ দেন। পুরো হাসপাতাল থামাতে হাসপাতাল পাতায় স্থগিত করুন। প্রধান অ্যাডমিনের অ্যাকাউন্ট শুধু সার্ভার থেকে বানানো যায়, ওয়েব থেকে নয়।')}</p>
          </>
        ) : (
          <div className="dt-scroll"><table className="dt-table role-grid">
            <thead><tr><th>{t('Part of the work', 'কাজের অংশ')}</th>{JOB_IDS.map((j) => <th key={j} scope="col">{p(JOBS[j].name)}</th>)}</tr></thead>
            <tbody>{AREA_IDS_ALL.map((a) => <tr key={a}><th scope="row">{p(AREA_NAMES[a])}</th>{JOB_IDS.map((j) => { const yes = JOBS[j].areas.includes(a); return <td key={j} className={yes ? 'is-yes' : ''}>{yes ? <Check size={16} aria-hidden="true" /> : <Minus size={14} aria-hidden="true" />}<span className="sr-only">{yes ? t('Yes', 'হ্যাঁ') : t('No', 'না')}</span></td>; })}</tr>)}</tbody>
          </table></div>
        )}
      </Panel>
    </div>
  );
};

export default Roles;
