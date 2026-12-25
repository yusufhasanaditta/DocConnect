import { useState } from 'react';
import { CalendarClock, PackageSearch, Pill as PillIcon, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Choice } from '../../components/admin/Bits';
import { DataTable, type Column } from '../../components/admin/DataTable';
import KpiCard from '../../components/admin/KpiCard';
import { change, lastDays, moneyPerDay, sum } from '../../components/admin/stats';
import TimeChart from '../../components/admin/TimeChart';
import { PageHead, Panel, Pill } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import type { Pair } from '../../data/careData';
import { dhakaDate } from '../../lib/careSlots';
import type { OrderRow, StockRow } from '../../lib/platformView';

const ORDER: Record<OrderRow['status'], [Pair, string]> = {
  placed: [['New', 'নতুন'], 'amber'], packed: [['Packed', 'প্যাক হয়েছে'], 'blue'], out: [['On the way', 'পথে আছে'], 'blue'], delivered: [['Delivered', 'পৌঁছেছে'], 'green'], cancelled: [['Cancelled', 'বাতিল'], 'slate'],
};

const Pharmacy = () => {
  const { t, p, n, money, day, ago, now, today, dateOf, platform: x, tenants, orgName } = useAdmin();
  const [org, setOrg] = useState('');
  const [why, setWhy] = useState('');
  const days = lastDays(today, 28);
  const sales = moneyPerDay(days, x.bills.filter((b) => b.kind === 'pharmacy' && (!org || b.orgId === org)));
  const stock = x.stock.filter((s) => (!org || s.orgId === org) && (!why || s.why === why));
  const orders = x.orders.filter((o) => !org || o.orgId === org).sort((a, b) => b.at - a.at);
  const isPast = (s: StockRow) => s.why === 'expiring' && s.expiry <= today;
  const stockCols: Column<StockRow>[] = [
    { key: 'drug', header: t('Medicine', 'ওষুধ'), grow: true, sortValue: (s) => s.drug, render: (s) => <span className="dt-user"><span><b>{s.drug}</b><em>{orgName(s.orgId)}</em></span></span> },
    { key: 'why', header: t('Problem', 'সমস্যা'), sortValue: (s) => s.why, render: (s) => <Pill tone={s.why === 'low' || isPast(s) ? 'red' : 'amber'}>{s.why === 'low' ? t('Running low', 'কমে গেছে') : isPast(s) ? t('Expired', 'মেয়াদ শেষ') : t('Expires soon', 'মেয়াদ শেষের দিকে')}</Pill> },
    { key: 'qty', header: t('Left', 'বাকি আছে'), align: 'right', sortValue: (s) => s.qty, render: (s) => n(s.qty) },
    { key: 'expiry', header: t('Expires', 'মেয়াদ'), sortValue: (s) => s.expiry, render: (s) => (s.expiry ? dateOf(s.expiry, { day: 'numeric', month: 'short', year: 'numeric' }) : '') },
  ];
  const orderCols: Column<OrderRow>[] = [
    { key: 'at', header: t('Ordered', 'অর্ডার'), sortValue: (o) => o.at, csv: (o) => dhakaDate(o.at), render: (o) => <span className="dt-user"><span><b>{ago(o.at, now)}</b><em>{day(dhakaDate(o.at))}</em></span></span> },
    { key: 'org', header: t('Pharmacy', 'ফার্মেসি'), grow: true, sortValue: (o) => orgName(o.orgId), render: (o) => orgName(o.orgId) },
    { key: 'mode', header: t('How', 'কীভাবে'), sortValue: (o) => o.mode, render: (o) => (o.mode === 'home' ? t('Home delivery', 'বাসায় পৌঁছানো') : t('Collected at the counter', 'কাউন্টার থেকে নেওয়া')) },
    { key: 'total', header: t('Total', 'মোট'), align: 'right', sortValue: (o) => o.total, render: (o) => money(o.total) },
    { key: 'status', header: t('Status', 'অবস্থা'), sortValue: (o) => o.status, render: (o) => <Pill tone={ORDER[o.status][1]}>{p(ORDER[o.status][0])}</Pill> },
  ];
  const isOpen = (o: OrderRow) => o.status !== 'delivered' && o.status !== 'cancelled';
  return (
    <div className="ad-page">
      <PageHead title={t('Pharmacy', 'ফার্মেসি')} subtitle={t('Stock that needs care, medicine orders and sales. Who bought what is not shown.', 'যে স্টকে নজর দরকার, ওষুধের অর্ডার ও বিক্রি। কে কী কিনেছেন তা দেখানো হয় না।')} actions={<><Choice label={t('Pharmacy', 'ফার্মেসি')} value={org} onChange={setOrg} options={[['', t('Every pharmacy', 'সব ফার্মেসি')], ...tenants.filter((o) => o.modules.includes('pharmacy')).map((o): [string, string] => [o.id, orgName(o.id)])]} /><Link className="ad-btn" to="/admin/medicines">{t('Medicine list', 'ওষুধের তালিকা')}</Link></>} />
      <div className="ad-kpis">
        <KpiCard label={t('Sales today', 'আজকের বিক্রি')} value={sales.at(-1)!} format={money} Icon={PillIcon} spark={sales.slice(-14)} delta={change(sales.slice(-14))} />
        <KpiCard label={t('Running low', 'কমে গেছে')} value={x.stock.filter((s) => s.why === 'low').length} Icon={PackageSearch} note={t('Medicines to buy', 'কিনতে হবে')} />
        <KpiCard label={t('Expired or expiring', 'মেয়াদ শেষ বা শেষের দিকে')} value={x.stock.filter((s) => s.why === 'expiring').length} Icon={CalendarClock} note={t('Within 60 days', '৬০ দিনের মধ্যে')} />
        <KpiCard label={t('Open orders', 'চলমান অর্ডার')} value={x.orders.filter(isOpen).length} Icon={Truck} note={t(`${x.orders.length} in all`, `মোট ${n(x.orders.length)}টি`)} />
      </div>
      <Panel title={t('Pharmacy sales, last 28 days', 'ফার্মেসির বিক্রি, গত ২৮ দিন')}><TimeChart kind="area" labels={days.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} format={money} label={t('Sales each day', 'প্রতিদিনের বিক্রি')} series={[{ name: t('Sales', 'বিক্রি'), data: sales, color: 1 }]} summary={t(`${money(sum(sales))} in all.`, `মোট ${money(sum(sales))}।`)} /></Panel>
      <Panel title={t('Stock alerts', 'স্টকের সতর্কতা')}><DataTable rows={stock} columns={stockCols} getId={(s) => s.id} searchKeys={(s) => `${s.drug} ${orgName(s.orgId)}`} csvName="stock-alerts" emptyNote={t('No medicine needs care now.', 'এখন কোনো ওষুধে নজর দরকার নেই।')} toolbarExtra={<Choice label={t('Problem', 'সমস্যা')} value={why} onChange={setWhy} options={[['', t('Every problem', 'সব সমস্যা')], ['low', t('Running low', 'কমে গেছে')], ['expiring', t('Expiry', 'মেয়াদ')]]} />} /></Panel>
      <Panel title={t('Medicine orders', 'ওষুধের অর্ডার')}><DataTable rows={orders} columns={orderCols} getId={(o) => o.id} searchKeys={(o) => orgName(o.orgId)} csvName="medicine-orders" emptyNote={t('No orders yet. They appear here as soon as a patient orders from a prescription.', 'এখনো কোনো অর্ডার নেই। রোগী প্রেসক্রিপশন থেকে অর্ডার করলেই এখানে আসবে।')} /></Panel>
    </div>
  );
};

export default Pharmacy;
