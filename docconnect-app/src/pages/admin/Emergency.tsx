import { useState } from 'react';
import { Ambulance, Banknote, CircleCheck, Siren } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MapPanel } from '../../components/admin/Bits';
import { DataTable, type Column } from '../../components/admin/DataTable';
import KpiCard from '../../components/admin/KpiCard';
import { isRunning, lastDays, perDay, sum } from '../../components/admin/stats';
import TimeChart from '../../components/admin/TimeChart';
import { TRIP_LINE, TRIP_STEP } from '../../components/admin/tripSteps';
import { Empty, PageHead, Panel, Pill, Segmented } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useMapPoints } from '../../components/admin/useMapPoints';
import { VEHICLES } from '../../data/plans';
import { dhakaDate } from '../../lib/careSlots';
import { tripPosition } from '../../lib/tripPosition';
import type { TripRow } from '../../lib/platformView';

const SCOPES = ['all', 'live', 'done'] as const;

const Emergency = () => {
  const navigate = useNavigate();
  const { t, p, n, money, ago, dateOf, now, today, platform: x, orgName } = useAdmin();
  const points = useMapPoints('ambulance');
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('all');
  const live = x.trips.filter(isRunning).sort((a, b) => a.at - b.at);
  const done = x.trips.filter((q) => q.status === 'done');
  const days = lastDays(today, 28);
  const calls = perDay(days, x.trips, (q) => dhakaDate(q.at));
  const rows = x.trips.filter((q) => scope === 'all' || isRunning(q) === (scope === 'live')).sort((a, b) => b.at - a.at);
  const columns: Column<TripRow>[] = [
    { key: 'at', header: t('Called', 'কল'), sortValue: (q) => q.at, csv: (q) => dhakaDate(q.at), render: (q) => ago(q.at, now) },
    { key: 'plate', header: t('Ambulance', 'অ্যাম্বুলেন্স'), grow: true, sortValue: (q) => q.plate, render: (q) => <span className="dt-user"><span><b>{q.plate || t('Not given yet', 'এখনো দেওয়া হয়নি')}</b><em>{q.orgId ? orgName(q.orgId) : t('Open to every service', 'সব সেবার জন্য খোলা')}{q.driver ? `, ${q.driver}` : ''}</em></span></span> },
    { key: 'kind', header: t('Kind', 'ধরন'), sortValue: (q) => q.kind, render: (q) => p(VEHICLES[q.kind].name) },
    { key: 'to', header: t('Going to', 'গন্তব্য'), sortValue: (q) => q.toName, render: (q) => q.toName || t('Not set', 'ঠিক হয়নি') },
    { key: 'fare', header: t('Fare', 'ভাড়া'), align: 'right', sortValue: (q) => q.fare, render: (q) => money(q.fare) },
    { key: 'status', header: t('Status', 'অবস্থা'), sortValue: (q) => q.status, render: (q) => <Pill tone={TRIP_STEP[q.status].tone}>{p(TRIP_STEP[q.status].name)}</Pill> },
  ];
  return (
    <div className="ad-page">
      <PageHead title={t('Emergency and ambulances', 'জরুরি ও অ্যাম্বুলেন্স')} subtitle={t('Pickup points are shown to about 100 metres, without the caller’s name or number.', 'রোগীর অবস্থান প্রায় ১০০ মিটার পর্যন্ত দেখানো হয়, নাম বা নম্বর ছাড়া।')} />
      <div className="ad-kpis">
        <KpiCard label={t('Running now', 'এখন চলছে')} value={live.length} Icon={Siren} tone={live.length ? 'hot' : 'plain'} note={t(`${live.filter((q) => q.status === 'asked').length} waiting for a driver`, `${n(live.filter((q) => q.status === 'asked').length)}টি চালকের অপেক্ষায়`)} />
        <KpiCard label={t('Ambulances on duty', 'ডিউটিতে অ্যাম্বুলেন্স')} value={x.vehicles.filter((v) => v.on).length} Icon={Ambulance} note={t(`${x.vehicles.length} in all`, `মোট ${n(x.vehicles.length)}টি`)} />
        <KpiCard label={t('Trips finished', 'শেষ হওয়া ট্রিপ')} value={done.length} Icon={CircleCheck} spark={calls.slice(-14)} note={t('In the records', 'রেকর্ডে')} />
        <KpiCard label={t('Fares', 'ভাড়া')} value={sum(done.map((q) => q.fare))} format={money} Icon={Banknote} note={t('From finished trips', 'শেষ হওয়া ট্রিপ থেকে')} />
      </div>
      <div className="ad-cols ad-cols--2-1">
        <Panel title={t('Live map', 'লাইভ ম্যাপ')} className="is-flush"><MapPanel points={points} onOpen={navigate} height={460} withCountry={false} /></Panel>
        <Panel title={t('Live calls', 'চলমান কল')}>
          {live.length ? <ul className="trips">{live.map((q) => {
            const at = TRIP_LINE.indexOf(q.status);
            const { minutesLeft } = tripPosition(q, x.places.find((o) => o.id === q.orgId), now);
            return (
              <li key={q.id}>
                <p><b>{q.plate || p(VEHICLES[q.kind].name)}</b><Pill tone={TRIP_STEP[q.status].tone}>{p(TRIP_STEP[q.status].name)}</Pill></p>
                <span>{q.orgId ? orgName(q.orgId) : t('Nobody has taken it yet', 'কেউ এখনো নেননি')}, {ago(q.at, now)}{minutesLeft ? `, ${t(`about ${minutesLeft} min left`, `আনুমানিক ${n(minutesLeft)} মিনিট বাকি`)}` : ''}</span>
                <ol aria-label={t(`Step ${at + 1} of ${TRIP_LINE.length}`, `${n(TRIP_LINE.length)} ধাপের ${n(at + 1)}`)}>{TRIP_LINE.map((s, i) => <li key={s} className={i <= at ? 'is-on' : ''} title={p(TRIP_STEP[s].name)} />)}</ol>
              </li>
            );
          })}</ul> : <Empty icon={<Ambulance size={24} />} title={t('No call is running', 'কোনো কল চলছে না')} note={t('A new call appears here and on the map by itself.', 'নতুন কল এলে এখানে ও ম্যাপে নিজেই দেখা যাবে।')} />}
        </Panel>
      </div>
      <Panel title={t('Calls each day', 'প্রতিদিনের কল')}><TimeChart kind="bars" height={170} labels={days.map((d) => dateOf(d, { day: 'numeric', month: 'short' }))} label={t('Ambulance calls each day', 'প্রতিদিনের অ্যাম্বুলেন্স কল')} series={[{ name: t('Calls', 'কল'), data: calls, color: 4 }]} summary={t(`${sum(calls)} calls in 28 days.`, `২৮ দিনে ${n(sum(calls))}টি কল।`)} /></Panel>
      <Panel><DataTable rows={rows} columns={columns} getId={(q) => q.id} searchKeys={(q) => `${q.plate} ${q.driver} ${q.toName} ${orgName(q.orgId)}`} csvName="ambulance-trips" toolbarExtra={<Segmented options={SCOPES} value={scope} onChange={setScope} nameOf={(s) => ({ all: t('All', 'সব'), live: t('Running', 'চলমান'), done: t('Finished', 'শেষ') })[s]} />} /></Panel>
    </div>
  );
};

export default Emergency;
