import { useMemo, useState } from 'react';
import { Ban, CircleCheck, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_HOSPITALS, taka, type AdminHospital } from '../../data/adminData';

const SCOPES = ['All', 'Active', 'Pending', 'Suspended', 'Unverified'] as const;
const PLAN_TONE: Record<string, string> = { Free: 'slate', Growth: 'blue', Enterprise: 'violet' };

const NetworkHospitals = () => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');
  const [rows, setRows] = useState<AdminHospital[]>(ADMIN_HOSPITALS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const patch = (ids: string[], next: Partial<AdminHospital>) =>
    setRows((l) => l.map((h) => (ids.includes(h.id) ? { ...h, ...next } : h)));

  const filtered = useMemo(() => rows.filter((h) => {
    if (scope === 'Unverified') return !h.verified;
    if (scope !== 'All') return h.status === scope;
    return true;
  }), [rows, scope]);

  const mrr = rows.reduce((s, h) => s + h.mrr, 0);

  const columns: Column<AdminHospital>[] = [
    {
      key: 'name', header: 'Hospital', grow: true, sortValue: (h) => h.name, csv: (h) => h.name,
      render: (h) => (
        <span className="dt-user">
          <Avatar src={h.logo} name={h.name} size={32} hospital />
          <span><b>{h.name}</b><em>{h.city}</em></span>
        </span>
      ),
    },
    { key: 'plan', header: 'Plan', sortValue: (h) => h.plan, csv: (h) => h.plan, render: (h) => <Pill tone={PLAN_TONE[h.plan]}>{h.plan}</Pill> },
    { key: 'status', header: 'Status', sortValue: (h) => h.status, csv: (h) => h.status, render: (h) => <Pill tone={toneFor(h.status)}>{h.status}</Pill> },
    { key: 'doctors', header: 'Doctors', align: 'right', sortValue: (h) => h.doctors, csv: (h) => h.doctors, render: (h) => h.doctors },
    { key: 'jobs', header: 'Jobs', align: 'right', sortValue: (h) => h.jobs, csv: (h) => h.jobs, render: (h) => h.jobs },
    { key: 'fillRate', header: 'Fill rate', align: 'right', sortValue: (h) => h.fillRate, csv: (h) => h.fillRate, render: (h) => `${h.fillRate}%` },
    { key: 'mrr', header: 'MRR', align: 'right', sortValue: (h) => h.mrr, csv: (h) => h.mrr, render: (h) => (h.mrr ? taka(h.mrr) : '—') },
    { key: 'joined', header: 'Joined', sortValue: (h) => h.joined, csv: (h) => h.joined, render: (h) => h.joined },
  ];

  return (
    <div className="ad-page">
      <PageHead title="Hospitals" subtitle={`${rows.length} institutions · ${taka(mrr)} combined MRR`} />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Institutions" value={String(rows.length)} tint="violet" />
        <StatCard label="Verified" value={String(rows.filter((h) => h.verified).length)} tint="green" />
        <StatCard label="Enterprise" value={String(rows.filter((h) => h.plan === 'Enterprise').length)} tint="blue" />
        <StatCard label="Combined MRR" value={taka(mrr)} tint="green" />
      </div>

      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(h) => h.id}
          searchKeys={(h) => `${h.name} ${h.city} ${h.plan}`}
          onRowClick={(h) => navigate(`/admin/hospitals/${h.id}`)}
          csvName="hospitals"
          bulkActions={(ids, clear) => (
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, { verified: true }); clear(); flash(`${ids.length} verified`); }}>
                <ShieldCheck size={14} /> Verify
              </button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, { status: 'Suspended' }); clear(); flash(`${ids.length} suspended`); }}>
                <Ban size={14} /> Suspend
              </button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, { status: 'Active' }); clear(); flash('Reactivated'); }}>
                <CircleCheck size={14} /> Reactivate
              </button>
            </>
          )}
        />
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default NetworkHospitals;
