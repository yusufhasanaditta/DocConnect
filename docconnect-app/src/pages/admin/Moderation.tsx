import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarsH } from '../../components/admin/Charts';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_REPORTS, type AdminReport, type ReportStatus } from '../../data/adminData';

const SCOPES = ['Open', 'Resolved', 'Dismissed', 'All'] as const;

const Moderation = () => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('Open');
  const [reports, setReports] = useState<AdminReport[]>(ADMIN_REPORTS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const patch = (ids: string[], s: ReportStatus) =>
    setReports((l) => l.map((r) => (ids.includes(r.id) ? { ...r, status: s } : r)));

  const filtered = useMemo(
    () => (scope === 'All' ? reports : reports.filter((r) => r.status === scope)),
    [reports, scope],
  );

  const byCategory = Object.entries(
    reports.reduce<Record<string, number>>((acc, r) => { acc[r.category] = (acc[r.category] ?? 0) + 1; return acc; }, {}),
  ).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

  const columns: Column<AdminReport>[] = [
    { key: 'target', header: 'Target', grow: true, sortValue: (r) => r.target, csv: (r) => r.target, render: (r) => <span><b>{r.target}</b><em className="dt-sub">{r.targetType}</em></span> },
    { key: 'category', header: 'Category', sortValue: (r) => r.category, csv: (r) => r.category, render: (r) => r.category },
    { key: 'reporter', header: 'Reporter', sortValue: (r) => r.reporter, csv: (r) => r.reporter, render: (r) => <span className="dt-muted">{r.reporter}</span> },
    { key: 'severity', header: 'Severity', sortValue: (r) => ({ Low: 0, Medium: 1, High: 2 })[r.severity], csv: (r) => r.severity, render: (r) => <Pill tone={toneFor(r.severity)}>{r.severity}</Pill> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, csv: (r) => r.status, render: (r) => <Pill tone={toneFor(r.status)}>{r.status}</Pill> },
    { key: 'date', header: 'Reported', sortValue: (r) => r.date, csv: (r) => r.date, render: (r) => <span className="dt-muted">{r.date}</span> },
  ];

  return (
    <div className="ad-page">
      <PageHead title="Moderation" subtitle={`${reports.filter((r) => r.status === 'Open').length} open reports`} />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Open" value={String(reports.filter((r) => r.status === 'Open').length)} tint="red" />
        <StatCard label="High severity" value={String(reports.filter((r) => r.severity === 'High' && r.status === 'Open').length)} tint="red" />
        <StatCard label="Resolved (all time)" value={String(reports.filter((r) => r.status === 'Resolved').length)} tint="green" />
        <StatCard label="Dismissed" value={String(reports.filter((r) => r.status === 'Dismissed').length)} tint="slate" />
      </div>

      <div className="ad-cols ad-cols--2-1">
        <Panel>
          <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
          <DataTable
            rows={filtered}
            columns={columns}
            getId={(r) => r.id}
            searchKeys={(r) => `${r.target} ${r.category} ${r.reporter} ${r.detail}`}
            onRowClick={(r) => navigate(`/admin/moderation/${r.id}`)}
            csvName="reports"
            bulkActions={(ids, clear) => (
              <>
                <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, 'Dismissed'); clear(); flash('Dismissed'); }}>Dismiss</button>
                <button type="button" className="ad-btn ad-btn--primary" onClick={() => { patch(ids, 'Resolved'); clear(); flash('Resolved'); }}>Resolve</button>
              </>
            )}
          />
        </Panel>
        <Panel title="Reports by category">
          <BarsH items={byCategory} tone="red" />
        </Panel>
      </div>

      <Toast text={toast} />
    </div>
  );
};

export default Moderation;
