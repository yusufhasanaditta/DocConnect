import { useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_VERIFICATIONS, type AdminVerification, type VerificationStatus } from '../../data/adminData';

const SCOPES = ['Pending', 'Approved', 'Rejected', 'All', 'Doctor', 'Hospital'] as const;

const Verifications = () => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('Pending');
  const [rows, setRows] = useState<AdminVerification[]>(ADMIN_VERIFICATIONS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const patch = (ids: string[], s: VerificationStatus) =>
    setRows((l) => l.map((v) => (ids.includes(v.id) ? { ...v, status: s } : v)));

  const filtered = useMemo(() => rows.filter((v) => {
    if (scope === 'Doctor' || scope === 'Hospital') return v.type === scope;
    if (scope === 'All') return true;
    return v.status === scope;
  }), [rows, scope]);

  const columns: Column<AdminVerification>[] = [
    {
      key: 'name', header: 'Applicant', grow: true, sortValue: (v) => v.name, csv: (v) => v.name,
      render: (v) => <span className="dt-user"><Avatar src={v.avatar} name={v.name} size={30} hospital={v.type === 'Hospital'} /><span><b>{v.name}</b><em>{v.type}</em></span></span>,
    },
    { key: 'ref', header: 'Reference', sortValue: (v) => v.ref, csv: (v) => v.ref, render: (v) => v.ref },
    { key: 'docs', header: 'Docs', align: 'right', sortValue: (v) => v.docs.length, csv: (v) => v.docs.join('; '), render: (v) => v.docs.length },
    { key: 'checks', header: 'Auto-checks', align: 'right', sortValue: (v) => v.checks.filter((c) => c.ok).length, csv: (v) => v.checks.filter((c) => c.ok).length, render: (v) => `${v.checks.filter((c) => c.ok).length}/${v.checks.length}` },
    { key: 'status', header: 'Status', sortValue: (v) => v.status, csv: (v) => v.status, render: (v) => <Pill tone={toneFor(v.status)}>{v.status}</Pill> },
    { key: 'submitted', header: 'Submitted', sortValue: (v) => v.submitted, csv: (v) => v.submitted, render: (v) => <span className="dt-muted">{v.submitted}</span> },
  ];

  return (
    <div className="ad-page">
      <PageHead title="Verifications" subtitle={`${rows.filter((v) => v.status === 'Pending').length} awaiting review`} />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Pending" value={String(rows.filter((v) => v.status === 'Pending').length)} tint="amber" />
        <StatCard label="Doctors" value={String(rows.filter((v) => v.type === 'Doctor').length)} tint="blue" />
        <StatCard label="Hospitals" value={String(rows.filter((v) => v.type === 'Hospital').length)} tint="violet" />
        <StatCard label="Approved" value={String(rows.filter((v) => v.status === 'Approved').length)} tint="green" />
      </div>

      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(v) => v.id}
          searchKeys={(v) => `${v.name} ${v.ref} ${v.type}`}
          onRowClick={(v) => navigate(`/admin/verifications/${v.id}`)}
          csvName="verifications"
          bulkActions={(ids, clear) => (
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, 'Rejected'); clear(); flash('Rejected'); }}><X size={14} /> Reject</button>
              <button type="button" className="ad-btn ad-btn--primary" onClick={() => { patch(ids, 'Approved'); clear(); flash('Approved'); }}><Check size={14} /> Approve</button>
            </>
          )}
        />
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default Verifications;
