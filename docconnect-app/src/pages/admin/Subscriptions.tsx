import { useMemo, useState } from 'react';
import { CalendarClock, CircleCheck, Repeat, Wallet } from 'lucide-react';
import { Choice, SampleNote } from '../../components/admin/Bits';
import ConfirmDialog, { type Ask } from '../../components/admin/ConfirmDialog';
import { DataTable, type Column } from '../../components/admin/DataTable';
import KpiCard from '../../components/admin/KpiCard';
import { Waiting } from '../../components/admin/SiteBits';
import SubDrawer from '../../components/admin/SubDrawer';
import TimeChart from '../../components/admin/TimeChart';
import { PAY_NAME, SUB_LOOK } from '../../components/admin/siteNames';
import { KeyVal, PageHead, Panel, Pill } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useSite } from '../../components/admin/useSite';
import { MODULES, MODULE_IDS, PLANS, PLAN_IDS } from '../../data/plans';
import { SUB_STATUS, type SubRow } from '../../lib/siteTypes';
import { plusMonths, subTotals } from '../../lib/subRules';

const MONTHS = 12;

const Subscriptions = () => {
  const { t, p, n, money, today, dateOf, orgName } = useAdmin();
  const { data, error, send, retry } = useSite<{ rows: SubRow[] }>({ type: 'subs' });
  const [status, setStatus] = useState('');
  const [plan, setPlan] = useState('');
  const [open, setOpen] = useState('');
  const [ask, setAsk] = useState<Ask | null>(null);
  const title = t('Subscriptions', 'সাবস্ক্রিপশন');
  const rows = useMemo(() => data?.rows ?? [], [data]);
  const sums = useMemo(() => subTotals(rows, today), [rows, today]);
  const months = useMemo(() => Array.from({ length: MONTHS }, (_, i) => plusMonths(`${today.slice(0, 7)}-01`, i - MONTHS + 1).slice(0, 7)), [today]);
  const perMonth = useMemo(() => months.map((m) => rows.flatMap((r) => r.payments).filter((x) => x.paidOn.startsWith(m)).reduce((s, x) => s + x.amount, 0)), [months, rows]);
  if (!data) return <Waiting title={title} error={error} retry={retry} />;
  const row = rows.find((r) => r.orgId === open);
  const shown = rows.filter((r) => (!status || r.status === status) && (!plan || r.plan === plan));
  const day = (d: string) => (d ? dateOf(d, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const none = <span className="dt-muted">{t('None', 'নেই')}</span>;
  const columns: Column<SubRow>[] = [
    { key: 'org', header: t('Hospital or clinic', 'হাসপাতাল বা ক্লিনিক'), grow: true, sortValue: (r) => r.name, csv: (r) => r.name, render: (r) => <span className="dt-user"><span><b>{orgName(r.orgId)}</b><em>{p(PLANS[r.plan].name)}</em></span></span> },
    { key: 'plan', header: t('Parts', 'অংশ'), csv: (r) => `${PLANS[r.plan].name[0]}; in: ${r.modules.join(' ') || '-'}; out: ${MODULE_IDS.filter((m) => !r.modules.includes(m)).join(' ') || '-'}`, render: (r) => (r.modules.length ? r.modules.map((m) => p(MODULES[m])).join(', ') : none) },
    { key: 'price', header: t('A month', 'মাসিক'), align: 'right', sortValue: (r) => r.price, csv: (r) => r.price, render: (r) => money(r.price) },
    { key: 'starts', header: t('From', 'শুরু'), sortValue: (r) => r.starts, csv: (r) => r.starts, render: (r) => day(r.starts) || none },
    { key: 'ends', header: t('Until', 'শেষ'), sortValue: (r) => r.ends, csv: (r) => r.ends, render: (r) => day(r.ends) || none },
    { key: 'status', header: t('Status', 'অবস্থা'), sortValue: (r) => r.status, csv: (r) => r.status, render: (r) => <Pill tone={SUB_LOOK[r.status].tone}>{p(SUB_LOOK[r.status].name)}</Pill> },
    { key: 'paid', header: t('Last payment', 'শেষ পেমেন্ট'), csv: (r) => (r.payments[0] ? `${r.payments[0].method} ${r.payments[0].txn}` : ''), render: (r) => (r.payments[0] ? <span className="dt-user"><span>{p(PAY_NAME[r.payments[0].method])}<em>{r.payments[0].txn}</em></span></span> : none) },
    { key: 'renew', header: t('Renews', 'নবায়ন'), sortValue: (r) => Number(r.autoRenew), csv: (r) => (r.autoRenew ? 'yes' : 'no'), render: (r) => (r.autoRenew ? t('Agreed', 'রাজি') : t('No', 'না')) },
  ];
  return (
    <div className="ad-page">
      <PageHead title={title} subtitle={t('Who bought what, until when, and the money that came in. There is no payment gateway, so payments are written down by hand.', 'কে কী কিনেছে, কত দিনের জন্য, কত টাকা এসেছে। পেমেন্ট গেটওয়ে নেই, তাই পেমেন্ট হাতে লেখা হয়।')} />
      {rows.some((r) => r.payments.some((x) => x.isSample)) ? <SampleNote>{t('Payments marked SAMPLE are invented for the demo.', 'SAMPLE লেখা পেমেন্টগুলো ডেমোর জন্য বানানো।')}</SampleNote> : null}
      <div className="ad-kpis">
        <KpiCard label={t('Active now', 'এখন চালু')} value={sums.active} Icon={CircleCheck} note={t(`${sums.bought} ever bought`, `মোট কিনেছে ${n(sums.bought)}`)} />
        <KpiCard label={t('This month', 'এই মাসে')} value={sums.month} Icon={Wallet} format={money} spark={perMonth} note={t(`${money(sums.today)} today`, `আজ ${money(sums.today)}`)} />
        <KpiCard label={t('Monthly recurring', 'প্রতি মাসের নিয়মিত আয়')} value={sums.mrr} Icon={Repeat} format={money} note={t('From active ones', 'চালুগুলো থেকে')} />
        <KpiCard label={t('Due within 7 days', '৭ দিনে নবায়ন')} value={sums.due7} Icon={CalendarClock} tone={sums.due7 ? 'hot' : 'plain'} note={t(`${sums.due30} within 30 days`, `৩০ দিনে ${n(sums.due30)}`)} />
      </div>
      <div className="ad-cols ad-cols--2-1">
        <Panel title={t('Money each month', 'প্রতি মাসের আয়')}><TimeChart kind="bars" labels={months.map((m) => dateOf(`${m}-01`, { month: 'short', year: '2-digit' }))} format={money} label={t('Subscription money each month', 'প্রতি মাসের সাবস্ক্রিপশন আয়')} series={[{ name: t('Money', 'টাকা'), data: perMonth, color: 2 }]} summary={t(`${money(sums.total)} in total so far.`, `এ পর্যন্ত মোট ${money(sums.total)}।`)} /></Panel>
        <Panel title={t('All subscriptions', 'সব সাবস্ক্রিপশন')}><KeyVal rows={[...SUB_STATUS.map((s) => [p(SUB_LOOK[s].name), n(sums[s])] as [string, string]), [t('Trial', 'ট্রায়াল'), t('Not offered', 'দেওয়া হয় না')], [t('All money', 'মোট আয়'), money(sums.total)]]} /></Panel>
      </div>
      <Panel>
        <DataTable rows={shown} columns={columns} getId={(r) => r.orgId} csvName="subscriptions" searchKeys={(r) => `${r.name} ${orgName(r.orgId)} ${r.district} ${r.payments.map((x) => x.txn).join(' ')}`} onRowClick={(r) => setOpen(r.orgId)}
          toolbarExtra={<><Choice label={t('Status', 'অবস্থা')} value={status} onChange={setStatus} options={[['', t('Every status', 'সব অবস্থা')], ...SUB_STATUS.map((s): [string, string] => [s, p(SUB_LOOK[s].name)])]} /><Choice label={t('Plan', 'প্ল্যান')} value={plan} onChange={setPlan} options={[['', t('Every plan', 'সব প্ল্যান')], ...PLAN_IDS.map((x): [string, string] => [x, p(PLANS[x].name)])]} /></>} />
      </Panel>
      {row ? <SubDrawer key={row.orgId} row={row} send={send} setAsk={setAsk} onClose={() => setOpen('')} /> : null}
      {ask ? <ConfirmDialog ask={ask} onClose={() => setAsk(null)} /> : null}
    </div>
  );
};

export default Subscriptions;
