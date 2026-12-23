import { useMemo, useState } from 'react';
import { Star, X, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_JOBS, type AdminJob } from '../../data/adminData';

const SCOPES = ['All', 'Live', 'Under review', 'Flagged', 'Closed', 'Featured'] as const;

const Jobs = () => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');
  const [jobs, setJobs] = useState<AdminJob[]>(ADMIN_JOBS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const patch = (ids: string[], n: Partial<AdminJob>) =>
    setJobs((l) => l.map((j) => (ids.includes(j.id) ? { ...j, ...n } : j)));

  const filtered = useMemo(() => jobs.filter((j) => {
    if (scope === 'Featured') return j.featured;
    if (scope !== 'All') return j.status === scope;
    return true;
  }), [jobs, scope]);

  const columns: Column<AdminJob>[] = [
    {
      key: 'title', header: 'Job', grow: true, sortValue: (j) => j.title, csv: (j) => j.title,
      render: (j) => <span><b>{j.title} {j.featured && <Star size={11} className="dt-verified" aria-label="featured" fill="currentColor" />}</b><em className="dt-sub">{j.hospital}</em></span>,
    },
    { key: 'department', header: 'Dept', sortValue: (j) => j.department, csv: (j) => j.department, render: (j) => j.department },
    { key: 'applications', header: 'Applied', align: 'right', sortValue: (j) => j.applications, csv: (j) => j.applications, render: (j) => j.applications },
    { key: 'hires', header: 'Hires', align: 'right', sortValue: (j) => j.hires, csv: (j) => j.hires, render: (j) => j.hires },
    { key: 'views', header: 'Views', align: 'right', sortValue: (j) => j.views, csv: (j) => j.views, render: (j) => j.views.toLocaleString() },
    { key: 'status', header: 'Status', sortValue: (j) => j.status, csv: (j) => j.status, render: (j) => <Pill tone={toneFor(j.status)}>{j.status}</Pill> },
    { key: 'posted', header: 'Posted', sortValue: (j) => j.posted, csv: (j) => j.posted, render: (j) => j.posted },
  ];

  return (
    <div className="ad-page">
      <PageHead title="Jobs" subtitle={`${jobs.length} postings · ${jobs.filter((j) => j.status === 'Flagged').length} flagged`} />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Live" value={String(jobs.filter((j) => j.status === 'Live').length)} tint="green" />
        <StatCard label="Under review" value={String(jobs.filter((j) => j.status === 'Under review').length)} tint="amber" />
        <StatCard label="Flagged" value={String(jobs.filter((j) => j.status === 'Flagged').length)} tint="red" />
        <StatCard label="Total applications" value={jobs.reduce((s, j) => s + j.applications, 0).toLocaleString()} tint="blue" />
      </div>

      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(j) => j.id}
          searchKeys={(j) => `${j.title} ${j.hospital} ${j.department}`}
          onRowClick={(j) => navigate(`/admin/jobs/${j.id}`)}
          csvName="jobs"
          bulkActions={(ids, clear) => (
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, { status: 'Live' }); clear(); flash('Approved'); }}><Check size={14} /> Approve</button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, { featured: true }); clear(); flash('Featured'); }}><Star size={14} /> Feature</button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, { status: 'Closed' }); clear(); flash('Taken down'); }}><X size={14} /> Take down</button>
            </>
          )}
        />
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default Jobs;
