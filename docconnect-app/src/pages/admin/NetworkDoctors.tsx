import { useMemo, useState } from 'react';
import { BadgeCheck, Ban, CircleCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '../../components/doctor/Primitives';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { ADMIN_USERS, DIVISIONS, type AdminUser } from '../../data/adminData';

const SCOPES = ['All', 'Active', 'Pending', 'Suspended', 'Unverified', 'Has reports'] as const;

const riskPill = (n: number) =>
  n >= 55 ? <Pill tone="red">High {n}</Pill> : n >= 30 ? <Pill tone="amber">Med {n}</Pill> : <Pill tone="slate">Low {n}</Pill>;

const NetworkDoctors = () => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');
  const [division, setDivision] = useState('All');
  const [users, setUsers] = useState<AdminUser[]>(ADMIN_USERS);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const patch = (ids: string[], next: Partial<AdminUser>) =>
    setUsers((l) => l.map((u) => (ids.includes(u.id) ? { ...u, ...next } : u)));

  const rows = useMemo(() => users.filter((u) => {
    if (division !== 'All' && u.city !== division) return false;
    if (scope === 'Unverified') return !u.verified;
    if (scope === 'Has reports') return u.reports > 0;
    if (scope !== 'All') return u.status === scope;
    return true;
  }), [users, scope, division]);

  const counts = {
    total: users.length,
    active: users.filter((u) => u.status === 'Active').length,
    pending: users.filter((u) => u.status === 'Pending').length,
    unverified: users.filter((u) => !u.verified).length,
  };

  const columns: Column<AdminUser>[] = [
    {
      key: 'name', header: 'Doctor', grow: true,
      sortValue: (u) => u.name, csv: (u) => u.name,
      render: (u) => (
        <span className="dt-user">
          <Avatar src={u.avatar} name={u.name} size={32} />
          <span>
            <b>{u.name} {u.verified && <BadgeCheck size={12} className="dt-verified" aria-label="verified" />}</b>
            <em>{u.email}</em>
          </span>
        </span>
      ),
    },
    { key: 'specialty', header: 'Specialty', sortValue: (u) => u.specialty, csv: (u) => u.specialty, render: (u) => u.specialty },
    { key: 'city', header: 'Division', sortValue: (u) => u.city, csv: (u) => u.city, render: (u) => u.city },
    { key: 'status', header: 'Status', sortValue: (u) => u.status, csv: (u) => u.status, render: (u) => <Pill tone={toneFor(u.status)}>{u.status}</Pill> },
    { key: 'risk', header: 'Risk', align: 'right', sortValue: (u) => u.riskScore, csv: (u) => u.riskScore, render: (u) => riskPill(u.riskScore) },
    { key: 'posts', header: 'Posts', align: 'right', sortValue: (u) => u.posts, csv: (u) => u.posts, render: (u) => u.posts },
    { key: 'reports', header: 'Reports', align: 'right', sortValue: (u) => u.reports, csv: (u) => u.reports, render: (u) => (u.reports ? <b className="dt-warn">{u.reports}</b> : '0') },
    { key: 'joined', header: 'Joined', sortValue: (u) => u.joined, csv: (u) => u.joined, render: (u) => u.joined },
    { key: 'lastActive', header: 'Last active', sortValue: (u) => u.lastActive, csv: (u) => u.lastActive, render: (u) => <span className="dt-muted">{u.lastActive}</span> },
  ];

  return (
    <div className="ad-page">
      <PageHead title="Doctors" subtitle={`${counts.total} accounts · ${counts.unverified} unverified`} />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="Total" value={String(counts.total)} tint="blue" />
        <StatCard label="Active" value={String(counts.active)} tint="green" />
        <StatCard label="Pending" value={String(counts.pending)} tint="amber" />
        <StatCard label="Unverified" value={String(counts.unverified)} tint="red" />
      </div>

      <Panel>
        <div className="ad-toolbar">
          <Segmented options={SCOPES} value={scope} onChange={setScope} />
          <select className="ad-select" value={division} onChange={(e) => setDivision(e.target.value)} aria-label="Division">
            <option value="All">All divisions</option>
            {DIVISIONS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>

        <DataTable
          rows={rows}
          columns={columns}
          getId={(u) => u.id}
          searchKeys={(u) => `${u.name} ${u.email} ${u.specialty} ${u.city} ${u.bmdc}`}
          onRowClick={(u) => navigate(`/admin/doctors/${u.id}`)}
          csvName="doctors"
          pageSize={12}
          bulkActions={(ids, clear) => (
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, { verified: true, status: 'Active' }); clear(); flash(`${ids.length} verified`); }}>
                <CircleCheck size={14} /> Verify
              </button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { patch(ids, { status: 'Suspended' }); clear(); flash(`${ids.length} suspended`); }}>
                <Ban size={14} /> Suspend
              </button>
            </>
          )}
        />
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default NetworkDoctors;
