import { useState } from 'react';
import { CalendarDays, Download, Eye, MapPin, MonitorSmartphone, Radio, Siren, UserPlus, Users } from 'lucide-react';
import { SampleNote } from '../../components/admin/Bits';
import { BarsH } from '../../components/admin/Charts';
import { DataTable, type Column } from '../../components/admin/DataTable';
import KpiCard from '../../components/admin/KpiCard';
import { Waiting } from '../../components/admin/SiteBits';
import TimeChart from '../../components/admin/TimeChart';
import { KeyVal, PageHead, Panel, Segmented } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useSite } from '../../components/admin/useSite';
import { plusDays } from '../../lib/careSlots';
import type { Count, TrafficDay, TrafficReport } from '../../lib/siteTypes';

const RANGES = ['1', '7', '30', '90', '0'] as const;
const VIEWS = ['visits', 'apps', 'use'] as const;

const List = ({ title, items, empty }: { title: string; items: Count[]; empty?: string }) => {
  const { t, n } = useAdmin();
  return <Panel title={title}>{items.length ? <BarsH tone="green" format={(v) => n(v.toLocaleString('en-IN'))} items={items.map((x) => ({ name: x.name, value: x.n }))} /> : <p className="ad-muted">{empty ?? t('Nothing yet in these days.', 'এই দিনগুলোতে এখনো কিছু নেই।')}</p>}</Panel>;
};

