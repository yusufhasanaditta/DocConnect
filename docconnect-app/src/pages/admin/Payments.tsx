import { useMemo, useState } from 'react';
import { Banknote, HandCoins, ReceiptText, Undo2 } from 'lucide-react';
import { Choice } from '../../components/admin/Bits';
import { BarsH } from '../../components/admin/Charts';
import { DataTable, type Column } from '../../components/admin/DataTable';
import KpiCard from '../../components/admin/KpiCard';
import { Ring } from '../../components/admin/Rings';
import { BILL_NAME, change, grouped, lastDays, moneyPerDay, net, PAY_NAME, sum } from '../../components/admin/stats';
import TimeChart from '../../components/admin/TimeChart';
import { PageHead, Panel, Pill } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { careDoctor, SPECIALTIES } from '../../data/careData';
import { dhakaDate } from '../../lib/careSlots';
import type { MoneyRow } from '../../lib/platformView';

type State = 'paid' | 'due' | 'refunded' | 'void';
const stateOf = (b: MoneyRow): State => (b.isVoid ? 'void' : b.refunded > 0 ? 'refunded' : b.paid < b.total ? 'due' : 'paid');

const Payments = () => {
  const { t, p, n, money, dateOf, today, platform: x, tenants, orgName } = useAdmin();
  const [org, setOrg] = useState('');
  const [state, setState] = useState('');
  const NAME: Record<State, [string, string]> = { paid: [t('Paid', 'পরিশোধিত'), 'green'], due: [t('Money due', 'বাকি আছে'), 'amber'], refunded: [t('Refunded', 'ফেরত দেওয়া'), 'red'], void: [t('Void', 'বাতিল'), 'slate'] };
  const bills = useMemo(() => x.bills.filter((b) => !org || b.orgId === org).sort((a, b) => b.at - a.at), [x.bills, org]);
  const month = lastDays(today, 28);
  const income = moneyPerDay(month, bills);
  const due = sum(bills.filter((b) => !b.isVoid).map((b) => Math.max(0, b.total - b.paid)));
  const byDepartment = grouped(bills, (b) => (b.doctorId ? careDoctor(b.doctorId)?.specialty : undefined) ?? b.kind, net).filter((g) => g.total > 0);
  const nameOf = (key: string) => (key in SPECIALTIES ? p(SPECIALTIES[key as keyof typeof SPECIALTIES]) : p(BILL_NAME[key as MoneyRow['kind']]));
  const columns: Column<MoneyRow>[] = [
    { key: 'no', header: t('Bill', 'বিল'), sortValue: (b) => b.at, csv: (b) => b.no, render: (b) => <span className="dt-user"><span><b>#{n(b.no)}</b><em>{dateOf(dhakaDate(b.at), { day: 'numeric', month: 'short' })}</em></span></span> },
    { key: 'name', header: t('Patient', 'রোগী'), grow: true, sortValue: (b) => b.name, render: (b) => <span className="dt-user"><span><b>{b.name}</b><em>{orgName(b.orgId)}, {p(BILL_NAME[b.kind])}</em></span></span> },
    { key: 'by', header: t('Paid by', 'মাধ্যম'), sortValue: (b) => b.by, render: (b) => p(PAY_NAME[b.by]) },
    { key: 'total', header: t('Total', 'মোট'), align: 'right', sortValue: (b) => b.total, render: (b) => money(b.total) },
    { key: 'paid', header: t('Received', 'জমা'), align: 'right', sortValue: (b) => b.paid, render: (b) => money(b.paid) },
    { key: 'back', header: t('Refunded', 'ফেরত'), align: 'right', sortValue: (b) => b.refunded, render: (b) => (b.refunded ? money(b.refunded) : t('None', 'নেই')) },
    { key: 'state', header: t('Status', 'অবস্থা'), sortValue: stateOf, render: (b) => <Pill tone={NAME[stateOf(b)][1]}>{NAME[stateOf(b)][0]}</Pill> },
  ];
  return (
    <div className="ad-page">
      <PageHead title={t('Payments and income', 'পেমেন্ট ও আয়')} subtitle={t('Bills that hospitals, clinics and pharmacies wrote on DocConnect.', 'হাসপাতাল, ক্লিনিক ও ফার্মেসি ডককানেক্টে যে বিল করেছে।')} actions={<Choice label={t('Hospital', 'হাসপাতাল')} value={org} onChange={setOrg} options={[['', t('Every hospital', 'সব হাসপাতাল')], ...tenants.map((o): [string, string] => [o.id, orgName(o.id)])]} />} />
      <div className="ad-kpis">
        <KpiCard label={t('Today', 'আজ')} value={income.at(-1)!} format={money} Icon={Banknote} spark={income.slice(-14)} delta={change(income.slice(-14))} />
        <KpiCard label={t('Last 28 days', 'গত ২৮ দিন')} value={sum(income)} format={money} Icon={ReceiptText} note={t(`${bills.length} bills`, `${n(bills.length)}টি বিল`)} />
        <KpiCard label={t('Still owed', 'এখনো বাকি')} value={due} format={money} Icon={HandCoins} note={t('By patients, to the hospitals', 'রোগীদের কাছে হাসপাতালের পাওনা')} />
        <KpiCard label={t('Refunded', 'ফেরত দেওয়া')} value={sum(bills.map((b) => b.refunded))} format={money} Icon={Undo2} note={t(`${bills.filter((b) => b.refunded).length} bills`, `${n(bills.filter((b) => b.refunded).length)}টি বিল`)} />
      </div>
      <Panel title={t('Money taken each day', 'প্রতিদিনের আয়')}><TimeChart kind="bars" labels={month.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} label={t('Money taken each day', 'প্রতিদিনের আয়')} format={money} series={[{ name: t('Money taken', 'আয়'), data: income, color: 2 }]} summary={t(`${money(sum(income))} after refunds.`, `ফেরত বাদে ${money(sum(income))}।`)} /></Panel>
      <div className="ad-cols ad-cols--3">
        <Panel title={t('By hospital', 'হাসপাতাল অনুযায়ী')}><BarsH tone="orange" format={money} items={grouped(x.bills, (b) => b.orgId, net).slice(0, 7).map((g) => ({ name: orgName(g.key), value: g.total }))} /></Panel>
        <Panel title={t('By department', 'বিভাগ অনুযায়ী')}><BarsH tone="green" format={money} items={byDepartment.slice(0, 7).map((g) => ({ name: nameOf(g.key), value: g.total }))} /></Panel>
        <Panel title={t('How it was paid', 'যেভাবে টাকা এসেছে')}><Ring label={t('received', 'জমা')} format={money} parts={grouped(bills, (b) => b.by, net).map((g) => ({ name: p(PAY_NAME[g.key as MoneyRow['by']]), value: g.total, color: { cash: 1, bkash: 4, card: 3 }[g.key] ?? 5 }))} /></Panel>
      </div>
      <p className="ad-note">{t('Refunds are given at the hospital’s own desk, by staff who are allowed to. DocConnect holds no money, so there are no payouts to make: each hospital is paid directly by its patients.', 'ফেরত দেন হাসপাতালের নিজের ডেস্কের অনুমতি পাওয়া কর্মী। ডককানেক্ট কোনো টাকা রাখে না, তাই কাউকে টাকা পাঠানোরও কিছু নেই: রোগীরা সরাসরি হাসপাতালকে দেন।')}</p>
      <Panel><DataTable rows={bills.filter((b) => !state || stateOf(b) === state)} columns={columns} getId={(b) => b.id} csvName="payments" searchKeys={(b) => `${b.name} ${b.no} ${orgName(b.orgId)}`} toolbarExtra={<Choice label={t('Status', 'অবস্থা')} value={state} onChange={setState} options={[['', t('Every status', 'সব অবস্থা')], ...Object.entries(NAME).map(([k, [name]]): [string, string] => [k, name])]} />} /></Panel>
    </div>
  );
};

export default Payments;
