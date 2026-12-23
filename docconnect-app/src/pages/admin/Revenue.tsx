import { useMemo, useState } from 'react';
import { AreaChart, BarsH, Donut } from '../../components/admin/Charts';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { PageHead, Panel, Pill, Segmented, StatCard, Toast } from '../../components/admin/ui';
import { toneFor } from '../../components/admin/tone';
import { INVOICES, REVENUE, SIGNUP_LABELS, taka, type Invoice, type InvoiceStatus } from '../../data/adminData';

const SCOPES = ['All', 'Paid', 'Due', 'Failed', 'Refunded'] as const;

const Revenue = () => {
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');
  const [rows, setRows] = useState<Invoice[]>(INVOICES);
  const [toast, setToast] = useState('');

  const flash = (m: string) => { setToast(m); window.setTimeout(() => setToast(''), 1800); };
  const filtered = useMemo(() => (scope === 'All' ? rows : rows.filter((r) => r.status === scope)), [rows, scope]);

  const columns: Column<Invoice>[] = [
    { key: 'id', header: 'Invoice', sortValue: (i) => i.id, csv: (i) => i.id, render: (i) => <b>{i.id}</b> },
    { key: 'hospital', header: 'Hospital', grow: true, sortValue: (i) => i.hospital, csv: (i) => i.hospital, render: (i) => i.hospital },
    { key: 'plan', header: 'Plan', sortValue: (i) => i.plan, csv: (i) => i.plan, render: (i) => i.plan },
    { key: 'amount', header: 'Amount', align: 'right', sortValue: (i) => i.amount, csv: (i) => i.amount, render: (i) => taka(i.amount) },
    { key: 'method', header: 'Method', sortValue: (i) => i.method, csv: (i) => i.method, render: (i) => <span className="dt-muted">{i.method}</span> },
    { key: 'date', header: 'Date', sortValue: (i) => i.date, csv: (i) => i.date, render: (i) => i.date },
    { key: 'status', header: 'Status', sortValue: (i) => i.status, csv: (i) => i.status, render: (i) => <Pill tone={toneFor(i.status)}>{i.status}</Pill> },
  ];

  const collected = rows.filter((r) => r.status === 'Paid').reduce((s, r) => s + r.amount, 0);
  const outstanding = rows.filter((r) => r.status === 'Due' || r.status === 'Failed').reduce((s, r) => s + r.amount, 0);

  return (
    <div className="ad-page">
      <PageHead title="Revenue & Billing" subtitle={`${taka(REVENUE.mrr)} MRR · ${taka(REVENUE.arr)} ARR`} />

      <div className="ad-grid ad-grid--stats">
        <StatCard label="MRR" value={taka(REVENUE.mrr)} delta={`+${REVENUE.mrrDelta}%`} up tint="green" spark={REVENUE.mrrSeries} />
        <StatCard label="Net revenue retention" value={`${REVENUE.netRevenueRetention}%`} sub="target 100%" tint="blue" />
        <StatCard label="Churn (logo)" value={`${REVENUE.churnPct}%`} tint="amber" />
        <StatCard label="ARPU" value={taka(REVENUE.arpu)} sub={`LTV ${taka(REVENUE.ltv)}`} tint="violet" />
      </div>

      <div className="ad-cols ad-cols--2-1">
        <Panel title="MRR over 12 months">
          <AreaChart data={REVENUE.mrrSeries} labels={SIGNUP_LABELS} tone="green" height={180} format={(n) => taka(n)} />
        </Panel>
        <Panel title="Plan mix by revenue">
          <Donut
            segments={REVENUE.planMix.map((p, i) => ({ name: p.name, value: Math.max(1, p.revenue), tone: ['violet', 'blue', 'slate'][i] }))}
            centerValue={taka(REVENUE.planMix.reduce((s, p) => s + p.revenue, 0))}
            centerLabel="MRR"
          />
        </Panel>
      </div>

      <div className="ad-cols ad-cols--1-1">
        <Panel title="MRR movement this month">
          <BarsH
            tone="green"
            format={(n) => taka(Math.abs(n))}
            items={REVENUE.mrrMovement.map((m) => ({ name: m.label, value: Math.abs(m.value) }))}
          />
        </Panel>
        <Panel title="Collection">
          <div className="ad-grid ad-grid--stats">
            <div className="ad-mini-stat"><b>{taka(collected)}</b><span>Collected</span></div>
            <div className="ad-mini-stat"><b>{taka(outstanding)}</b><span>Outstanding</span></div>
            <div className="ad-mini-stat"><b>{rows.filter((r) => r.status === 'Failed').length}</b><span>Failed</span></div>
            <div className="ad-mini-stat"><b>{rows.filter((r) => r.status === 'Refunded').length}</b><span>Refunds</span></div>
          </div>
        </Panel>
      </div>

      <Panel title="Invoices">
        <div className="ad-toolbar"><Segmented options={SCOPES} value={scope} onChange={setScope} /></div>
        <DataTable
          rows={filtered}
          columns={columns}
          getId={(i) => i.id}
          searchKeys={(i) => `${i.id} ${i.hospital} ${i.plan} ${i.method}`}
          csvName="invoices"
          bulkActions={(ids, clear) => (
            <>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { setRows((l) => l.map((r) => (ids.includes(r.id) ? { ...r, status: 'Paid' as InvoiceStatus } : r))); clear(); flash('Marked paid'); }}>Mark paid</button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { setRows((l) => l.map((r) => (ids.includes(r.id) ? { ...r, status: 'Refunded' as InvoiceStatus } : r))); clear(); flash('Refunded'); }}>Refund</button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => { clear(); flash('Reminder emails sent'); }}>Send reminder</button>
            </>
          )}
        />
      </Panel>

      <Toast text={toast} />
    </div>
  );
};

export default Revenue;
