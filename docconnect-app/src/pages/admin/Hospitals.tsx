import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { BuiltInNote, Choice } from '../../components/admin/Bits';
import ConfirmDialog, { type Ask } from '../../components/admin/ConfirmDialog';
import { DataTable, type Column } from '../../components/admin/DataTable';
import HospitalDrawer from '../../components/admin/HospitalDrawer';
import HospitalForm from '../../components/admin/HospitalForm';
import { grouped, net } from '../../components/admin/stats';
import { PageHead, Panel, Pill, Segmented, StatCard } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { AREAS } from '../../data/careData';
import { ORG_KINDS, PLANS, priceOf } from '../../data/plans';
import type { TenantRow } from '../../lib/clinicTypes';
import { ORG_STATE } from '../../components/admin/orgState';

const SCOPES = ['all', 'checking', 'active', 'suspended'] as const;
type Scope = (typeof SCOPES)[number];

const Hospitals = () => {
  const [params, setParams] = useSearchParams();
  const { t, p, n, money, platform: x, tenants, orgName, run } = useAdmin();
  const [kind, setKind] = useState('');
  const [ask, setAsk] = useState<Ask | null>(null);
  const [form, setForm] = useState<TenantRow | 'new' | null>(null);
  const scope = (SCOPES.find((s) => s === params.get('state')) ?? 'all') as Scope;
  const open = tenants.find((o) => o.id === params.get('open'));
  const set = (key: string, value: string) => setParams((old) => { if (value) old.set(key, value); else old.delete(key); return old; }, { replace: key === 'state' });
  const income = new Map(grouped(x.bills, (b) => b.orgId, net).map((g) => [g.key, g.total]));
  const rows = tenants.filter((o) => (scope === 'all' || o.state === scope) && (!kind || o.kind === kind)).sort((a, b) => Number(b.state === 'checking') - Number(a.state === 'checking'));

  const change = (o: TenantRow) => {
    const next = o.state === 'active' ? 'suspended' : 'active';
    setAsk({
      title: next === 'suspended' ? t(`Suspend ${o.name}?`, `${orgName(o.id)} স্থগিত করবেন?`) : o.state === 'checking' ? t(`Approve ${o.name}?`, `${orgName(o.id)} অনুমোদন করবেন?`) : t(`Reopen ${o.name}?`, `${orgName(o.id)} আবার চালু করবেন?`),
      body: next === 'suspended' ? t('Its staff can no longer work here, and patients cannot book. Records stay safe.', 'এর কর্মীরা আর কাজ করতে পারবেন না, রোগীরাও বুক করতে পারবেন না। রেকর্ড নিরাপদ থাকবে।') : t('Check the licence number with DGHS, or the BMDC number on the BMDC register, before you say yes.', 'হ্যাঁ বলার আগে লাইসেন্স নম্বর স্বাস্থ্য অধিদপ্তরে, অথবা বিএমডিসি নম্বর বিএমডিসির তালিকায় মিলিয়ে নিন।'),
      yes: next === 'suspended' ? t('Suspend', 'স্থগিত করুন') : o.state === 'checking' ? t('Approve', 'অনুমোদন দিন') : t('Reopen', 'চালু করুন'), danger: next === 'suspended',
      onYes: () => run({ type: 'tenant.set', orgId: o.id, state: next }, next === 'suspended' ? t('Suspended', 'স্থগিত হয়েছে') : t('Now running', 'এখন চালু')),
    });
  };
  const columns: Column<TenantRow>[] = [
    { key: 'name', header: t('Hospital or clinic', 'হাসপাতাল বা ক্লিনিক'), grow: true, sortValue: (o) => o.name, csv: (o) => o.name, render: (o) => <span className="dt-user"><span><b>{orgName(o.id)}</b><em>{p(ORG_KINDS[o.kind])}, {p(AREAS[o.area].name)}</em></span></span> },
    { key: 'state', header: t('Status', 'অবস্থা'), sortValue: (o) => o.state, csv: (o) => ORG_STATE[o.state].name[0], render: (o) => <Pill tone={ORG_STATE[o.state].tone}>{p(ORG_STATE[o.state].name)}</Pill> },
    { key: 'beds', header: t('Beds in use', 'ভর্তি বেড'), sortValue: (o) => { const b = x.beds[o.id]; const all = b ? b.icuTotal + b.wardTotal : 0; return all ? Math.round(((all - b.icuFree - b.wardFree) / all) * 100) : -1; }, render: (o) => {
      const b = x.beds[o.id];
      const all = b ? b.icuTotal + b.wardTotal : 0;
      if (!all) return <span className="dt-muted">{t('No beds', 'বেড নেই')}</span>;
      const used = all - b.icuFree - b.wardFree;
      return <span className="ad-use"><span><i style={{ width: `${(used / all) * 100}%` }} className={used / all > 0.9 ? 'is-bad' : ''} /></span>{n(used)}/{n(all)}</span>;
    } },
    { key: 'doctors', header: t('Doctors', 'ডাক্তার'), align: 'right', sortValue: (o) => o.doctors, render: (o) => n(o.doctors) },
    { key: 'visits', header: t('Appointments', 'অ্যাপয়েন্টমেন্ট'), align: 'right', sortValue: (o) => o.visits, render: (o) => n(o.visits) },
    { key: 'income', header: t('Money taken', 'আয়'), align: 'right', sortValue: (o) => income.get(o.id) ?? 0, render: (o) => money(income.get(o.id) ?? 0) },
    { key: 'action', header: t('Action', 'কাজ'), align: 'right', isAction: true, render: (o) => <span className="ad-acts"><button type="button" className="ad-btn ad-btn--ghost" onClick={() => setForm(o)}>{t('Edit', 'বদলান')}<span className="sr-only"> {o.name}</span></button><button type="button" className={`ad-btn ${o.state === 'active' ? 'ad-btn--danger' : 'ad-btn--primary'}`} onClick={() => change(o)}>{o.state === 'active' ? t('Suspend', 'স্থগিত') : o.state === 'checking' ? t('Approve', 'অনুমোদন') : t('Reopen', 'চালু')}<span className="sr-only"> {o.name}</span></button></span> },
  ];
  return (
    <div className="ad-page">
      <PageHead title={t('Hospitals', 'হাসপাতাল')} subtitle={t('Hospitals, clinics, pharmacies and ambulance services that work on DocConnect.', 'ডককানেক্টে কাজ করা হাসপাতাল, ক্লিনিক, ফার্মেসি ও অ্যাম্বুলেন্স সেবা।')} actions={<button type="button" className="ad-btn ad-btn--primary" onClick={() => setForm('new')}><Plus size={16} aria-hidden="true" />{t('Add a hospital', 'হাসপাতাল যোগ করুন')}</button>} />
      <BuiltInNote />
      <div className="ad-grid ad-grid--stats">
        <StatCard label={t('All', 'মোট')} value={n(tenants.length)} tint="green" />
        <StatCard label={t('Waiting for approval', 'অনুমোদনের অপেক্ষায়')} value={n(tenants.filter((o) => o.state === 'checking').length)} tint="amber" />
        <StatCard label={t('Staff working in them', 'মোট কর্মী')} value={n(x.staff.filter((s) => s.active).length)} tint="blue" />
        <StatCard label={t('Plan value a month', 'মাসিক প্ল্যানের মূল্য')} value={money(tenants.filter((o) => o.state === 'active').reduce((s, o) => s + priceOf(o.plan, o.modules), 0))} sub={t('Nothing is charged yet', 'এখনো টাকা নেওয়া হয় না')} tint="orange" />
      </div>
      <Panel>
        <DataTable rows={rows} columns={columns} getId={(o) => o.id} csvName="hospitals" searchKeys={(o) => `${o.name} ${orgName(o.id)} ${o.regNo} ${AREAS[o.area].name.join(' ')} ${PLANS[o.plan].name[0]}`} onRowClick={(o) => set('open', o.id)}
          toolbarExtra={<><Segmented options={SCOPES} value={scope} onChange={(s) => set('state', s === 'all' ? '' : s)} nameOf={(s) => (s === 'all' ? t('All', 'সব') : p(ORG_STATE[s].name))} /><Choice label={t('Kind', 'ধরন')} value={kind} onChange={setKind} options={[['', t('Every kind', 'সব ধরন')], ...Object.entries(ORG_KINDS).map(([k, name]): [string, string] => [k, p(name)])]} /></>} />
      </Panel>
      {open ? <HospitalDrawer org={open} onClose={() => set('open', '')} onEdit={() => setForm(open)} onState={() => change(open)} /> : null}
      {form ? <HospitalForm org={form === 'new' ? undefined : form} onClose={() => setForm(null)} /> : null}
      {ask ? <ConfirmDialog ask={ask} onClose={() => setAsk(null)} /> : null}
    </div>
  );
};

export default Hospitals;
