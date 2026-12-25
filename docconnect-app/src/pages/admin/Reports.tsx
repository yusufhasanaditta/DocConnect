import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { DataTable, type Column } from '../../components/admin/DataTable';
import { grouped, missedRate, moneyPerDay, net, stageOf, sum, visitsPerDay } from '../../components/admin/stats';
import TimeChart from '../../components/admin/TimeChart';
import { KeyVal, PageHead, Panel, Segmented } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { dhakaDate, plusDays } from '../../lib/careSlots';

const RANGES = [7, 14, 28, 0] as const;
const BY = ['hospital', 'doctor', 'day'] as const;
const MOST_DAYS = 120;
interface Row { id: string; name: string; visits: number; done: number; missed: number; bills: number; money: number }

const Reports = () => {
  const { t, n, money, day, dateOf, today, platform: x, orgName, doctorName } = useAdmin();
  const [range, setRange] = useState<string>('28');
  const [own, setOwn] = useState({ from: plusDays(today, -27), to: today });
  const [by, setBy] = useState<(typeof BY)[number]>('hospital');
  const [from, to] = range === '0' ? [own.from, own.to] : [plusDays(today, 1 - Number(range)), today];
  const days = useMemo(() => {
    const list: string[] = [];
    for (let d = from; d <= to && list.length < MOST_DAYS; d = plusDays(d, 1)) list.push(d);
    return list;
  }, [from, to]);
  const visits = x.visits.filter((v) => v.date >= from && v.date <= (days.at(-1) ?? to));
  const bills = x.bills.filter((b) => { const d = dhakaDate(b.at); return d >= from && d <= (days.at(-1) ?? to); });
  const keys = { hospital: (v: { orgId: string }) => v.orgId, doctor: (v: { doctorId: string }) => v.doctorId };
  const rows: Row[] = [...new Set(by === 'day' ? days : [...visits.map(keys[by]), ...bills.map(keys[by])])].map((id) => {
    const vs = visits.filter((v) => (by === 'day' ? v.date : keys[by](v)) === id && v.status !== 'cancelled');
    const bs = bills.filter((b) => (by === 'day' ? dhakaDate(b.at) : keys[by](b)) === id);
    return { id: id || 'none', name: by === 'day' ? day(id) : by === 'doctor' ? (id ? doctorName(id) : t('No doctor on the bill', 'বিলে ডাক্তার নেই')) : orgName(id), visits: vs.length, done: vs.filter((v) => v.status === 'done').length, missed: vs.filter((v) => stageOf(v, today) === 'missed').length, bills: bs.length, money: sum(bs.map(net)) };
  }).sort((a, b) => (by === 'day' ? b.id.localeCompare(a.id) : b.money - a.money || b.visits - a.visits));
  const labels = days.map((d) => dateOf(d, { day: 'numeric', month: 'short' }));
  const [perDayVisits, perDayMoney] = [visitsPerDay(days, visits), moneyPerDay(days, bills)];
  const best = grouped(bills.filter((b) => b.orgId), (b) => b.orgId, net)[0];
  const columns: Column<Row>[] = [
    { key: 'name', header: { hospital: t('Hospital', 'হাসপাতাল'), doctor: t('Doctor', 'ডাক্তার'), day: t('Day', 'দিন') }[by], grow: true, sortValue: (r) => (by === 'day' ? r.id : r.name), csv: (r) => (by === 'day' ? r.id : r.name), render: (r) => <b>{r.name}</b> },
    { key: 'visits', header: t('Appointments', 'অ্যাপয়েন্টমেন্ট'), align: 'right', sortValue: (r) => r.visits, render: (r) => n(r.visits) },
    { key: 'done', header: t('Seen', 'দেখা হয়েছে'), align: 'right', sortValue: (r) => r.done, render: (r) => n(r.done) },
    { key: 'missed', header: t('Did not come', 'আসেননি'), align: 'right', sortValue: (r) => r.missed, render: (r) => n(r.missed) },
    { key: 'bills', header: t('Bills', 'বিল'), align: 'right', sortValue: (r) => r.bills, render: (r) => n(r.bills) },
    { key: 'money', header: t('Money taken', 'আয়'), align: 'right', sortValue: (r) => r.money, render: (r) => money(r.money) },
  ];
  return (
    <div className="ad-page ad-report">
      <PageHead title={t('Reports', 'রিপোর্ট')} subtitle={`${dateOf(from, { day: 'numeric', month: 'long', year: 'numeric' })} ${t('to', 'থেকে')} ${dateOf(days.at(-1) ?? to, { day: 'numeric', month: 'long', year: 'numeric' })}`} actions={<button type="button" className="ad-btn ad-btn--primary" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />{t('Print or save as PDF', 'প্রিন্ট বা পিডিএফ')}</button>} />
      <div className="ad-toolbar no-print">
        <Segmented options={RANGES.map(String)} value={range} onChange={setRange} nameOf={(r) => (r === '0' ? t('Own dates', 'নিজের তারিখ') : t(`${r} days`, `${n(r)} দিন`))} />
        {range === '0' ? <><label className="ad-date">{t('From', 'থেকে')}<input className="ad-input" type="date" value={own.from} max={own.to} onChange={(e) => e.target.value && setOwn({ ...own, from: e.target.value })} /></label><label className="ad-date">{t('To', 'পর্যন্ত')}<input className="ad-input" type="date" value={own.to} min={own.from} onChange={(e) => e.target.value && setOwn({ ...own, to: e.target.value })} /></label></> : null}
      </div>
      {x.sample ? <p className="ad-note">{t('This report is made from sample records.', 'এই রিপোর্ট নমুনা রেকর্ড থেকে বানানো।')}</p> : null}
      <Panel title={t('Summary', 'সারাংশ')}>
        <KeyVal rows={[[t('Appointments', 'অ্যাপয়েন্টমেন্ট'), n(sum(perDayVisits))], [t('Patients seen', 'রোগী দেখা হয়েছে'), n(visits.filter((v) => v.status === 'done').length)], [t('Did not come', 'আসেননি'), `${n(missedRate(visits, today))}%`], [t('Money taken, after refunds', 'আয়, ফেরত বাদে'), money(sum(perDayMoney))], [t('Average for one bill', 'বিলপ্রতি গড়'), money(bills.length ? Math.round(sum(bills.map(net)) / bills.length) : 0)], [t('Highest income', 'সর্বোচ্চ আয়'), best ? `${orgName(best.key)}, ${money(best.total)}` : t('None', 'নেই')]]} />
      </Panel>
      {days.length > 1 ? <div className="ad-cols ad-cols--1-1">
        <Panel title={t('Appointments', 'অ্যাপয়েন্টমেন্ট')}><TimeChart kind="area" labels={labels} label={t('Appointments each day', 'প্রতিদিনের অ্যাপয়েন্টমেন্ট')} series={[{ name: t('Appointments', 'অ্যাপয়েন্টমেন্ট'), data: perDayVisits, color: 1 }]} summary={t(`${sum(perDayVisits)} in all`, `মোট ${n(sum(perDayVisits))}টি`)} /></Panel>
        <Panel title={t('Money taken', 'আয়')}><TimeChart kind="bars" labels={labels} format={money} label={t('Money taken each day', 'প্রতিদিনের আয়')} series={[{ name: t('Money taken', 'আয়'), data: perDayMoney, color: 2 }]} summary={money(sum(perDayMoney))} /></Panel>
      </div> : null}
      <Panel><DataTable key={by} rows={rows} columns={columns} getId={(r) => r.id} searchKeys={(r) => r.name} csvName={`report-${by}-${from}-${to}`} pageSize={31} toolbarExtra={<Segmented options={BY} value={by} onChange={setBy} nameOf={(b) => ({ hospital: t('By hospital', 'হাসপাতাল'), doctor: t('By doctor', 'ডাক্তার'), day: t('By day', 'দিন') })[b]} />} /></Panel>
    </div>
  );
};

export default Reports;
