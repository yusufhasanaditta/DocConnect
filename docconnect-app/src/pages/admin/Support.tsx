import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { TICKETS, type Ticket, type TicketStatus } from '../../data/adminData';

const SCOPES = ['Open', 'Pending', 'Solved', 'All', 'Unassigned'] as const;
const PRIO_ORDER: Record<string, number> = { Low: 0, Normal: 1, High: 2, Urgent: 3 };

const Support = () => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('Open');
  const [rows, setRows] = useState<Ticket[]>(TICKETS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const filtered = useMemo(() => rows.filter((t) => {
    if (scope === 'Unassigned') return t.assignee === 'Unassigned';
    if (scope === 'All') return true;
    return t.status === scope;
  }), [rows, scope]);

  const breached = rows.filter((t) => t.slaHrs < 0 && t.status !== 'Solved').length;

  const columns: Column<Ticket>[] = [
    { key: 'id', header: 'Ticket', sortValue: (t) => t.id, csv: (t) => t.id, render: (t) => <b>{t.id}</b> },
    {
      key: 'subject', header: 'Subject', grow: true, sortValue: (t) => t.subject, csv: (t) => t.subject,
      render: (t) => <span className="dt-user"><Avatar src={t.avatar} name={t.requester} size={28} /><span><b>{t.subject}</b><em>{t.requester}</em></span></span>,
    },
    { key: 'type', header: 'Type', sortValue: (t) => t.type, csv: (t) => t.type, render: (t) => t.type },
    { key: 'priority', header: 'Priority', sortValue: (t) => PRIO_ORDER[t.priority], csv: (t) => t.priority, render: (t) => <Pill tone={toneFor(t.priority)}>{t.priority}</Pill> },
    { key: 'assignee', header: 'Assignee', sortValue: (t) => t.assignee, csv: (t) => t.assignee, render: (t) => <span className={t.assignee === 'Unassigned' ? 'dt-warn' : ''}>{t.assignee}</span> },
    { key: 'sla', header: 'SLA', align: 'right', sortValue: (t) => t.slaHrs, csv: (t) => t.slaHrs, render: (t) => (t.slaHrs < 0 ? <b className="dt-warn">{t.slaHrs}h</b> : `${t.slaHrs}h`) },
    { key: 'status', header: 'Status', sortValue: (t) => t.status, csv: (t) => t.status, render: (t) => <Pill tone={toneFor(t.status)}>{t.status}</Pill> },
    { key: 'updated', header: 'Updated', sortValue: (t) => t.updated, csv: (t) => t.updated, render: (t) => <span className="dt-muted">{t.updated}</span> },
  ];

  return (
    <div className="ad-page">
      <PageHead title="Support Inbox" subtitle={`${rows.filter((t) => t.status === 'Open').length} open · ${breached} SLA-breached`} />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Open" value={String(rows.filter((t) => t.status === 'Open').length)} tint="red" />
        <StatCard label="Pending" value={String(rows.filter((t) => t.status === 'Pending').length)} tint="amber" />
        <StatCard label="Unassigned" value={String(rows.filter((t) => t.assignee === 'Unassigned').length)} tint="violet" />
        <StatCard label="SLA breached" value={String(breached)} tint="red" />
      </div>

      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(t) => t.id}
          searchKeys={(t) => `${t.id} ${t.subject} ${t.requester} ${t.type} ${t.assignee}`}
          onRowClick={(t) => navigate(`/admin/support/${t.id}`)}
          csvName="tickets"
          bulkActions={(ids, clear) => (
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { setRows((l) => l.map((t) => (ids.includes(t.id) ? { ...t, assignee: 'You' } : t))); clear(); flash('Assigned to you'); }}>Assign to me</button>
              <button type="button" className="ad-btn ad-btn--primary" onClick={() => { setRows((l) => l.map((t) => (ids.includes(t.id) ? { ...t, status: 'Solved' as TicketStatus } : t))); clear(); flash('Marked solved'); }}>Mark solved</button>
            </>
          )}
        />
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default Support;
