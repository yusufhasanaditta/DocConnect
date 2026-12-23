import { useState } from 'react';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard } from '../../components/admin/ui';
import { AREAS } from '../../data/careData';
import { PLANS } from '../../data/plans';
import CareProvider from '../../context/CareProvider';
import { useCare } from '../../context/careContext';
import type { TenantRow } from '../../lib/clinicTypes';
import { taka } from '../../data/adminData';

const SCOPES = ['All', 'To check', 'Active', 'Paused'] as const;
const STATE = { checking: ['To check', 'amber'], active: ['Active', 'green'], suspended: ['Paused', 'red'] } as const;
const fee = (r: TenantRow) => (r.state === 'active' ? PLANS[r.plan].price : 0);

/** Every clinic on the platform. Counts only: no patient is visible here. */
const TenantTable = () => {
  const { view, act } = useCare();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');
  const all = view.tenants;
  const rows = all.filter((r) => scope === 'All' || STATE[r.state][0] === scope);
  const columns: Column<TenantRow>[] = [
    { key: 'name', header: 'Clinic', grow: true, sortValue: (r) => r.name, csv: (r) => r.name, render: (r) => <span className="dt-user"><span><b>{r.name}</b><em>{r.kind === 'hospital' ? 'Hospital' : 'Clinic'}, {AREAS[r.area].name[0]}</em></span></span> },
    { key: 'state', header: 'Status', sortValue: (r) => r.state, csv: (r) => STATE[r.state][0], render: (r) => <Pill tone={STATE[r.state][1]}>{STATE[r.state][0]}</Pill> },
    { key: 'plan', header: 'Plan', sortValue: (r) => PLANS[r.plan].price, csv: (r) => r.plan, render: (r) => PLANS[r.plan].name[0] },
    { key: 'doctors', header: 'Doctors', align: 'right', sortValue: (r) => r.doctors, csv: (r) => r.doctors, render: (r) => r.doctors },
    { key: 'staff', header: 'Staff', align: 'right', sortValue: (r) => r.staff, csv: (r) => r.staff, render: (r) => r.staff },
    { key: 'visits', header: 'Visits', align: 'right', sortValue: (r) => r.visits, csv: (r) => r.visits, render: (r) => r.visits },
    { key: 'action', header: 'Access', align: 'right', render: (r) => (
      <button type="button" className="ad-btn ad-btn--ghost" onClick={() => act({ type: 'tenant.set', orgId: r.id, state: r.state === 'active' ? 'suspended' : 'active' })}>
        {r.state === 'active' ? 'Pause' : r.state === 'checking' ? 'Approve' : 'Reopen'}<span className="sr-only"> {r.name}</span>
      </button>
    ) },
  ];
  return (
    <div className="ad-page">
      <PageHead title="Clinics on DocConnect" subtitle="Approve new ones, pause others. Patient records are never shown here." />
      <div className="ad-grid ad-grid--stats">
        <StatCard label="Clinics" value={String(all.length)} tint="blue" />
        <StatCard label="Waiting for a check" value={String(all.filter((r) => r.state === 'checking').length)} tint="amber" />
        <StatCard label="Doctors placed" value={String(all.reduce((s, r) => s + r.doctors, 0))} tint="violet" />
        <StatCard label="Plan value a month (sample)" value={taka(all.reduce((s, r) => s + fee(r), 0))} tint="green" />
      </div>
      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <DataTable rows={rows} columns={columns} getId={(r) => r.id} searchKeys={(r) => `${r.name} ${AREAS[r.area].name[0]}`} csvName="clinics" />
      </Panel>
    </div>
  );
};

const Tenants = () => <CareProvider side="super"><TenantTable /></CareProvider>;

export default Tenants;
