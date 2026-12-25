import { useMemo } from 'react';
import { Ambulance, Banknote, Building2, CalendarDays, ClipboardCheck, Siren, Stethoscope, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BuiltInNote, MapPanel, SampleNote } from '../../components/admin/Bits';
import KpiCard from '../../components/admin/KpiCard';
import { actionName } from '../../components/admin/auditNames';
import { Dial, Ring } from '../../components/admin/Rings';
import TimeChart from '../../components/admin/TimeChart';
import { useMapPoints } from '../../components/admin/useMapPoints';
import { change, grouped, isRunning, lastDays, moneyPerDay, net, PAY_NAME, STAGES, stageOf, sum, visitsPerDay } from '../../components/admin/stats';
import { PageHead, Panel, Pill } from '../../components/admin/ui';
import { useAdmin } from '../../components/admin/useAdmin';
import { useCare } from '../../context/careContext';
import { CARE_DOCTORS } from '../../data/careData';
import { dhakaDate } from '../../lib/careSlots';

const Overview = () => {
  const navigate = useNavigate();
  const { view } = useCare();
  const { t, p, n, money, dateOf, ago, now, today, platform: x, tenants, orgName, doctorName, alerts } = useAdmin();
  const points = useMapPoints();
  const s = useMemo(() => {
    const month = lastDays(today, 28);
    const visits = visitsPerDay(month, x.visits);
    const income = moneyPerDay(month, x.bills);
    const newPatients = month.map((d) => x.patients.filter((q) => dhakaDate(q.since) === d).length);
    const recent = x.visits.filter((v) => v.date >= month[0] && v.date <= today);
    return {
      month, visits, income, newPatients,
      hospitals: grouped(x.bills.filter((b) => b.orgId), (b) => b.orgId, net).slice(0, 5),
      doctors: grouped(recent.filter((v) => v.status === 'done'), (v) => v.doctorId).slice(0, 5),
      pay: grouped(x.bills, (b) => b.by, net),
      thisMonth: sum(x.bills.filter((b) => dhakaDate(b.at).slice(0, 7) === today.slice(0, 7)).map(net)),
    };
  }, [x, today]);
  const todays = x.visits.filter((v) => v.date === today && v.status !== 'cancelled');
  const running = x.trips.filter(isRunning);
  const beds = Object.values(x.beds);
  const [icuFree, icuAll] = [sum(beds.map((b) => b.icuFree)), sum(beds.map((b) => b.icuTotal))];
  const [wardFree, wardAll] = [sum(beds.map((b) => b.wardFree)), sum(beds.map((b) => b.wardTotal))];
  const atWork = CARE_DOCTORS.filter((d) => ['now', 'chamber'].includes(view.presence[d.id].status)).length;
  const labels = s.month.map((d) => dateOf(d, { day: 'numeric', month: 'short' }));
  const waiting = tenants.filter((o) => o.state === 'checking').length + view.medFixes.filter((m) => m.status === 'waiting').length;
  const week = (list: number[]) => change(list.slice(-14));
  const taken = (free: number, all: number) => (all ? (all - free) / all : 0);
  const toneOf = (share: number) => (share > 0.9 ? 'bad' : share > 0.75 ? 'warn' : 'good');
  const stages = grouped(todays, (v) => stageOf(v, today));

  return (
    <div className="ad-page">
      <PageHead title={t('Overview', 'এক নজরে')} subtitle={dateOf(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} actions={<Link className="ad-btn ad-btn--primary" to="/admin/reports">{t('Open reports', 'রিপোর্ট দেখুন')}</Link>} />
      {x.sample ? <SampleNote /> : <BuiltInNote />}
      <div className="ad-kpis">
        <KpiCard label={t('Appointments today', 'আজকের অ্যাপয়েন্টমেন্ট')} value={todays.length} Icon={CalendarDays} to="/admin/appointments" spark={s.visits.slice(-14)} delta={week(s.visits)} />
        <KpiCard label={t('Money taken today', 'আজকের আয়')} value={s.income.at(-1)!} format={money} Icon={Banknote} to="/admin/payments" spark={s.income.slice(-14)} delta={week(s.income)} />
        <KpiCard label={t('Money taken this month', 'এই মাসের আয়')} value={s.thisMonth} format={money} Icon={Banknote} to="/admin/payments" note={t('Refunds taken off', 'ফেরত বাদ দিয়ে')} />
        <KpiCard label={t('Active emergencies', 'চলমান জরুরি কল')} value={running.length} Icon={Siren} to="/admin/emergency" tone={running.length ? 'hot' : 'plain'} note={t(`${x.vehicles.filter((v) => v.on).length} ambulances on duty`, `${n(x.vehicles.filter((v) => v.on).length)}টি অ্যাম্বুলেন্স ডিউটিতে`)} />
        <KpiCard label={t('Patients', 'রোগী')} value={x.patients.length} Icon={Users} to="/admin/patients" spark={s.newPatients.slice(-14)} note={t(`${sum(s.newPatients.slice(-7))} new in 7 days`, `৭ দিনে নতুন ${n(sum(s.newPatients.slice(-7)))} জন`)} />
        <KpiCard label={t('Doctors', 'ডাক্তার')} value={CARE_DOCTORS.length} Icon={Stethoscope} to="/admin/doctors" note={t(`${atWork} seeing patients now`, `এখন রোগী দেখছেন ${n(atWork)} জন`)} />
        <KpiCard label={t('Hospitals and clinics', 'হাসপাতাল ও ক্লিনিক')} value={tenants.length} Icon={Building2} to="/admin/hospitals" note={t(`${tenants.filter((o) => o.state === 'active').length} running`, `চালু আছে ${n(tenants.filter((o) => o.state === 'active').length)}টি`)} />
        <KpiCard label={t('Waiting for your approval', 'আপনার অনুমোদনের অপেক্ষায়')} value={waiting} Icon={ClipboardCheck} to="/admin/hospitals?state=checking" note={t('Hospitals and medicines', 'হাসপাতাল ও ওষুধ')} />
      </div>

      <div className="ad-cols ad-cols--2-1">
        <Panel title={t('Live map', 'লাইভ ম্যাপ')} className="is-flush"><MapPanel points={points} onOpen={navigate} /></Panel>
        <div className="ad-stack">
          <Panel title={t('Needs attention', 'নজর দরকার')}>
            <ul className="ad-alerts">{alerts.map((a) => <li key={a.id}><Link to={a.to}><i className={`ad-dot ad-dot--${a.tone}`} />{n(p(a.text))}</Link></li>)}{alerts.length ? null : <li className="ad-muted">{t('Nothing is waiting.', 'কিছু অপেক্ষায় নেই।')}</li>}</ul>
          </Panel>
          <Panel title={t('Capacity now', 'এখনকার অবস্থা')}>
            <div className="dials">
              <Dial label={t('ICU in use', 'আইসিইউ ভর্তি')} value={icuAll - icuFree} max={icuAll} tone={toneOf(taken(icuFree, icuAll))} note={t(`${icuFree} of ${icuAll} free`, `${n(icuAll)}টির ${n(icuFree)}টি খালি`)} />
              <Dial label={t('Ward beds in use', 'ওয়ার্ড ভর্তি')} value={wardAll - wardFree} max={wardAll} tone={toneOf(taken(wardFree, wardAll))} note={t(`${wardFree} of ${wardAll} free`, `${n(wardAll)}টির ${n(wardFree)}টি খালি`)} />
              <Dial label={t('Doctors at work', 'কাজে আছেন ডাক্তার')} value={atWork} max={CARE_DOCTORS.length} note={t(`${atWork} of ${CARE_DOCTORS.length}`, `${n(CARE_DOCTORS.length)} জনের ${n(atWork)} জন`)} />
            </div>
          </Panel>
        </div>
      </div>

      <div className="ad-cols ad-cols--1-1">
        <Panel title={t('Appointments, last 28 days', 'অ্যাপয়েন্টমেন্ট, গত ২৮ দিন')}>
          <TimeChart kind="area" labels={labels} label={t('Appointments each day', 'প্রতিদিনের অ্যাপয়েন্টমেন্ট')} series={[{ name: t('Appointments', 'অ্যাপয়েন্টমেন্ট'), data: s.visits, color: 1 }]} summary={t(`${sum(s.visits)} appointments, most in a day: ${Math.max(...s.visits)}.`, `মোট ${n(sum(s.visits))}টি, এক দিনে সর্বোচ্চ ${n(Math.max(...s.visits))}টি।`)} />
        </Panel>
        <Panel title={t('Money taken, last 28 days', 'আয়, গত ২৮ দিন')}>
          <TimeChart kind="bars" labels={labels} label={t('Money taken each day', 'প্রতিদিনের আয়')} format={money} series={[{ name: t('Money taken', 'আয়'), data: s.income, color: 2 }]} summary={t(`${money(sum(s.income))} in all, after refunds.`, `ফেরত বাদে মোট ${money(sum(s.income))}।`)} />
        </Panel>
      </div>

      <div className="ad-cols ad-cols--3">
        <Panel title={t('Today by status', 'আজকের অবস্থা')}><Ring label={t('today', 'আজ')} parts={stages.map((g) => ({ name: p(STAGES[g.key as keyof typeof STAGES].name), value: g.total, color: { completed: 1, pending: 2, confirmed: 3, missed: 4, cancelled: 5 }[g.key] ?? 5 }))} /></Panel>
        <Panel title={t('How people pay', 'যেভাবে টাকা আসে')}><Ring label={t('received', 'জমা')} format={money} parts={s.pay.map((g) => ({ name: p(PAY_NAME[g.key as keyof typeof PAY_NAME]), value: g.total, color: { cash: 1, bkash: 4, card: 3 }[g.key] ?? 5 }))} /></Panel>
        <Panel title={t('Top doctors', 'শীর্ষ ডাক্তার')}>
          <ol className="ad-rank">{s.doctors.map((d) => <li key={d.key}><Link to={`/admin/doctors?open=${d.key}`}><span>{doctorName(d.key)}</span><b>{t(`${d.total} seen`, `${n(d.total)} জন`)}</b><i style={{ '--w': d.total / s.doctors[0].total } as React.CSSProperties} /></Link></li>)}</ol>
        </Panel>
      </div>

      <div className="ad-cols ad-cols--1-1">
        <Panel title={t('Top hospitals by money taken', 'আয়ে শীর্ষ হাসপাতাল')}>
          <ol className="ad-rank">{s.hospitals.map((h) => <li key={h.key}><Link to={`/admin/hospitals?open=${h.key}`}><span>{orgName(h.key)}</span><b>{money(h.total)}</b><i style={{ '--w': h.total / s.hospitals[0].total } as React.CSSProperties} /></Link></li>)}</ol>
        </Panel>
        <Panel title={t('Latest activity', 'সাম্প্রতিক কাজ')} action={t('Full log', 'পুরো লগ')} onAction={() => navigate('/admin/activity')}>
          <ul className="ad-feed">
            {[
              ...x.audit.slice(0, 6).map((a) => ({ id: a.id, at: a.at, what: p(actionName(a.what)), who: `${a.who}, ${a.orgId ? orgName(a.orgId) : 'DocConnect'}`, tone: 'blue' })),
              ...x.visits.filter((v) => v.at <= now).sort((a, b) => b.at - a.at).slice(0, 6).map((v) => ({ id: v.id, at: v.at, what: t('Appointment made', 'অ্যাপয়েন্টমেন্ট হয়েছে'), who: doctorName(v.doctorId), tone: 'green' })),
              ...x.bills.slice().sort((a, b) => b.at - a.at).slice(0, 6).map((b) => ({ id: b.id, at: b.at, what: `${t('Bill paid', 'বিল জমা')}, ${money(b.paid)}`, who: orgName(b.orgId), tone: 'amber' })),
              ...x.trips.slice(0, 6).map((q) => ({ id: q.id, at: q.at, what: t('Ambulance called', 'অ্যাম্বুলেন্স ডাকা হয়েছে'), who: q.orgId ? orgName(q.orgId) : t('Nobody has taken it yet', 'কেউ এখনো নেননি'), tone: 'red' })),
            ].sort((a, b) => b.at - a.at).slice(0, 5).map((a) => <li key={a.id}><i className={`ad-dot ad-dot--${a.tone}`} /><span><b>{a.what}</b>{a.who}</span><time>{ago(a.at, now)}</time></li>)}
          </ul>
        </Panel>
      </div>
      {running.length ? <Panel title={t('Ambulances on the way now', 'এখন পথে থাকা অ্যাম্বুলেন্স')}><ul className="ad-feed">{running.map((q) => <li key={q.id}><Ambulance size={18} aria-hidden="true" /><span><b>{q.plate || t('Not given yet', 'এখনো দেওয়া হয়নি')}</b>{q.toName || t('Destination not set', 'গন্তব্য ঠিক হয়নি')}</span><Pill tone={q.status === 'asked' ? 'red' : 'blue'}>{ago(q.at, now)}</Pill></li>)}</ul></Panel> : null}
    </div>
  );
};

export default Overview;
