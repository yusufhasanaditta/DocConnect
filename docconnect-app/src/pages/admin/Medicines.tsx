import { useState } from 'react';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard } from '../../components/admin/ui';
import { useCare } from '../../context/careContext';
import { drugName } from '../../data/drugs';
import type { MedFix } from '../../lib/clinicTypes';

const SCOPES = ['Waiting', 'Accepted', 'Refused', 'All'] as const;
const STATE = { waiting: ['Waiting', 'amber'], yes: ['Accepted', 'green'], no: ['Refused', 'red'] } as const;

/** Medicines that doctors and pharmacies added or corrected. Nothing joins the
 *  shared list until it is accepted here. */
const Medicines = () => {
  const { view, act } = useCare();
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('Waiting');
  const all = view.medFixes;
  const rows = all.filter((r) => scope === 'All' || STATE[r.status][0] === scope).sort((a, b) => b.at - a.at);
  const columns: Column<MedFix>[] = [
    { key: 'name', header: 'Medicine', grow: true, sortValue: (r) => r.drug.brand, csv: (r) => drugName(r.drug), render: (r) => <span className="dt-user"><span><b>{drugName(r.drug)}</b><em>{r.drug.generic}, {r.drug.form}</em></span></span> },
    { key: 'maker', header: 'Maker', sortValue: (r) => r.drug.maker ?? '', csv: (r) => r.drug.maker ?? '', render: (r) => r.drug.maker || 'Not given' },
    { key: 'kind', header: 'Change', sortValue: (r) => r.kind, csv: (r) => r.kind, render: (r) => (r.kind === 'add' ? 'New' : 'Correction') },
    { key: 'price', header: 'Price', align: 'right', sortValue: (r) => r.drug.price, csv: (r) => r.drug.price, render: (r) => (r.drug.price ? `৳${r.drug.price}` : 'None') },
    { key: 'by', header: 'Sent by', sortValue: (r) => r.by, csv: (r) => r.by, render: (r) => <span className="dt-user"><span><b>{r.by}</b><em>{r.note || 'No source given'}</em></span></span> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, csv: (r) => STATE[r.status][0], render: (r) => <Pill tone={STATE[r.status][1]}>{STATE[r.status][0]}</Pill> },
    { key: 'action', header: 'Decide', align: 'right', render: (r) => (r.status === 'waiting' ? (
      <span className="med-decide">
        <button type="button" className="ad-btn" onClick={() => act({ type: 'med.decide', id: r.id, yes: true })}>Accept<span className="sr-only"> {r.drug.brand}</span></button>
        <button type="button" className="ad-btn ad-btn--ghost" onClick={() => act({ type: 'med.decide', id: r.id, yes: false })}>Refuse<span className="sr-only"> {r.drug.brand}</span></button>
      </span>
    ) : null) },
  ];
  return (
    <div className="ad-page">
      <PageHead title="Medicine list changes" subtitle="Check the pack or the DGDA register before accepting. An accepted medicine is shown to every doctor and pharmacy. Old prescriptions keep what they were written with." />
      <div className="ad-grid ad-grid--stats">
        <StatCard label="Waiting" value={String(all.filter((r) => r.status === 'waiting').length)} tint="amber" />
        <StatCard label="Accepted" value={String(all.filter((r) => r.status === 'yes').length)} tint="green" />
      </div>
      <Panel>
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <DataTable rows={rows} columns={columns} getId={(r) => r.id} searchKeys={(r) => `${r.drug.brand} ${r.drug.generic} ${r.by}`} csvName="medicine-changes" />
      </Panel>
    </div>
  );
};

export default Medicines;