const Visitors = () => {
  const { t, n, today, dateOf, day } = useAdmin();
  const [range, setRange] = useState<(typeof RANGES)[number]>('30');
  const [view, setView] = useState<(typeof VIEWS)[number]>('visits');
  const [own, setOwn] = useState({ from: plusDays(today, -29), to: today });
  const [from, to] = range === '0' ? [own.from, own.to] : [plusDays(today, 1 - Number(range)), today];
  const { data: x, error, retry, isOld } = useSite<TrafficReport>({ type: 'site.traffic', from, to });
  const title = t('Visitors and app', 'ভিজিটর ও অ্যাপ');
  if (!x) return <Waiting title={title} error={error} retry={retry} />;
  const total = (k: Exclude<keyof TrafficDay, 'day'>) => x.days.reduce((s, d) => s + d[k], 0);
  const labels = x.days.map((d) => dateOf(d.day, { day: 'numeric', month: 'short' }));
  const line = (k: Exclude<keyof TrafficDay, 'day'>) => x.days.map((d) => d[k]);
  const column = (k: Exclude<keyof TrafficDay, 'day'>, header: string): Column<TrafficDay> => ({ key: k, header, align: 'right', sortValue: (d) => d[k], csv: (d) => d[k], render: (d) => n(d[k].toLocaleString('en-IN')) });
  const dayColumn: Column<TrafficDay> = { key: 'day', header: t('Day', 'দিন'), grow: true, sortValue: (d) => d.day, csv: (d) => d.day, render: (d) => day(d.day) };
  const columns = {
    visits: [dayColumn, column('visits', t('Visits', 'ভিজিট')), column('visitors', t('Different people', 'আলাদা মানুষ')), column('fresh', t('First time', 'প্রথমবার')), column('views', t('Pages opened', 'খোলা পাতা'))],
    apps: [dayColumn, column('android', t('Android clicks', 'অ্যান্ড্রয়েড ক্লিক')), column('ios', t('iPhone clicks', 'আইফোন ক্লিক')), column('web', t('Browser clicks', 'ব্রাউজার ক্লিক')), column('installs', t('Installs told', 'জানা ইনস্টল'))],
    use: [dayColumn, column('signups', t('New accounts', 'নতুন অ্যাকাউন্ট')), column('appointments', t('Appointments', 'অ্যাপয়েন্টমেন্ট')), column('searches', t('Looked up', 'খোঁজা')), column('mapSearches', t('Map searches', 'ম্যাপে খোঁজা')), column('emergencies', t('Emergency calls', 'জরুরি কল'))],
  }[view];
  const clicks = total('android') + total('ios') + total('web');
  return (
    <div className="ad-page" aria-busy={isOld}>
      <PageHead title={title} subtitle={t('Counted by our own server. No cookie, no visitor number, and nobody who asked not to be tracked.', 'আমাদের নিজের সার্ভারে গোনা। কুকি নেই, ভিজিটরের কোনো নম্বর নেই, যিনি ট্র্যাক না করতে বলেছেন তাঁকে গোনা হয় না।')} />
      {x.isSample ? <SampleNote>{t('Accounts, appointments and emergency calls here include sample records. Visits are real.', 'এখানে অ্যাকাউন্ট, অ্যাপয়েন্টমেন্ট ও জরুরি কলে নমুনা রেকর্ড আছে। ভিজিট আসল।')}</SampleNote> : null}
      <div className="ad-toolbar">
        <Segmented options={VIEWS} value={view} onChange={setView} nameOf={(v) => ({ visits: t('Visitors', 'ভিজিটর'), apps: t('App downloads', 'অ্যাপ ডাউনলোড'), use: t('What people did', 'মানুষ কী করেছে') })[v]} />
        <Segmented options={RANGES} value={range} onChange={setRange} nameOf={(r) => (r === '0' ? t('Own dates', 'নিজের তারিখ') : r === '1' ? t('Today', 'আজ') : t(`${r} days`, `${n(r)} দিন`))} />
        {range === '0' ? <><label className="ad-date">{t('From', 'থেকে')}<input className="ad-input" type="date" value={own.from} max={own.to} onChange={(e) => e.target.value && setOwn({ ...own, from: e.target.value })} /></label><label className="ad-date">{t('To', 'পর্যন্ত')}<input className="ad-input" type="date" value={own.to} min={own.from} max={today} onChange={(e) => e.target.value && setOwn({ ...own, to: e.target.value })} /></label></> : null}
      </div>
      {view === 'visits' ? (
        <>
          <div className="ad-kpis">
            <KpiCard label={t('Here now', 'এখন আছেন')} value={x.live} Icon={Radio} note={t('Last 3 minutes', 'গত ৩ মিনিট')} />
            <KpiCard label={t('Different people', 'আলাদা মানুষ')} value={x.range.visitors} Icon={Users} spark={line('visitors')} note={t('In these days', 'এই দিনগুলোতে')} />
            <KpiCard label={t('Visits', 'ভিজিট')} value={x.range.visits} Icon={CalendarDays} spark={line('visits')} />
            <KpiCard label={t('Pages opened', 'খোলা পাতা')} value={total('views')} Icon={Eye} spark={line('views')} />
          </div>
          <div className="ad-cols ad-cols--2-1">
            <Panel title={t('Each day', 'প্রতিদিন')}><TimeChart kind="area" labels={labels} label={t('Visits and people each day', 'প্রতিদিনের ভিজিট ও মানুষ')} series={[{ name: t('Visits', 'ভিজিট'), data: line('visits'), color: 1 }, { name: t('Different people', 'আলাদা মানুষ'), data: line('visitors'), color: 2 }]} summary={x.since ? t(`Counting since ${day(x.since)}.`, `${day(x.since)} থেকে গোনা হচ্ছে।`) : t('Counting has not started.', 'গোনা এখনো শুরু হয়নি।')} /></Panel>
            <Panel title={t('People and visits', 'মানুষ ও ভিজিট')}><KeyVal rows={[...([[t('Today', 'আজ'), x.today], [t('7 days', '৭ দিন'), x.week], [t('30 days', '৩০ দিন'), x.month], [t('From the start', 'শুরু থেকে'), x.all]] as const).map(([k, w]) => [k, `${n(w.visitors)} / ${n(w.visits)}`] as [string, string]), [t('First time', 'প্রথমবার'), n(x.range.fresh)], [t('Came back', 'আবার এসেছেন'), n(Math.max(0, x.range.visitors - x.range.fresh))]]} /></Panel>
          </div>
          <div className="ad-cols ad-cols--3"><List title={t('Pages', 'পাতা')} items={x.pages} /><List title={t('Where they came from', 'কোথা থেকে এসেছেন')} items={x.sources} /><List title={t('City', 'শহর')} items={x.cities} empty={t('Only known on the live site, where the host tells the city.', 'শুধু লাইভ সাইটে জানা যায়, হোস্ট শহর জানালে।')} /></div>
          <div className="ad-cols ad-cols--1-1"><List title={t('Device', 'ডিভাইস')} items={x.devices} /><List title={t('Browser', 'ব্রাউজার')} items={x.browsers} /></div>
        </>
      ) : view === 'apps' ? (
        <>
          <div className="ad-kpis">
            <KpiCard label={t('Download clicks', 'ডাউনলোড ক্লিক')} value={clicks} Icon={Download} note={t('Clicks, not installs', 'ক্লিক, ইনস্টল নয়')} />
            <KpiCard label={t('Android clicks', 'অ্যান্ড্রয়েড ক্লিক')} value={total('android')} Icon={MonitorSmartphone} />
            <KpiCard label={t('iPhone clicks', 'আইফোন ক্লিক')} value={total('ios')} Icon={MonitorSmartphone} />
            <KpiCard label={t('Installs told', 'জানা ইনস্টল')} value={total('installs')} Icon={Download} note={t('Only Chrome and Edge tell us', 'শুধু ক্রোম ও এজ জানায়')} />
          </div>
          <Panel title={t('Clicks each day', 'প্রতিদিনের ক্লিক')}><TimeChart kind="bars" labels={labels} label={t('Download clicks each day', 'প্রতিদিনের ডাউনলোড ক্লিক')} series={[{ name: 'Android', data: line('android'), color: 2 }, { name: 'iPhone', data: line('ios'), color: 1 }, { name: t('Browser', 'ব্রাউজার'), data: line('web'), color: 3 }]} summary={t(`${clicks} clicks. iPhones never tell when an app was installed, so the true number is not known.`, `${n(clicks)}টি ক্লিক। আইফোন ইনস্টলের খবর দেয় না, তাই আসল সংখ্যা জানা যায় না।`)} /></Panel>
          <div className="ad-cols ad-cols--1-1"><List title={t('Page they clicked on', 'যে পাতায় ক্লিক')} items={x.downloadPages} /><List title={t('App version', 'অ্যাপ ভার্সন')} items={x.versions} /></div>
        </>
      ) : (
        <>
          <div className="ad-kpis">
            <KpiCard label={t('New accounts', 'নতুন অ্যাকাউন্ট')} value={total('signups')} Icon={UserPlus} spark={line('signups')} />
            <KpiCard label={t('Appointments', 'অ্যাপয়েন্টমেন্ট')} value={total('appointments')} Icon={CalendarDays} spark={line('appointments')} />
            <KpiCard label={t('Map searches', 'ম্যাপে খোঁজা')} value={total('mapSearches')} Icon={MapPin} spark={line('mapSearches')} />
            <KpiCard label={t('Emergency calls', 'জরুরি কল')} value={total('emergencies')} Icon={Siren} />
          </div>
          <Panel title={t('Each day', 'প্রতিদিন')}><TimeChart kind="area" labels={labels} label={t('Accounts and appointments each day', 'প্রতিদিনের অ্যাকাউন্ট ও অ্যাপয়েন্টমেন্ট')} series={[{ name: t('Appointments', 'অ্যাপয়েন্টমেন্ট'), data: line('appointments'), color: 1 }, { name: t('New accounts', 'নতুন অ্যাকাউন্ট'), data: line('signups'), color: 2 }]} summary={t(`${total('searches')} times a doctor, place or field was opened.`, `ডাক্তার, জায়গা বা বিষয় খোলা হয়েছে ${n(total('searches'))} বার।`)} /></Panel>
          <div className="ad-cols ad-cols--3"><List title={t('Doctors people opened', 'যে ডাক্তারদের দেখা হয়েছে')} items={x.doctors} /><List title={t('Hospitals people opened', 'যে হাসপাতাল দেখা হয়েছে')} items={x.places} /><List title={t('Fields', 'বিষয়')} items={x.specialties} /></div>
        </>
      )}
      <Panel><DataTable key={view} rows={[...x.days].reverse()} columns={columns} getId={(d) => d.day} csvName={`${view}-${x.from}-${x.to}`} pageSize={14} /></Panel>
    </div>
  );
};

export default Visitors;
